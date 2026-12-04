import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { Contract, ContractFactory, JsonRpcProvider, NonceManager, Wallet, formatUnits, getAddress, parseUnits } from 'ethers';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const execute = process.argv.includes('--execute');
const networkArgIndex = process.argv.indexOf('--network');
const requestedNetwork = networkArgIndex >= 0 ? process.argv[networkArgIndex + 1] : undefined;
if (networkArgIndex >= 0 && !['testnet', 'mainnet'].includes(requestedNetwork)) throw new Error('--network must be followed by testnet or mainnet.');
if (requestedNetwork && process.env.TCG_BSC_NETWORK && requestedNetwork !== process.env.TCG_BSC_NETWORK.toLowerCase()) throw new Error('--network conflicts with TCG_BSC_NETWORK.');
const networkName = (requestedNetwork || process.env.TCG_BSC_NETWORK || 'testnet').toLowerCase();
if (!['testnet', 'mainnet'].includes(networkName)) throw new Error('TCG_BSC_NETWORK must be testnet or mainnet');
const chainId = networkName === 'mainnet' ? 56n : 97n;
const networkDefaults = networkName === 'mainnet' ? {
  router: '0x10ED43C718714eb63d5aA57B78B54704E256024E',
  coordinator: '0xd691f04bc0C9a24Edb78af9E005Cf85768F694C9',
  keyHash: '0x130dba50ad435d4ecc214aad0d5820474137bd68e7e77724144f27c3c377d3d4'
} : {
  router: '0x9Ac64Cc6e4415144C455BD8E4837Fea55603e5c3',
  coordinator: '0xDA3b641D438362C440Ac5458c57e00a712b66700',
  keyHash: '0x8596b430971ac45bdf6088665b9ad8e8630c9d5049ab54b14dff711bee7c0e26'
};
const deploymentRecordName = networkName === 'testnet' ? 'bai-tcg-bsc-testnet-v2.json' : 'bai-tcg-bsc-mainnet.json';
const outputPath = path.join(root, 'deployments', deploymentRecordName);
const existingRecord = fs.existsSync(outputPath) ? JSON.parse(fs.readFileSync(outputPath, 'utf8')) : null;
const canCheckExistingWithoutKey = !execute && existingRecord?.status?.startsWith('DEPLOYED_');

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match || match[1] in process.env) continue;
    process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2').replace(/\s+#.*$/, '');
  }
}
loadEnv(path.join(root, `.env.tcg-${networkName}`));
const env = process.env;
if (env.TCG_BSC_NETWORK && env.TCG_BSC_NETWORK.toLowerCase() !== networkName) {
  throw new Error(`.env.tcg-${networkName} sets TCG_BSC_NETWORK=${env.TCG_BSC_NETWORK}; use the matching --network value.`);
}
const missingSetup = [];
const requiredSetupKeys = [
  'BSC_RPC_URL', 'CHAINLINK_VRF_SUBSCRIPTION_ID',
  'BAI_TOTAL_SUPPLY', 'BAI_BUY_TAX_BPS', 'BAI_SELL_TAX_BPS', 'BAI_BUY_DIVIDEND_TAX_BPS',
  'BAI_SELL_DIVIDEND_TAX_BPS', 'TCG_MARKET_FEE_BPS', 'TCG_PACK_PRICE_1', 'TCG_PACK_PRICE_2',
  'TCG_PACK_PRICE_3', 'TCG_PACK_PRICE_4', 'TCG_CARD_IMAGE_BASE_URI'
];
if (networkName === 'mainnet') requiredSetupKeys.push('BAI_PRIVATE_SALE_WALLET','BAI_ECOSYSTEM_WALLET','BAI_OPERATIONS_WALLET','TCG_LIQUIDITY_WALLET');
requiredSetupKeys.push('BSC_USDT_ADDRESS');
if (!canCheckExistingWithoutKey) requiredSetupKeys.push('DEPLOYER_PRIVATE_KEY_FILE');
for (const name of requiredSetupKeys) {
  const value = env[name]?.trim();
  if (!value || /REPLACE_WITH|TODO|CHANGE_ME/i.test(value)) missingSetup.push(`${name}: fill in .env.tcg-${networkName}`);
}
for (const name of ['DEPLOYER_PRIVATE_KEY_FILE','ECOSYSTEM_PRIVATE_KEY_FILE']) {
  const setupKeyPath = env[name]?.trim();
  if (!setupKeyPath) continue;
  if (name === 'DEPLOYER_PRIVATE_KEY_FILE' && canCheckExistingWithoutKey && !fs.existsSync(path.resolve(setupKeyPath))) continue;
  const resolved = path.resolve(setupKeyPath);
  const relative = path.relative(root, resolved);
  const isInsideRepo = relative === '' || (relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative));
  if (!path.isAbsolute(setupKeyPath) || !fs.existsSync(resolved) || isInsideRepo) {
    missingSetup.push(`${name}: use an existing absolute key file outside the repository`);
  } else if (!/^0x[\da-fA-F]{64}$/.test(fs.readFileSync(resolved, 'utf8').trim())) {
    missingSetup.push(`${name}: key file must contain one 32-byte hex private key`);
  }
}
const setupArtDir = path.join(root, 'assets', 'tcg', 'nft-ready');
for (let code = 1; code <= 75; code++) {
  const file = path.join(setupArtDir, `GC-${String(code).padStart(3, '0')}.jpg`);
  if (!fs.existsSync(file) || fs.statSync(file).size < 20_000) missingSetup.push(`NFT artwork missing or too small: ${path.relative(root, file)}`);
}
if (!missingSetup.length) {
  const sealed = path.join(setupArtDir, 'PACK-SEALED.svg');
  if (!fs.existsSync(sealed) || fs.statSync(sealed).size < 2_000 || !fs.readFileSync(sealed, 'utf8').includes('<svg')) {
    missingSetup.push('NFT artwork: assets/tcg/nft-ready/PACK-SEALED.svg missing or invalid');
  }
}
if (missingSetup.length) {
  throw new Error(`Deployment setup is incomplete (${missingSetup.length} items):\n${missingSetup.map((item, index) => `  ${index + 1}. ${item}`).join('\n')}\nNo network calls or transactions were made.`);
}
const frontendApiUrl=(env.TCG_FRONTEND_API_URL||'').trim().replace(/\/$/,'');
if(frontendApiUrl) {
  let parsed;
  try { parsed=new URL(frontendApiUrl); } catch { throw new Error('TCG_FRONTEND_API_URL must be a complete HTTPS URL.'); }
  if(parsed.protocol!=='https:' && !['localhost','127.0.0.1'].includes(parsed.hostname)) throw new Error('TCG_FRONTEND_API_URL must use HTTPS outside localhost.');
}
const required = name => {
  const value = env[name]?.trim();
  if (!value) throw new Error(`Missing ${name}; configure it in .env.tcg-${networkName}.`);
  return value;
};
const addr = (name, value) => {
  try { return getAddress(value); } catch { throw new Error(`${name} must be a valid EVM address.`); }
};
const integer = (name, value, min, max) => {
  const number = Number(value);
  if (!Number.isInteger(number) || number < min || number > max) throw new Error(`${name} must be an integer in ${min}..${max}.`);
  return number;
};
const ipfsBase = required('TCG_CARD_IMAGE_BASE_URI');
if (!/^ipfs:\/\/(bafy[a-z2-7]{20,}|Qm[1-9A-HJ-NP-Za-km-z]{40,})\/$/.test(ipfsBase)) {
  throw new Error('TCG_CARD_IMAGE_BASE_URI must be the final ipfs://CID/ directory containing GC-001.jpg through GC-075.jpg.');
}
const nftArtDir = path.join(root, 'assets', 'tcg', 'nft-ready');
for (let code = 1; code <= 75; code++) {
  const file = path.join(nftArtDir, `GC-${String(code).padStart(3, '0')}.jpg`);
  if (!fs.existsSync(file) || fs.statSync(file).size < 20_000) throw new Error(`Missing or unexpectedly small NFT image ${file}; run npm run prepare:tcg-art before deployment.`);
  const signature = fs.readFileSync(file).subarray(0, 3);
  if (signature[0] !== 0xff || signature[1] !== 0xd8 || signature[2] !== 0xff) throw new Error(`NFT image is not a valid JPEG: ${file}`);
}
const sealedPackImage = path.join(nftArtDir, 'PACK-SEALED.svg');
if (!fs.existsSync(sealedPackImage) || fs.statSync(sealedPackImage).size < 2_000 ||
    !fs.readFileSync(sealedPackImage, 'utf8').includes('<svg')) {
  throw new Error(`Missing sealed-pack NFT artwork ${sealedPackImage}; upload it with the 75 card images before deployment.`);
}
const rpcUrl = required('BSC_RPC_URL');
let rpcEndpoint;
try { rpcEndpoint = new URL(rpcUrl); } catch { throw new Error('BSC_RPC_URL must be a complete HTTPS RPC URL.'); }
if (rpcEndpoint.protocol !== 'https:' && (networkName === 'mainnet' || !['localhost','127.0.0.1'].includes(rpcEndpoint.hostname))) {
  throw new Error('BSC_RPC_URL must use HTTPS; Mainnet never accepts a local or unencrypted RPC endpoint.');
}
const keyFile = env.DEPLOYER_PRIVATE_KEY_FILE?.trim();
let privateKey = '';
if (keyFile && fs.existsSync(path.resolve(keyFile))) {
  const resolvedKeyFile = path.resolve(keyFile);
  const relativeKeyFile = path.relative(root, resolvedKeyFile);
  const keyInsideRepo = relativeKeyFile === '' || (relativeKeyFile !== '..' && !relativeKeyFile.startsWith(`..${path.sep}`) && !path.isAbsolute(relativeKeyFile));
  if (!path.isAbsolute(keyFile) || keyInsideRepo) throw new Error('DEPLOYER_PRIVATE_KEY_FILE must be an existing absolute path outside this repository.');
  privateKey = fs.readFileSync(resolvedKeyFile, 'utf8').trim();
  if (!/^0x[\da-fA-F]{64}$/.test(privateKey)) throw new Error('Deployer key file must contain one 32-byte hex key.');
} else if (execute || !canCheckExistingWithoutKey) {
  throw new Error('DEPLOYER_PRIVATE_KEY_FILE must be an existing absolute path outside this repository.');
}
const provider = new JsonRpcProvider(rpcUrl, Number(chainId));
const deployerWallet = privateKey ? new Wallet(privateKey, provider) : null;
const deployer = deployerWallet ? await deployerWallet.getAddress() : addr('recorded deployer', existingRecord.params?.deployer);
if (existingRecord?.params?.deployer && existingRecord.params.deployer.toLowerCase() !== deployer.toLowerCase()) {
  throw new Error('Configured deployment key does not match the recorded testnet deployer.');
}
const testnetWalletDefault = networkName === 'testnet' ? deployer : undefined;
const roleWallet = name => {
  const value = env[name]?.trim();
  return value && !/REPLACE_WITH|TODO|CHANGE_ME/i.test(value) ? value : testnetWalletDefault || required(name);
};
const signer = deployerWallet ? new NonceManager(deployerWallet) : null;
const chain = await provider.getNetwork();
if (chain.chainId !== chainId) throw new Error(`RPC is chain ${chain.chainId}; expected ${chainId}.`);
const usdtAddress = addr('BSC_USDT_ADDRESS', required('BSC_USDT_ADDRESS'));
const routerAddress = addr('PANCAKE_V2_ROUTER', env.PANCAKE_V2_ROUTER?.trim() || networkDefaults.router);
const coordinatorAddress = addr('CHAINLINK_VRF_COORDINATOR', env.CHAINLINK_VRF_COORDINATOR?.trim() || networkDefaults.coordinator);
const privateSaleWallet = addr('BAI_PRIVATE_SALE_WALLET', roleWallet('BAI_PRIVATE_SALE_WALLET'));
const ecosystemWallet = addr('BAI_ECOSYSTEM_WALLET', roleWallet('BAI_ECOSYSTEM_WALLET'));
const operationsWallet = addr('BAI_OPERATIONS_WALLET', roleWallet('BAI_OPERATIONS_WALLET'));
const liquidityWallet = addr('TCG_LIQUIDITY_WALLET', roleWallet('TCG_LIQUIDITY_WALLET'));
const subscriptionId = BigInt(required('CHAINLINK_VRF_SUBSCRIPTION_ID'));
const keyHash = env.CHAINLINK_VRF_KEY_HASH?.trim() || networkDefaults.keyHash;
if (subscriptionId <= 0n || !/^0x[\da-fA-F]{64}$/.test(keyHash) || /^0x0+$/.test(keyHash)) throw new Error('VRF subscription ID and non-zero key hash are required.');
const confirmations = integer('CHAINLINK_VRF_CONFIRMATIONS', env.CHAINLINK_VRF_CONFIRMATIONS || '3', 3, 200);
const callbackGas = integer('CHAINLINK_VRF_CALLBACK_GAS', env.CHAINLINK_VRF_CALLBACK_GAS || '1500000', 300_000, 2_500_000);
const nativePayment = (env.CHAINLINK_VRF_NATIVE_PAYMENT || 'true').toLowerCase() === 'true';
if (env.CHAINLINK_VRF_NATIVE_PAYMENT && !['true','false'].includes(env.CHAINLINK_VRF_NATIVE_PAYMENT.toLowerCase())) throw new Error('CHAINLINK_VRF_NATIVE_PAYMENT must be true or false.');
const totalSupply = parseUnits(required('BAI_TOTAL_SUPPLY'), 18);
if (totalSupply * 4n / 10n <= parseUnits('92500',18) || totalSupply % 10n !== 0n || (totalSupply / 2n) % 50_000n !== 0n) throw new Error('BAI_TOTAL_SUPPLY must allow a separate 92,500 BAI pack reserve and an exact equal 50% allocation across 50,000 NFTs.');
const buyTaxBps = integer('BAI_BUY_TAX_BPS', required('BAI_BUY_TAX_BPS'), 0, 500);
const sellTaxBps = integer('BAI_SELL_TAX_BPS', required('BAI_SELL_TAX_BPS'), 0, 500);
const buyDividendTaxBps = integer('BAI_BUY_DIVIDEND_TAX_BPS', required('BAI_BUY_DIVIDEND_TAX_BPS'), 0, buyTaxBps);
const sellDividendTaxBps = integer('BAI_SELL_DIVIDEND_TAX_BPS', required('BAI_SELL_DIVIDEND_TAX_BPS'), 0, sellTaxBps);
const marketFeeBps = integer('TCG_MARKET_FEE_BPS', required('TCG_MARKET_FEE_BPS'), 0, 1_000);
const packPriceInputs = [1, 2, 3, 4].map(i => required(`TCG_PACK_PRICE_${i}`));
for (const value of packPriceInputs) if (!/^\d+(\.\d+)?$/.test(value) || Number(value) <= 0) throw new Error('Each pack price must be a positive decimal.');

