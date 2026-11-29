import http from 'node:http';
import { timingSafeEqual } from 'node:crypto';
import { ethers } from 'ethers';
import { loadConfig } from './config.mjs';
import { createPool, migrate, heartbeat } from './db.mjs';
import { verifyChainAndContracts } from './chain.mjs';
import { errorCode, instanceId, instrumentRpc, log, requestId } from './logger.mjs';
import { resolveClientIp } from './client-ip.mjs';

const config = loadConfig('api');
const pool = createPool(config.databaseUrl);
const providers = config.rpcUrls.map((url, index) => instrumentRpc(new ethers.JsonRpcProvider(url), `rpc-${index + 1}`));
const metrics = { requests: 0, errors: 0, durationMs: 0, readyFailures: 0 };
let activeProvider = 0;
const publicOrigins = new Set((process.env.PUBLIC_SITE_ORIGINS || 'https://qq95902.github.io')
  .split(',').map((origin) => origin.trim()).filter(Boolean));
const apiReadsByIp = new Map();

function isRateLimited(ip, pathname, now = Date.now()) {
  const limit = pathname === '/v1/cards' || pathname === '/v1/tcg/cards' ? 60 : 120;
  if (!apiReadsByIp.has(ip) && apiReadsByIp.size >= 10_000) {
    for (const [key, value] of apiReadsByIp) {
      if (now - value.startedAt >= 60_000) apiReadsByIp.delete(key);
    }
    while (apiReadsByIp.size >= 10_000) apiReadsByIp.delete(apiReadsByIp.keys().next().value);
  }
  const window = apiReadsByIp.get(ip);
  if (!window || now - window.startedAt >= 60_000) {
    apiReadsByIp.set(ip, { startedAt: now, count: 1 });
    return false;
  }
  if (window.count >= limit) return true;
  window.count++;
  return false;
}

async function getChainStatus() {
  let lastError;
  for (let i = 0; i < providers.length; i++) {
    const index = (activeProvider + i) % providers.length;
    try {
      const network = await providers[index].getNetwork();
      if (Number(network.chainId) !== config.chainId) throw new Error('RPC_CHAIN_ID_MISMATCH');
      const block = await providers[index].getBlockNumber();
      activeProvider = index;
      return { blockNumber: block, providerIndex: index };
    } catch (error) { lastError = error; }
  }
  throw lastError || new Error('RPC_UNAVAILABLE');
}

function routeTemplate(pathname) {
  if (pathname === '/healthz' || pathname === '/readyz' || pathname === '/metrics' || pathname === '/v1/status' || ['/v1/cards','/v1/tcg/cards','/v1/tcg/packs','/v1/tcg/market','/v1/tcg/referrals','/v1/tcg/rewards'].includes(pathname)) return pathname;
  return '/not-found';
}

function json(res, status, value) {
  const body = JSON.stringify(value);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff'
  });
  res.end(body);
}

