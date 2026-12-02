import { ethers } from 'ethers';
import { loadConfig } from './config.mjs';
import { acquireAdvisoryLock, createPool, heartbeat, migrate } from './db.mjs';
import { gameAbi, freeDropAbi, managerAbi, oracleAbi } from './abis.mjs';
import { verifyChainAndContracts } from './chain.mjs';
import { errorCode, instanceId, instrumentRpc, log } from './logger.mjs';

const config = loadConfig('keeper');
const pool = createPool(config.databaseUrl);
const endpoints = config.rpcUrls.map((url, index) => instrumentRpc(new ethers.JsonRpcProvider(url), `rpc-${index + 1}`));
const provider = new ethers.FallbackProvider(
  endpoints.map((rpc, index) => ({ provider: rpc, priority: index + 1, weight: 1, stallTimeout: 1500 })), 1
);
const signer = new ethers.Wallet(config.keeperPrivateKey, provider);
const game = new ethers.Contract(config.contracts.game, gameAbi, signer);
const freeDrop = new ethers.Contract(config.contracts.freeDrop, freeDropAbi, signer);
const manager = new ethers.Contract(config.contracts.liquidityManager, managerAbi, signer);
const oracle = new ethers.Contract(config.contracts.liquidityManager, oracleAbi, signer);
const BATCH_LIMIT = 50;
let stopping = false;
let activeCycle = Promise.resolve();
let lastOracleAttempt = 0;

async function action(jobKey, label, send) {
  const prior = await pool.query('SELECT status, attempts, next_attempt_at FROM keeper_jobs WHERE job_key = $1', [jobKey]);
  if (prior.rows[0]?.status === 'confirmed') return false;
  if (prior.rows[0]?.next_attempt_at && new Date(prior.rows[0].next_attempt_at).getTime() > Date.now()) return false;
  await pool.query(
    `INSERT INTO keeper_jobs(job_key,action,status,attempts,next_attempt_at,started_at,completed_at,error_code)
     VALUES ($1,$2,'running',1,now(),now(),NULL,NULL)
     ON CONFLICT (job_key) DO UPDATE SET status='running', attempts=keeper_jobs.attempts+1,
       next_attempt_at=now(), started_at=now(), completed_at=NULL, error_code=NULL`,
    [jobKey, label]
  );
  let tx;
  try {
    tx = await send();
    if (!tx?.hash) throw new Error('TRANSACTION_HASH_MISSING');
    await pool.query('UPDATE keeper_jobs SET transaction_hash=$2 WHERE job_key=$1', [jobKey, tx.hash]);
    log('info', 'keeper_transaction_submitted', { jobKey, action: label, transactionHash: tx.hash });
    const receipt = await tx.wait(config.keeperConfirmations);
    if (receipt.status !== 1) throw new Error('TRANSACTION_REVERTED');
    await pool.query(
      `UPDATE keeper_jobs SET status='confirmed',completed_at=now(),error_code=NULL WHERE job_key=$1`, [jobKey]
    );
    log('info', 'keeper_transaction_confirmed', { jobKey, action: label, transactionHash: tx.hash, blockNumber: receipt.blockNumber });
    return true;
  } catch (error) {
    const code = errorCode(error);
    const attempts = Number(prior.rows[0]?.attempts || 0) + 1;
    const retrySeconds = Math.min(3600, 15 * (2 ** Math.min(attempts, 8)));
    await pool.query(
      `UPDATE keeper_jobs SET status='failed',error_code=$2,transaction_hash=COALESCE($3,transaction_hash),
         next_attempt_at=now() + ($4 * interval '1 second')
       WHERE job_key=$1`, [jobKey, code, tx?.hash || null, retrySeconds]
    ).catch(() => {});
    log('error', 'keeper_action_failed', { jobKey, action: label, errorCode: code, transactionHash: tx?.hash });
    return false;
  }
}