function loadCardCatalog() {
  const source = fs.readFileSync(path.join(root, 'tcg-v2', 'tcg.js'), 'utf8');
  const pattern = /\{\s*code:\x27GC-(\d+)\x27[^}]*?\bname:\x27([^\x27]+)\x27[^}]*?\ben:\x27([^\x27]+)\x27[^}]*?\brarity:\x27(R|SR|S|SS|SSS)\x27[^}]*?\}/g;
  const cards = [...source.matchAll(pattern)].map(match => {
    const getString = key => {
      const value = match[0].match(new RegExp(`\\b${key}:\\s*'([^']*)'`));
      if (!value) throw new Error(`Card ${match[1]} is missing its ${key} metadata.`);
      return value[1];
    };
    const getNumber = key => {
      const value = match[0].match(new RegExp(`\\b${key}:\\s*(\\d+)`));
      if (!value) throw new Error(`Card ${match[1]} is missing its ${key} metadata.`);
      return Number(value[1]);
    };
    return {
      code:Number(match[1]), nameZh:getString('name'), name:getString('en'),
      rarity:({ R:0, SR:1, S:2, SS:3, SSS:4 })[match[4]],
      faction:getString('faction'), skill:getString('skill'), element:getString('element'),
      attack:getNumber('atk'), defense:getNumber('def')
    };
  }).sort((a,b) => a.code-b.code);
  if (cards.length !== 75 || cards.some((card,index) => card.code !== index+1)) throw new Error(`Catalog parser expected GC-001..GC-075; found ${cards.length} entries.`);
  const supplies = [43_525,4_875,1_275,288,37];
  const designs = [23,20,15,11,6];
  const indexes = [0,0,0,0,0];
  const namesZh = cards.map(card => card.nameZh);
  const names = cards.map(card => card.name);
  const factions = cards.map(card => card.faction);
  const skills = cards.map(card => card.skill);
  const elements = cards.map(card => card.element);
  const attacks = cards.map(card => card.attack);
  const defenses = cards.map(card => card.defense);
  const rarities = cards.map(card => card.rarity);
  const caps = cards.map(card => {
    const rarity = card.rarity;
    const cap = Math.floor(supplies[rarity] / designs[rarity]) + (indexes[rarity]++ < supplies[rarity] % designs[rarity] ? 1 : 0);
    return cap;
  });
  const totals = [0,0,0,0,0];
  cards.forEach((card,index) => totals[card.rarity] += caps[index]);
  if (totals.some((value,index) => value !== supplies[index])) throw new Error('Catalog edition caps do not match the 50,000-card season supply.');
  return { namesZh, names, factions, skills, elements, attacks, defenses, rarities, caps };
}
const catalog = loadCardCatalog();
const router = new Contract(routerAddress, ['function factory() view returns(address)'], provider);
const factoryAddress = addr('Pancake V2 factory', await router.factory());
const usdt = new Contract(usdtAddress, ['function decimals() view returns(uint8)','function symbol() view returns(string)','function balanceOf(address) view returns(uint256)'], provider);
const quoteSymbol = await usdt.symbol();
if (networkName === 'mainnet' && quoteSymbol !== 'USDT') {
  throw new Error(`Configured BSC quote-token symbol is ${JSON.stringify(quoteSymbol)}; the current site labels all quote amounts USDT. Configure a verified USDT contract or update the site denomination before deployment.`);
}
const decimals = Number(await usdt.decimals());
if (decimals < 6 || decimals > 18) throw new Error(`Unsupported BSC USDT decimals ${decimals}.`);
const prices = packPriceInputs.map(value => parseUnits(value, decimals));
const coordinator = new Contract(coordinatorAddress, ['function getSubscription(uint256) view returns(uint96 balance,uint96 nativeBalance,uint64 reqCount,address owner,address[] consumers)'], provider);
const subscription = await coordinator.getSubscription(subscriptionId);
if (subscription.owner.toLowerCase() !== deployer.toLowerCase()) throw new Error(`VRF subscription owner ${subscription.owner} must be the deployment wallet ${deployer}.`);
if (nativePayment ? subscription.nativeBalance === 0n : subscription.balance === 0n) throw new Error('VRF subscription has no balance in the configured payment asset.');
const [usdtCode, routerCode, coordinatorCode, factoryCode, deployerBnb, usdtBalance] = await Promise.all([
  provider.getCode(usdtAddress), provider.getCode(routerAddress), provider.getCode(coordinatorAddress), provider.getCode(factoryAddress),
  provider.getBalance(deployer), usdt.balanceOf(deployer)
]);
if ([usdtCode, routerCode, coordinatorCode, factoryCode].some(code => code === '0x')) throw new Error('One or more configured BSC dependencies have no contract code.');
if (deployerBnb === 0n) throw new Error('Deployment wallet has no BNB for deployment gas and contract setup transactions.');