function authorizedMetrics(req) {
  if (!config.metricsToken) return false;
  const actual = Buffer.from(req.headers.authorization || '');
  const expected = Buffer.from(`Bearer ${config.metricsToken}`);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

const server = http.createServer(async (req, res) => {
  const started = process.hrtime.bigint();
  const id = requestId();
  const pathname = new URL(req.url || '/', 'http://localhost').pathname;
  const origin = req.headers.origin;
  if (origin && publicOrigins.has(origin)) {
    res.setHeader('access-control-allow-origin', origin);
    res.setHeader('vary', 'Origin');
    res.setHeader('access-control-allow-methods', 'GET, OPTIONS');
    res.setHeader('access-control-allow-headers', 'content-type');
  }
  let status = 500;
  res.setHeader('x-request-id', id);
  try {
    if (req.method === 'GET' && pathname.startsWith('/v1/')) {
      const ip = resolveClientIp(req.socket.remoteAddress, req.headers['x-forwarded-for'], config.trustedProxyIps);
      if (isRateLimited(ip, pathname)) {
        res.setHeader('retry-after', '60');
        status = 429; return json(res, status, { error: 'rate_limited' });
      }
    }
    if (req.method === 'OPTIONS' && origin && publicOrigins.has(origin)) {
      status = 204; res.writeHead(status); return res.end();
    }
    if (req.method === 'GET' && pathname === '/healthz') {
      status = 200; return json(res, status, { status: 'ok' });
    }
    if (req.method === 'GET' && pathname === '/readyz') {
      try {
        await pool.query('SELECT 1');
        const chain = await getChainStatus();
        await heartbeat(pool, 'api', instanceId, { chainId: config.chainId, blockNumber: chain.blockNumber });
        status = 200; return json(res, status, { status: 'ready', chainId: config.chainId, blockNumber: chain.blockNumber });
      } catch (error) {
        metrics.readyFailures++;
        status = 503; return json(res, status, { status: 'not_ready', errorCode: errorCode(error) });
      }
    }
    if (req.method === 'GET' && pathname === '/v1/status') {
      const chain = await getChainStatus();
      const { rows } = await pool.query(
        `SELECT service_name, instance_id, heartbeat_at, details
         FROM service_heartbeats WHERE heartbeat_at > now() - interval '2 minutes'
         ORDER BY service_name`
      );
      const cursor = await pool.query('SELECT contract_address, block_number FROM indexer_cursors WHERE chain_id = $1 ORDER BY contract_address', [config.chainId]);
      status = 200;
      return json(res, status, {
        chainId: config.chainId,
        latestBlock: chain.blockNumber,
        indexedContracts: cursor.rows.map((row) => ({ address: row.contract_address, blockNumber: Number(row.block_number) })),
        services: rows.map((row) => ({ name: row.service_name, instance: row.instance_id, heartbeatAt: row.heartbeat_at, details: row.details }))
      });
    }
    if (req.method === 'GET' && ['/v1/cards','/v1/tcg/cards'].includes(pathname)) {
      const address = new URL(req.url || '/', 'http://localhost').searchParams.get('address') || '';
      if (!ethers.isAddress(address)) { status = 400; return json(res, status, { error: 'invalid_address' }); }
      const normalized = address.toLowerCase();
      const gameAddress = config.contracts.cards.toLowerCase();
      const cursor = await pool.query(
        'SELECT block_number FROM indexer_cursors WHERE chain_id = $1 AND contract_address = $2',
        [config.chainId, gameAddress]
      );
      const { rows } = await pool.query(
        `WITH touched AS (
           SELECT DISTINCT args->>'tokenId' AS token_id
           FROM chain_events
           WHERE chain_id = $1 AND contract_address = $2 AND event_name = 'Transfer'
             AND (lower(args->>'from') = $3 OR lower(args->>'to') = $3)
         ), latest AS (
           SELECT DISTINCT ON (e.args->>'tokenId') e.args->>'tokenId' AS token_id, lower(e.args->>'to') AS owner
           FROM chain_events e JOIN touched t ON t.token_id = e.args->>'tokenId'
           WHERE e.chain_id = $1 AND e.contract_address = $2 AND e.event_name = 'Transfer'
           ORDER BY e.args->>'tokenId', e.block_number DESC, e.transaction_index DESC, e.log_index DESC
         )
         SELECT l.token_id, m.args->>'code' AS code, m.args->>'edition' AS edition, m.args->>'cap' AS cap
         FROM latest l JOIN chain_events m ON m.chain_id=$1 AND m.contract_address=$2
           AND m.event_name='CardMinted' AND m.args->>'tokenId'=l.token_id
         WHERE l.owner = $3 ORDER BY l.token_id::numeric LIMIT 50000`,
        [config.chainId, gameAddress, normalized]
      );
      status = 200;
      return json(res, status, {
        address: normalized,
        cards: rows.map((row) => ({tokenId:row.token_id,code:Number(row.code),edition:Number(row.edition),cap:Number(row.cap)})),
        tokenIds: rows.map((row) => row.token_id),
        indexedThroughBlock: cursor.rows[0] ? Number(cursor.rows[0].block_number) : null,
        complete: true
      });
    }
    if (req.method === 'GET' && pathname === '/v1/tcg/packs') {
      const address = new URL(req.url || '/', 'http://localhost').searchParams.get('address') || '';
      if (!ethers.isAddress(address)) { status = 400; return json(res, status, { error: 'invalid_address' }); }
      const normalized = address.toLowerCase();
      const { rows } = await pool.query(
        `WITH latest_owner AS (
           SELECT DISTINCT ON (args->>'tokenId')
             args->>'tokenId' AS pack_id, args->>'to' AS owner,
             block_number, transaction_index, log_index
           FROM chain_events
           WHERE chain_id=$1 AND contract_address=$2 AND event_name='Transfer'
           ORDER BY args->>'tokenId',block_number DESC,transaction_index DESC,log_index DESC
         )
         SELECT mint.args->>'packId' AS pack_token_id,mint.args->>'tier' AS tier,
           purchase.args AS purchase,purchase.block_number,purchase.transaction_hash,
           current.owner,
           COALESCE(bool_or(state.event_name='PackRandomnessReady'),false) AS fulfilled,
           COALESCE(bool_or(state.event_name='PackOpened'),false) AS opened,
           COALESCE(bool_or(state.event_name='PackRefunded'),false) AS refunded
         FROM latest_owner current
         JOIN chain_events mint ON mint.chain_id=$1 AND mint.contract_address=$2
           AND mint.event_name='PackMinted' AND mint.args->>'packId'=current.pack_id
         JOIN chain_events purchase ON purchase.chain_id=$1 AND purchase.contract_address=$3
           AND purchase.event_name='PackPurchased' AND purchase.args->>'requestId'=mint.args->>'requestId'
         LEFT JOIN chain_events state ON state.chain_id=$1 AND state.contract_address=$3
           AND state.args->>'requestId'=mint.args->>'requestId'
           AND state.event_name IN ('PackRandomnessReady','PackOpened','PackRefunded')
         WHERE lower(current.owner)=$4
         GROUP BY mint.args,purchase.args,purchase.block_number,purchase.transaction_hash,current.owner,
           current.block_number,current.transaction_index,current.log_index
         ORDER BY current.block_number DESC,current.transaction_index DESC,current.log_index DESC LIMIT 10000`,
        [config.chainId,config.contracts.packNft.toLowerCase(),config.contracts.packSale.toLowerCase(),normalized]
      );
      status=200;
      return json(res,status,{address:normalized,packs:rows.map(row=>({
        ...row.purchase,blockNumber:Number(row.block_number),transactionHash:row.transaction_hash,
        packTokenId:row.pack_token_id,tier:Number(row.tier),owner:row.owner,
        fulfilled:row.fulfilled,opened:row.opened,refunded:row.refunded
      }))});
    }
    if (req.method === 'GET' && pathname === '/v1/tcg/market') {
      const { rows } = await pool.query(
        `WITH latest AS (
          SELECT DISTINCT ON (args->>'tokenId') event_name,args,block_number,transaction_hash
          FROM chain_events WHERE chain_id=$1 AND contract_address=$2
            AND event_name IN ('Listed','ListingCancelled','Sold')
          ORDER BY args->>'tokenId',block_number DESC,transaction_index DESC,log_index DESC
        ) SELECT l.event_name,l.args,l.block_number,l.transaction_hash,m.args->>'code' AS code
          FROM latest l JOIN chain_events m ON m.chain_id=$1 AND m.contract_address=$3
            AND m.event_name='CardMinted' AND m.args->>'tokenId'=l.args->>'tokenId'
          WHERE l.event_name='Listed' ORDER BY l.block_number DESC LIMIT 500`,
        [config.chainId,config.contracts.market.toLowerCase(),config.contracts.cards.toLowerCase()]
      );
      status=200;
      return json(res,status,{listings:rows.map(row=>({
        ...row.args,code:Number(row.code),blockNumber:Number(row.block_number),transactionHash:row.transaction_hash
      }))});
    }
    if (req.method === 'GET' && pathname === '/v1/tcg/referrals') {
      const address = new URL(req.url || '/', 'http://localhost').searchParams.get('address') || '';
      if (!ethers.isAddress(address)) { status = 400; return json(res, status, { error: 'invalid_address' }); }
      const normalized = address.toLowerCase();
      const { rows } = await pool.query(
        `WITH purchases AS (
          SELECT lower(args->>'buyer') AS buyer,lower(args->>'inviter') AS inviter,(args->>'totalPaid')::numeric AS paid
          FROM chain_events p WHERE chain_id=$1 AND contract_address=$2 AND event_name='PackPurchased'
            AND NOT EXISTS (
              SELECT 1 FROM chain_events r WHERE r.chain_id=p.chain_id AND r.contract_address=p.contract_address
                AND r.event_name='PackRefunded' AND r.args->>'requestId'=p.args->>'requestId'
            )
        ), direct_wallets AS (SELECT DISTINCT buyer FROM purchases WHERE inviter=$3),
        level2_wallets AS (
          SELECT DISTINCT buyer FROM purchases WHERE inviter IN (SELECT buyer FROM direct_wallets)
        )
        SELECT count(*) FILTER (WHERE inviter=$3)::integer AS direct_purchases,
          count(*) FILTER (WHERE inviter IN (SELECT buyer FROM direct_wallets))::integer AS level2_purchases,
          (SELECT count(*) FROM direct_wallets)::integer AS active_direct_members,
          (SELECT count(*) FROM level2_wallets)::integer AS active_level2_members,
          COALESCE(sum(paid) FILTER (WHERE inviter=$3),0)::text AS direct_gross_raw,
          COALESCE(sum(paid) FILTER (WHERE inviter IN (SELECT buyer FROM direct_wallets)),0)::text AS level2_gross_raw
        FROM purchases`,
        [config.chainId,config.contracts.packSale.toLowerCase(),normalized]
      );
      status=200;
      return json(res,status,{address:normalized,directInvitePurchases:rows[0].direct_purchases,level2InvitePurchases:rows[0].level2_purchases,activeDirectMembers:rows[0].active_direct_members,activeLevel2Members:rows[0].active_level2_members,directGrossRaw:rows[0].direct_gross_raw,level2GrossRaw:rows[0].level2_gross_raw});
    }
    if (req.method === 'GET' && pathname === '/v1/tcg/rewards') {
      const address = new URL(req.url || '/', 'http://localhost').searchParams.get('address') || '';
      if (!ethers.isAddress(address)) { status = 400; return json(res, status, { error: 'invalid_address' }); }
      const { rows } = await pool.query(
        `SELECT token,day_id AS "dayId" FROM (
           SELECT DISTINCT args->>'token' AS token,args->>'dayId' AS day_id
           FROM chain_events WHERE chain_id=$1 AND contract_address=$2 AND event_name='RewardNotified'
         ) days ORDER BY day_id::numeric DESC LIMIT 2000`,
        [config.chainId,config.contracts.vault.toLowerCase()]
      );
      status=200;
      return json(res,status,{address:address.toLowerCase(),days:rows.map(row=>({token:row.token,dayId:row.dayId}))});
    }
    if (req.method === 'GET' && pathname === '/metrics') {
      if (!authorizedMetrics(req)) { status = 404; return json(res, status, { error: 'not_found' }); }
      status = 200;
      const output = [
        '# HELP bai_backend_http_requests_total Completed HTTP requests',
        '# TYPE bai_backend_http_requests_total counter',
        `bai_backend_http_requests_total ${metrics.requests}`,
        '# HELP bai_backend_http_errors_total HTTP requests returning 5xx',
        '# TYPE bai_backend_http_errors_total counter',
        `bai_backend_http_errors_total ${metrics.errors}`,
        '# HELP bai_backend_http_duration_ms_total Sum of request duration in milliseconds',
        '# TYPE bai_backend_http_duration_ms_total counter',
        `bai_backend_http_duration_ms_total ${metrics.durationMs}`,
        '# HELP bai_backend_readiness_failures_total Readiness check failures',
        '# TYPE bai_backend_readiness_failures_total counter',
        `bai_backend_readiness_failures_total ${metrics.readyFailures}`
      ].join('\n') + '\n';
      res.writeHead(status, { 'content-type': 'text/plain; version=0.0.4; charset=utf-8', 'cache-control': 'no-store' });
      return res.end(output);
    }
    status = 404;
    return json(res, status, { error: 'not_found' });
  } catch (error) {
    status = 500;
    return json(res, status, { error: 'internal_error', requestId: id });
  } finally {
    const durationMs = Number(process.hrtime.bigint() - started) / 1e6;
    metrics.requests++;
    metrics.durationMs += durationMs;
    if (status >= 500) metrics.errors++;
    log(status >= 500 ? 'error' : 'info', 'http_request_complete', {
      requestId: id, method: req.method, route: routeTemplate(pathname), status, durationMs: Math.round(durationMs * 100) / 100
    });
  }
});
server.headersTimeout = 15000;
server.requestTimeout = 15000;
server.keepAliveTimeout = 5000;
server.maxHeadersCount = 50;

await migrate(pool);
await getChainStatus();
await verifyChainAndContracts(providers[activeProvider], config);
server.listen(config.port, '0.0.0.0', () => log('info', 'api_listening', { port: config.port, chainId: config.chainId }));

async function shutdown(signal) {
  log('info', 'shutdown_started', { signal });
  server.close(async () => { await pool.end(); process.exit(0); });
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