async function paidRoundJobs() {
  const { rows } = await pool.query(
    `SELECT DISTINCT args->>'dayId' AS day_id FROM chain_events
     WHERE chain_id=$1 AND contract_address=$2 AND event_name='BoxesPurchased'
     ORDER BY day_id`, [config.chainId, config.contracts.game.toLowerCase()]
  );
  for (const row of rows) {
    const day = row.day_id;
    let round = await game.rounds(day);
    if (round.boxCount === 0n || round.finalized) continue;

    const fulfilled = await game.roundRandomnessFulfilled(day);
    const retryElapsed = round.drawRequestedAt !== 0n &&
      Math.floor(Date.now() / 1000) >= Number(round.drawRequestedAt) + 24 * 60 * 60;
    if ((!round.drawRequested || (retryElapsed && !fulfilled)) && !round.randomnessLoaded) {
      const sent = await action(`paid:${day}:request:${round.drawRequestedAt.toString()}`, 'request_daily_draw', () => game.requestDraw(day));
      if (sent) continue;
    }

    if (!round.randomnessLoaded && await game.roundRandomnessFulfilled(day)) {
      const sent = await action(`paid:${day}:load`, 'load_daily_randomness', () => game.loadRandomness(day));
      if (sent) continue;
      round = await game.rounds(day);
    }

    if (round.randomnessLoaded && round.settledCount < round.boxCount) {
      const count = Math.min(BATCH_LIMIT, Number(round.boxCount - round.settledCount));
      const from = Number(round.settledCount);
      const sent = await action(`paid:${day}:settle:${from}`, 'settle_paid_boxes', () => game.settleBatch(day, from, count));
      if (sent) continue;
      round = await game.rounds(day);
    }

    if (!round.finalized && round.boxCount > 0n && round.settledCount === round.boxCount) {
      const sent = await action(`paid:${day}:finalize`, 'finalize_daily_draw', () => game.finalizeDraw(day));
      if (sent) continue;
      round = await game.rounds(day);
    }

    if (round.finalized && round.liquidityBudget >= 2n) {
      const pending = await manager.pendingBudget(day);
      const funded = await manager.roundFunded(day);
      if ((!funded || pending > 0n) && (!funded || pending >= 2n)) {
        await action(`paid:${day}:lp:${pending.toString()}`, 'process_liquidity_chunk', () => manager.processLiquidity(day));
      }
    }
  }
}

async function freeDropJobs() {
  const currentDay = await freeDrop.currentDayId();
  const { rows: days } = await pool.query(
    `SELECT args->>'dayId' AS day_id, count(*)::integer AS claims
     FROM chain_events WHERE chain_id=$1 AND contract_address=$2 AND event_name='FreeBoxClaimRegistered'
     GROUP BY args->>'dayId' ORDER BY (args->>'dayId')::numeric`,
    [config.chainId, config.contracts.freeDrop.toLowerCase()]
  );
  for (const item of days) {
    const day = item.day_id;
    if (BigInt(day) >= currentDay || Number(item.claims) === 0) continue;
    const fulfilled = await freeDrop.drawFulfilled(day);
    const requested = await freeDrop.drawRequested(day);
    const requestedAt = await freeDrop.drawRequestedAt(day);
    const retryElapsed = requestedAt !== 0n && Date.now() / 1000 >= Number(requestedAt) + 24 * 60 * 60;
    if (!fulfilled && (!requested || retryElapsed)) {
      const key = `free:${day}:request:${requestedAt.toString()}`;
      const sent = await action(key, 'request_free_drop_draw', () => freeDrop.requestDailyDraw(day));
      if (sent) continue;
    }
  }

  const total = await freeDrop.totalClaims();
  const settled = await freeDrop.totalSettled();
  if (settled >= total) return;
  const count = Math.min(BATCH_LIMIT, Number(total - settled));
  const { rows: queue } = await pool.query(
    `SELECT args->>'dayId' AS day_id FROM chain_events
     WHERE chain_id=$1 AND contract_address=$2 AND event_name='FreeBoxClaimRegistered'
       AND (args->>'queueIndex')::numeric >= $3
     ORDER BY (args->>'queueIndex')::numeric LIMIT $4`,
    [config.chainId, config.contracts.freeDrop.toLowerCase(), settled.toString(), count]
  );
  if (queue.length !== count) {
    log('warn', 'free_drop_indexer_behind', { indexed: queue.length, expected: count, settled: settled.toString() });
    return;
  }
  for (const day of new Set(queue.map((item) => item.day_id))) {
    if (!(await freeDrop.drawFulfilled(day))) return;
  }
  await action(`free:settle:${settled.toString()}`, 'settle_free_drop_batch', () => freeDrop.settleBatch(settled, count));
}