const params = {
  network: networkName === 'mainnet' ? 'BNB Smart Chain Mainnet' : 'BNB Smart Chain Testnet', chainId: Number(chainId), deployer,
  usdt: usdtAddress, usdtDecimals: decimals, pancakeV2Router: routerAddress, pancakeV2Factory: factoryAddress,
  vrfCoordinator: coordinatorAddress, vrfSubscriptionId: subscriptionId.toString(), vrfKeyHash: keyHash,
  vrfConfirmations: confirmations, vrfCallbackGas: callbackGas, vrfNativePayment: nativePayment,
  baiTotalSupply: formatUnits(totalSupply,18), baiBuyTaxBps: buyTaxBps, baiSellTaxBps: sellTaxBps,
  baiInitialAllocation: { liquidity:formatUnits(totalSupply*4_000n/10_000n-parseUnits('92500',18),18), liquidityAndPackRewards:formatUnits(totalSupply*4_000n/10_000n,18), privateSaleAndMarketing:formatUnits(totalSupply/10n,18), nftHolders:formatUnits(totalSupply/2n,18), packRewards:formatUnits(parseUnits('92500',18),18), cardClaimEach:formatUnits(totalSupply/2n/50_000n,18) },
  baiBuyDividendTaxBps: buyDividendTaxBps, baiSellDividendTaxBps: sellDividendTaxBps,
  marketplaceFeeBps: marketFeeBps, packPrices: packPriceInputs, packCount: 10_000, cardsPerPack: 5,
  packRewardsBai: [1,5,15,100], packRewardReserveBai: '92500',
  catalogRarities: catalog.rarities, editionCaps: catalog.caps, imageBaseURI: ipfsBase,
  cardNamesZh: catalog.namesZh, cardNamesEn: catalog.names, cardFactions: catalog.factions,
  cardSkills: catalog.skills, cardElements: catalog.elements, cardAttack: catalog.attacks, cardDefense: catalog.defenses,
  wallets: { privateSaleWallet, ecosystemWallet, operationsWallet, liquidityWallet },
  liquidity: 'Not created or locked by this deployment script. Pack proceeds route 50% of USDT to the configured liquidity wallet.'
};

