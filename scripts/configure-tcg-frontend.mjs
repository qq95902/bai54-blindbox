import fs from 'node:fs';
import path from 'node:path';
import { getAddress, isAddress } from 'ethers';

const root = process.cwd();
const args = process.argv.slice(2);
const networkFlag = args.indexOf('--network');
if (networkFlag >= 0 && !args[networkFlag + 1]) throw new Error('--network must be followed by testnet or mainnet.');
const network = (networkFlag >= 0 ? args[networkFlag + 1] : (process.env.TCG_BSC_NETWORK || 'testnet')).toLowerCase();
if (!['testnet','mainnet'].includes(network)) throw new Error('Network must be testnet or mainnet.');

const envPath = path.join(root, `.env.tcg-${network}`);
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath,'utf8').split(/\r?\n/)) {
    const match=line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match || match[1] in process.env) continue;
    process.env[match[1]]=match[2].replace(/^(['"])(.*)\1$/,'$2').replace(/\s+#.*$/,'');
  }
}
if (process.env.TCG_BSC_NETWORK && process.env.TCG_BSC_NETWORK.toLowerCase() !== network) {
  throw new Error(`.env.tcg-${network} sets TCG_BSC_NETWORK=${process.env.TCG_BSC_NETWORK}; use the matching --network value.`);
}
const apiUrl=(process.env.TCG_FRONTEND_API_URL||'').trim().replace(/\/$/,'');
let parsed;
try { parsed=new URL(apiUrl); } catch { throw new Error(`Set TCG_FRONTEND_API_URL to the deployed ${network} API HTTPS origin.`); }
if (parsed.protocol!=='https:' && !['localhost','127.0.0.1'].includes(parsed.hostname)) throw new Error('TCG_FRONTEND_API_URL must use HTTPS outside localhost.');
const expectedChainId=network==='mainnet'?56:97;
let readiness;
try {
  const response=await fetch(`${apiUrl}/readyz`,{signal:AbortSignal.timeout(8000)});
  readiness=await response.json();
  if (!response.ok || readiness.status!=='ready') throw new Error('API not ready');
} catch {
  throw new Error(`The ${network} API is not reachable and ready at ${apiUrl}/readyz.`);
}
if (Number(readiness.chainId)!==expectedChainId) throw new Error(`API reports chain ID ${readiness.chainId}; expected ${expectedChainId} for ${network}.`);

let serviceStatus;
try {
  const response=await fetch(`${apiUrl}/v1/status`,{signal:AbortSignal.timeout(8000)});
  serviceStatus=await response.json();
  if (!response.ok || Number(serviceStatus.chainId)!==expectedChainId) throw new Error('API status unavailable');
} catch {
  throw new Error(`The ${network} API status is not reachable at ${apiUrl}/v1/status.`);
}
if (serviceStatus.indexer?.ready!==true) {
  const state=serviceStatus.indexer?.running ? `indexer lag is ${serviceStatus.indexer.maxLagBlocks ?? 'unknown'} blocks (limit ${serviceStatus.indexer.maxAllowedLagBlocks ?? 5000})` : 'indexer heartbeat is missing';
  throw new Error(`The ${network} API is online, but card, pack, market, and reward history is not ready: ${state}. Start/recover the indexer and wait for it to catch up before generating the frontend config.`);
}

const recordName=network==='testnet'?'bai-tcg-bsc-testnet-v2.json':'bai-tcg-bsc-mainnet.json';
const recordPath=path.join(root,'deployments',recordName);
if (!fs.existsSync(recordPath)) throw new Error(`Deployment record not found: ${recordPath}`);
const record=JSON.parse(fs.readFileSync(recordPath,'utf8'));
const expectedStatus=network==='mainnet'?'DEPLOYED_MAINNET':'DEPLOYED_TESTNET_READY';
if (record.status!==expectedStatus || !record.contracts || record.wiring?.packRewardsFunded!==true) throw new Error(`Deployment record is not sale-ready for ${network}; fund the 92,500 BAI pack reward reserve first.`);
if (record.wiring?.saleControlAvailable!==true) throw new Error(`Deployment record does not confirm the closed-by-default sale switch for ${network}; redeploy the current contracts before configuring the frontend.`);
for (const name of ['cards','token','market','packSale','packNFT','vault']) {
  if (!isAddress(record.contracts[name])) throw new Error(`Deployment record is missing a valid ${name} address.`);
}
if (!isAddress(record.params?.usdt)) throw new Error('Deployment record is missing a valid quote-token address.');

const chainId=expectedChainId;
const config={
  chainId,
  chainName:network==='mainnet'?'BNB Smart Chain Mainnet':'BNB Smart Chain Testnet',
  rpcUrl:network==='mainnet'?'https://bsc-dataseed.bnbchain.org':'https://bsc-testnet-dataseed.bnbchain.org',
  explorerUrl:network==='mainnet'?'https://bscscan.com':'https://testnet.bscscan.com',
  apiUrl,
  saleControlEnabled:true,
  quoteToken:getAddress(record.params.usdt),
  swapRouter:getAddress(record.params.pancakeV2Router),
  swapFactory:getAddress(record.params.pancakeV2Factory),
  buyTaxBps:Number(record.params.baiBuyTaxBps),
  sellTaxBps:Number(record.params.baiSellTaxBps),
  cards:getAddress(record.contracts.cards),
  cardsDeploymentBlock:Number(record.deploymentBlocks?.cards||0),
  market:getAddress(record.contracts.market),
  marketDeploymentBlock:Number(record.deploymentBlocks?.market||0),
  packSale:getAddress(record.contracts.packSale),
  packNFT:getAddress(record.contracts.packNFT),
  token:getAddress(record.contracts.token),
  vault:getAddress(record.contracts.vault)
};
fs.writeFileSync(path.join(root,'tcg-v2','config.js'),`/* Generated from ${path.basename(recordPath)} after backend readiness. */\nwindow.BAI_TCG_CONFIG = Object.freeze(${JSON.stringify(config,null,2)});\n`);
record.frontendConfigGenerated=true;
record.frontendApiUrl=apiUrl;
fs.writeFileSync(recordPath,`${JSON.stringify(record,null,2)}\n`);
process.stdout.write(`Frontend config written for ${config.chainName}; API ${apiUrl}\n`);
