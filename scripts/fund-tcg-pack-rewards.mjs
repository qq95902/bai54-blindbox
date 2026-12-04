import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { Contract, JsonRpcProvider, Wallet, formatUnits } from 'ethers';

const root=process.cwd();
const networkIndex=process.argv.indexOf('--network');
const network=networkIndex>=0?process.argv[networkIndex+1]:(process.env.TCG_BSC_NETWORK||'testnet').toLowerCase();
const execute=process.argv.includes('--execute');
if(!['testnet','mainnet'].includes(network)) throw new Error('--network must be testnet or mainnet.');
const chainId=network==='mainnet'?56n:97n;
function loadEnv(file) {
  if(!fs.existsSync(file)) return;
  for(const line of fs.readFileSync(file,'utf8').split(/\r?\n/)) {
    const m=line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if(m&&!(m[1] in process.env)) process.env[m[1]]=m[2].replace(/^(['"])(.*)\1$/,'$2').replace(/\s+#.*$/,'');
  }
}
loadEnv(path.join(root,`.env.tcg-${network}`));
const required=name=>{const v=process.env[name]?.trim();if(!v)throw new Error(`Missing ${name} in .env.tcg-${network}.`);return v;};
const recordName=network==='testnet'?'bai-tcg-bsc-testnet-v2.json':'bai-tcg-bsc-mainnet.json';
const recordPath=path.join(root,'deployments',recordName);
if(!fs.existsSync(recordPath)) throw new Error(`Deployment record not found: ${recordPath}`);
const record=JSON.parse(fs.readFileSync(recordPath,'utf8'));
if(!record.contracts?.token||!record.contracts?.packSale||!record.params?.wallets?.ecosystemWallet) throw new Error('Deployment record lacks token, pack-sale, or ecosystem-wallet data.');
const rpcUrl=required('BSC_RPC_URL');
let rpcEndpoint;
try { rpcEndpoint=new URL(rpcUrl); } catch { throw new Error('BSC_RPC_URL must be a complete HTTPS RPC URL.'); }
if(rpcEndpoint.protocol!=='https:'&&(network==='mainnet'||!['localhost','127.0.0.1'].includes(rpcEndpoint.hostname))) {
  throw new Error('BSC_RPC_URL must use HTTPS; Mainnet never accepts a local or unencrypted RPC endpoint.');
}
const keyFile=path.resolve(required('ECOSYSTEM_PRIVATE_KEY_FILE'));
const relative=path.relative(root,keyFile);
if(!path.isAbsolute(process.env.ECOSYSTEM_PRIVATE_KEY_FILE.trim())||relative===''||(!relative.startsWith('..'+path.sep)&&relative!=='..'&&!path.isAbsolute(relative))) {
  throw new Error('ECOSYSTEM_PRIVATE_KEY_FILE must be an absolute file path outside this repository.');
}
const privateKey=fs.readFileSync(keyFile,'utf8').trim();
if(!/^0x[\da-fA-F]{64}$/.test(privateKey)) throw new Error('Ecosystem key file must contain one 32-byte hex key.');
const provider=new JsonRpcProvider(rpcUrl,Number(chainId));
const networkInfo=await provider.getNetwork();
if(networkInfo.chainId!==chainId) throw new Error(`RPC chain is ${networkInfo.chainId}; expected ${chainId}.`);
const wallet=new Wallet(privateKey,provider);
const walletAddress=await wallet.getAddress();
if(walletAddress.toLowerCase()!==record.params.wallets.ecosystemWallet.toLowerCase()) throw new Error('Ecosystem key does not match the ecosystem wallet recorded at deployment.');
const token=new Contract(record.contracts.token,[
  'function ecosystemWallet() view returns(address)',
  'function rewardsVault() view returns(address)',
  'function PACK_REWARD_RESERVE() view returns(uint256)',
  'function packRewardsFunded(address) view returns(bool)',
  'function balanceOf(address) view returns(uint256)',
  'function fundPackRewards(address)'
],wallet);
const sale=record.contracts.packSale;
if(await token.packRewardsFunded(sale)) {
  process.stdout.write('Pack rewards are already funded.\n');
  process.exit(0);
}
const reserve=await token.PACK_REWARD_RESERVE();
const tokenAddress=record.contracts.token;
const balance=await token.balanceOf(tokenAddress);
if(balance<reserve) throw new Error(`Token contract holds ${formatUnits(balance,18)} BAI for pack rewards; funding requires ${formatUnits(reserve,18)} BAI.`);
process.stdout.write(`Network: ${network} (Chain ID ${chainId})\nPack-reward operator: ${walletAddress}\nReward reserve holder: ${tokenAddress}\nSale: ${sale}\nReserve: ${formatUnits(reserve,18)} BAI\n`);
if(!execute) { process.stdout.write('Read-only preflight passed. Add --execute to send the funding transaction.\n'); process.exit(0); }
const rl=readline.createInterface({input:stdin,output:stdout});
const answer=await rl.question('Type FUND 92500 BAI PACK REWARDS to transfer the reserve: ');
rl.close();
if(answer!=='FUND 92500 BAI PACK REWARDS') throw new Error('Confirmation did not match; no transaction sent.');
const tx=await token.fundPackRewards(sale);
process.stdout.write(`Funding transaction: ${tx.hash}\n`);
const receipt=await tx.wait(1);
if(!receipt||receipt.status!==1||!(await token.packRewardsFunded(sale))) throw new Error('Funding transaction did not produce the expected on-chain state.');
record.wiring ||= {};
record.wiring.packRewardsFunded=true;
record.status=network==='mainnet'?'DEPLOYED_MAINNET':'DEPLOYED_TESTNET_READY';
record.packRewardsFundedAt=new Date().toISOString();
fs.writeFileSync(recordPath,`${JSON.stringify(record,null,2)}\n`);
process.stdout.write(`Pack rewards funded and deployment record marked ready at ${recordPath}.\n`);