execFileSync(process.execPath, ['scripts/compile-tcg.mjs'], { cwd: root, stdio: 'inherit' });
const artifact = name => JSON.parse(fs.readFileSync(path.join(root,'artifacts','tcg',`${name}.json`),'utf8'));
let record = existingRecord;
if (record) {
  const comparable = value => {
    if (typeof value === 'string' && /^\d+(?:\.\d+)?$/.test(value)) {
      const [whole, fraction = ''] = value.split('.');
      const trimmedFraction = fraction.replace(/0+$/, '');
      return trimmedFraction ? `${whole}.${trimmedFraction}` : whole;
    }
    if (Array.isArray(value)) return value.map(comparable);
    if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => [key, comparable(value[key])]));
    return value;
  };
  const settingDifferences = [...new Set([...Object.keys(record.params ?? {}), ...Object.keys(params)])]
    .filter(key => JSON.stringify(comparable(record.params?.[key])) !== JSON.stringify(comparable(params[key])));
  if (settingDifferences.length) {
    throw new Error(`Existing deployment record at ${outputPath} has different settings (${settingDifferences.join(', ')}); refusing to overwrite.`);
  }
}
if (!execute) {
  process.stdout.write(`${JSON.stringify({ ...params, deployerBnb:formatUnits(deployerBnb,18), deployerUsdt:formatUnits(usdtBalance,decimals) },null,2)}\n`);
  process.stdout.write(record ? `Read-only preflight passed for the existing deployment at ${outputPath}. No transaction sent.\n` : 'Read-only preflight passed. No transaction sent.\n');
  process.exit(0);
}