async function synthesisJobs() {
  const { rows } = await pool.query(
    `SELECT DISTINCT args->>'synthesisId' AS synthesis_id FROM chain_events
     WHERE chain_id=$1 AND contract_address=$2 AND event_name='SynthesisRequested'
     ORDER BY (args->>'synthesisId')::numeric`,
    [config.chainId, config.contracts.game.toLowerCase()]
  );
  const now = Math.floor(Date.now() / 1000);
  for (const { synthesis_id: id } of rows) {
    const item = await game.syntheses(id);
    if (!item.owner || item.owner === ethers.ZeroAddress || item.completed || item.cancelled) continue;
    if (await game.forgeRandomnessFulfilled(id)) {
      await action(`synthesis:${id}:complete`, 'complete_synthesis', () => game.completeSynthesis(id));
    } else if (now >= Number(item.requestedAt) + 7 * 24 * 60 * 60) {
      await action(`synthesis:${id}:cancel`, 'cancel_expired_synthesis', () => game.cancelExpiredSynthesis(id));
    }
  }
}

async function tick() {
  const network = await provider.getNetwork();
  if (Number(network.chainId) !== config.chainId) throw new Error('RPC_CHAIN_ID_MISMATCH');
  const blockNumber = await provider.getBlockNumber();
  const balance = await provider.getBalance(signer.address);
  const balanceBNB = Number(ethers.formatEther(balance));
  if (balanceBNB < config.minKeeperBNB) log('error', 'keeper_balance_low', { balanceBNB, minimumBNB: config.minKeeperBNB });

  await paidRoundJobs();
  await freeDropJobs();
  await synthesisJobs();

  const oracleInterval = Number((await oracle.observationInterval()).toString()) * 1000;
  if (Date.now() - lastOracleAttempt > oracleInterval) {
    lastOracleAttempt = Date.now();
    const observationSlot = Math.floor(Date.now() / oracleInterval);
    await action(`oracle:update:${observationSlot}`, 'refresh_price_observation', () => oracle.update());
  }
  await heartbeat(pool, 'keeper', instanceId, { chainId: config.chainId, blockNumber, balanceBNB });
}

await migrate(pool);
await verifyChainAndContracts(provider, config);
const [gameSubscriptionId, freeDropSubscriptionId] = await Promise.all([
  game.vrfSubscriptionId(), freeDrop.vrfSubscriptionId()
]);
if (gameSubscriptionId !== BigInt(config.vrfSubscriptionId) || freeDropSubscriptionId !== BigInt(config.vrfSubscriptionId)) {
  throw new Error('VRF_SUBSCRIPTION_CONFIG_MISMATCH');
}
let lockClient;
async function shutdown(signal) {
  if (stopping) return;
  stopping = true;
  log('info', 'keeper_shutdown', { signal });
  await activeCycle.catch(() => {});
  try { await lockClient?.query('SELECT pg_advisory_unlock($1,$2)', [config.chainId, 2]); } catch {}
  lockClient?.release();
  await pool.end();
  process.exit(0);
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

while (!stopping && !lockClient) {
  lockClient = await acquireAdvisoryLock(pool, config.chainId, 2);
  if (!lockClient) {
    await heartbeat(pool, 'keeper-standby', instanceId, { chainId: config.chainId });
    await new Promise((resolve) => setTimeout(resolve, 10000));
  }
}
if (stopping) process.exit(0);
log('info', 'keeper_started', { chainId: config.chainId, keeperAddress: signer.address });
while (!stopping) {
  try {
    // Advisory locks are scoped to their PostgreSQL session. Verify this exact
    // session before doing work so a dropped connection cannot create two keepers.
    await lockClient.query('SELECT 1');
  } catch (error) {
    log('fatal', 'keeper_advisory_lock_lost', { errorCode: errorCode(error) });
    process.exit(1);
  }
  activeCycle = tick();
  try { await activeCycle; }
  catch (error) { log('error', 'keeper_cycle_failed', { errorCode: errorCode(error) }); }
  await new Promise((resolve) => setTimeout(resolve, config.keeperIntervalMs));
}