const rl = readline.createInterface({ input: stdin, output: stdout });
const confirmation = await rl.question(
  networkName === 'mainnet' ? 'Type DEPLOY BAI TCG TO BSC MAINNET to send deployment transactions: ' : 'Type DEPLOY BAI TCG TO BSC TESTNET to send deployment transactions: '
);
rl.close();
const expectedConfirmation = networkName === 'mainnet' ? 'DEPLOY BAI TCG TO BSC MAINNET' : 'DEPLOY BAI TCG TO BSC TESTNET';
if (confirmation !== expectedConfirmation) throw new Error('Confirmation did not match; no transaction sent.');

record ||= { status:'DEPLOYING', startedAt:new Date().toISOString(), params, contracts:{}, transactions:{}, deploymentBlocks:{}, wiring:{} };
record.deploymentBlocks ||= {};
fs.mkdirSync(path.dirname(outputPath),{recursive:true});
const save = () => fs.writeFileSync(outputPath,`${JSON.stringify(record,null,2)}\n`);
save();

async function deploy(name, key, args) {
  if (record.contracts[key]) {
    const code = await provider.getCode(record.contracts[key]);
    const hash = record.transactions[`${key}Deployment`];
    if (code !== '0x') {
      if (!record.deploymentBlocks[key] && hash) {
        const receipt = await provider.getTransactionReceipt(hash);
        if (receipt?.status === 1) { record.deploymentBlocks[key] = Number(receipt.blockNumber); save(); }
      }
      return new Contract(record.contracts[key],artifact(name).abi,signer);
    }
    if (!hash) throw new Error(`Recorded ${name} address has no code and no deployment transaction hash.`);
    const receipt = await provider.waitForTransaction(hash,1);
    if (!receipt || receipt.status !== 1 || !receipt.contractAddress) throw new Error(`${name} deployment transaction failed: ${hash}`);
    record.contracts[key] = receipt.contractAddress;
    record.deploymentBlocks[key] = Number(receipt.blockNumber);
    save();
    return new Contract(receipt.contractAddress,artifact(name).abi,signer);
  }
  const build=artifact(name);
  const factory=new ContractFactory(build.abi,build.bytecode,signer);
  const deploymentRequest=await factory.getDeployTransaction(...args);
  const initCodeBytes=(deploymentRequest.data.length-2)/2;
  if (initCodeBytes > 49_152) throw new Error(`${name} deployment init code is ${initCodeBytes} bytes including arguments; EIP-3860 allows at most 49,152.`);
  const deployed=await factory.deploy(...args);
  const address=await deployed.getAddress();
  record.contracts[key]=address;
  record.transactions[`${key}Deployment`]=deployed.deploymentTransaction().hash;
  save();
  const receipt=await deployed.deploymentTransaction().wait(1);
  if (!receipt || receipt.status !== 1) throw new Error(`${name} deployment failed: ${record.transactions[`${key}Deployment`]}`);
  record.deploymentBlocks[key] = Number(receipt.blockNumber);
  save();
  process.stdout.write(`${name}: ${address}\n`);
  return deployed;
}
async function transact(key, send, check) {
  if (record.wiring[key]) return;
  if (await check()) { record.wiring[key]=true; save(); return; }
  let hash=record.transactions[key];
  if (!hash) {
    const tx=await send();
    hash=tx.hash;
    record.transactions[key]=hash;
    save();
  }
  const receipt=await provider.waitForTransaction(hash,1);
  if (!receipt || receipt.status !== 1) throw new Error(`Setup transaction ${key} failed: ${hash}`);
  if (!await check()) throw new Error(`Setup transaction ${key} mined but its on-chain state is not set.`);
  record.wiring[key]=true;
  save();
  process.stdout.write(`${key}: ${hash}\n`);
}

const cards=await deploy('BAITCGCards','cards',[deployer,ipfsBase]);
for (let start = Number(await cards.catalogCursor()); start < 75;) {
  const end = Math.min(start + 15, 75);
  const rows = Array.from({length:end-start},(_,offset)=>{
    const index=start+offset;
    return [catalog.namesZh[index],catalog.names[index],catalog.factions[index],catalog.skills[index],catalog.elements[index],catalog.rarities[index],catalog.attacks[index],catalog.defenses[index],catalog.caps[index]];
  });
  const key = `catalogBatch${String(start).padStart(2,'0')}`;
  await transact(key,()=>cards.setCardCatalogBatch(start,rows),async()=>Number(await cards.catalogCursor())>=end);
  start = Number(await cards.catalogCursor());
}
await transact('catalogFinalize',()=>cards.finalizeCatalog(),async()=>await cards.catalogFinalized());
const vault=await deploy('BAITCGRewardsVault','vault',[deployer,record.contracts.cards,usdtAddress]);
const token=await deploy('BAITCGToken','token',[totalSupply,buyTaxBps,sellTaxBps,buyDividendTaxBps,sellDividendTaxBps,privateSaleWallet,ecosystemWallet,liquidityWallet,operationsWallet,factoryAddress,usdtAddress,record.contracts.vault]);
const market=await deploy('BAITCGMarketplace','market',[record.contracts.cards,usdtAddress,record.contracts.vault,marketFeeBps]);
const packNFT=await deploy('BAITCGPackNFT','packNFT',[deployer,ipfsBase]);
const pack=await deploy('BAITCGPackSale','packSale',[coordinatorAddress,keyHash,subscriptionId,confirmations,callbackGas,nativePayment,usdtAddress,record.contracts.cards,record.contracts.packNFT,record.contracts.token,liquidityWallet,operationsWallet,prices]);
await transact('vaultSources',()=>vault.setSources(record.contracts.token,record.contracts.market),async()=>
  (await vault.baiToken()).toLowerCase()===record.contracts.token.toLowerCase() && (await vault.marketplace()).toLowerCase()===record.contracts.market.toLowerCase());
await transact('packMinter',()=>packNFT.setMinter(record.contracts.packSale),async()=>
  (await packNFT.minter()).toLowerCase()===record.contracts.packSale.toLowerCase());
await transact('cardMinter',()=>cards.setMinter(record.contracts.packSale),async()=>
  (await cards.minter()).toLowerCase()===record.contracts.packSale.toLowerCase());
if (deployer.toLowerCase() === ecosystemWallet.toLowerCase()) {
  await transact('packRewardsFunded',()=>token.fundPackRewards(record.contracts.packSale),async()=>
    await token.packRewardsFunded(record.contracts.packSale));
} else {
  record.wiring.packRewardsFunded=await token.packRewardsFunded(record.contracts.packSale);
  save();
}
const vrfWriter=new Contract(coordinatorAddress,['function getSubscription(uint256) view returns(uint96 balance,uint96 nativeBalance,uint64 reqCount,address owner,address[] consumers)','function addConsumer(uint256,address)'],signer);
await transact('vrfConsumer',()=>vrfWriter.addConsumer(subscriptionId,record.contracts.packSale),async()=>{
  const current=await vrfWriter.getSubscription(subscriptionId);
  return current.consumers.some(consumer=>consumer.toLowerCase()===record.contracts.packSale.toLowerCase());
});
for (const key of ['cards','token','market','packSale','packNFT','vault']) {
  if (!Number.isSafeInteger(record.deploymentBlocks[key]) || record.deploymentBlocks[key] < 1) {
    throw new Error(`Deployment block for ${key} is missing; resolve it from the recorded deployment transaction before marking deployment complete.`);
  }
}
const rewardsReady=await token.packRewardsFunded(record.contracts.packSale);
record.wiring.packRewardsFunded=rewardsReady;
record.wiring.saleControlAvailable=!(await pack.saleEnabled());
if(!record.wiring.saleControlAvailable) throw new Error('New pack-sale deployment did not start with sales closed.');
record.status=networkName==='mainnet'?(rewardsReady?'DEPLOYED_MAINNET':'DEPLOYED_MAINNET_PENDING_REWARDS'):(rewardsReady?'DEPLOYED_TESTNET_READY':'DEPLOYED_TESTNET_PENDING_REWARDS');
record.completedAt=new Date().toISOString();
const frontendConfig={
  chainId:Number(chainId),chainName:params.network,rpcUrl:networkName==='mainnet'?'https://bsc-dataseed.bnbchain.org':'https://bsc-testnet-dataseed.bnbchain.org',
  explorerUrl:networkName==='mainnet'?'https://bscscan.com':'https://testnet.bscscan.com',apiUrl:frontendApiUrl,saleControlEnabled:true,
  quoteToken:usdtAddress,cards:record.contracts.cards,market:record.contracts.market,packSale:record.contracts.packSale,
  token:record.contracts.token,vault:record.contracts.vault,packNFT:record.contracts.packNFT
};
if(frontendApiUrl) {
  fs.writeFileSync(path.join(root,'tcg-v2','config.js'),`/* Generated from ${path.basename(outputPath)} after deployment. */\nwindow.BAI_TCG_CONFIG = Object.freeze(${JSON.stringify(frontendConfig,null,2)});\n`);
  record.frontendConfigGenerated=true;
} else {
  record.frontendConfigGenerated=false;
}
save();
process.stdout.write(`Deployment complete. ${rewardsReady?'Sale reward reserve is funded.':'Sale is not ready for purchases until the ecosystem wallet funds 92,500 BAI; run npm run fund:tcg:rewards -- --network '+networkName+' --execute.'} ${frontendApiUrl?'Frontend config written to tcg-v2/config.js.':'Frontend config not written because TCG_FRONTEND_API_URL is not set; configure the backend, then run npm run configure:tcg:frontend.'} No LP was created or locked. Record: ${outputPath}\n`);
