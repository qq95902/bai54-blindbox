import fs from 'node:fs';
import path from 'node:path';
import { Contract, JsonRpcProvider, formatUnits, getAddress, parseUnits } from 'ethers';

const root = process.cwd();
const networkArg = process.argv.indexOf('--network');
const network = networkArg >= 0 ? process.argv[networkArg + 1] : 'testnet';
if (network !== 'testnet') throw new Error('The browser wallet deploy page is currently restricted to BSC testnet.');

function loadEnv(file) {
  const values = {};
  if (!fs.existsSync(file)) throw new Error(`Missing ${file}.`);
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (match) values[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2').replace(/\s+#.*$/, '');
  }
  return values;
}
const env = loadEnv(path.join(root, '.env.tcg-testnet'));
const value = (name) => env[name]?.trim() ?? '';
const required = (name) => {
  const result = value(name);
  if (!result || /REPLACE_WITH|TODO|CHANGE_ME/i.test(result)) throw new Error(`${name} is not set in .env.tcg-testnet.`);
  return result;
};
const address = (name, input) => {
  try { return getAddress(input); } catch { throw new Error(`${name} must be a valid EVM address.`); }
};
const positive = (name, input) => {
  if (!/^\d+(\.\d+)?$/.test(input) || Number(input) <= 0) throw new Error(`${name} must be a positive decimal.`);
  return input;
};

if (value('TCG_BSC_NETWORK') !== 'testnet') throw new Error('.env.tcg-testnet must set TCG_BSC_NETWORK=testnet.');
const rpcUrl = required('BSC_RPC_URL');
const configuredUsdt = value('BSC_USDT_ADDRESS');
const usdtAddress = configuredUsdt && !/REPLACE_WITH|TODO|CHANGE_ME/i.test(configuredUsdt) ? address('BSC_USDT_ADDRESS', configuredUsdt) : '';
const configuredSubscriptionId = value('CHAINLINK_VRF_SUBSCRIPTION_ID');
const subscriptionId = configuredSubscriptionId && !/REPLACE_WITH|TODO|CHANGE_ME/i.test(configuredSubscriptionId) ? configuredSubscriptionId : '';
if (subscriptionId && (!/^\d+$/.test(subscriptionId) || BigInt(subscriptionId) <= 0n)) throw new Error('CHAINLINK_VRF_SUBSCRIPTION_ID must be a positive number.');
const imageBaseURI = required('TCG_CARD_IMAGE_BASE_URI');
if (!/^ipfs:\/\/(bafy[a-z2-7]{20,}|Qm[1-9A-HJ-NP-Za-km-z]{40,})\/$/.test(imageBaseURI)) throw new Error('TCG_CARD_IMAGE_BASE_URI must be ipfs://<CID>/.');
for (const key of ['BAI_TOTAL_SUPPLY','BAI_BUY_TAX_BPS','BAI_SELL_TAX_BPS','BAI_BUY_DIVIDEND_TAX_BPS','BAI_SELL_DIVIDEND_TAX_BPS','TCG_MARKET_FEE_BPS']) required(key);
const packPrices = [1,2,3,4].map((tier) => positive(`TCG_PACK_PRICE_${tier}`, required(`TCG_PACK_PRICE_${tier}`)));
const taxBps = ['BAI_BUY_TAX_BPS','BAI_SELL_TAX_BPS','BAI_BUY_DIVIDEND_TAX_BPS','BAI_SELL_DIVIDEND_TAX_BPS','TCG_MARKET_FEE_BPS'];
for (const key of taxBps) if (!/^\d+$/.test(value(key))) throw new Error(`${key} must be an integer.`);
if (Number(value('BAI_BUY_DIVIDEND_TAX_BPS')) > Number(value('BAI_BUY_TAX_BPS')) || Number(value('BAI_SELL_DIVIDEND_TAX_BPS')) > Number(value('BAI_SELL_TAX_BPS'))) throw new Error('Reward tax portions cannot exceed total buy/sell tax.');
const baiSupply=parseUnits(value('BAI_TOTAL_SUPPLY'),18);
const baiLiquidityAllocation=baiSupply*4n/10n;
const baiHolderAllocation=baiSupply/2n;
const baiPackRewards=parseUnits('92500',18);
if(baiSupply%10n!==0n||baiLiquidityAllocation<=baiPackRewards||baiHolderAllocation%50_000n!==0n) throw new Error('BAI_TOTAL_SUPPLY must allow a separate pack reserve and an exact equal allocation across 50,000 NFTs.');
for (const key of ['BAITestQuoteToken','BAITCGCards','BAITCGRewardsVault','BAITCGToken','BAITCGMarketplace','BAITCGPackNFT','BAITCGPackSale']) {
  if (!fs.existsSync(path.join(root,'artifacts','tcg',`${key}.json`))) throw new Error(`Missing compiled artifact ${key}; run npm run compile:tcg first.`);
}
const artDir = path.join(root,'assets','tcg','nft-ready');
for (let n=1;n<=75;n++) {
  const file=path.join(artDir,`GC-${String(n).padStart(3,'0')}.jpg`);
  if (!fs.existsSync(file) || fs.statSync(file).size<20_000) throw new Error(`Missing card artwork ${path.relative(root,file)}.`);
}
if (!fs.existsSync(path.join(artDir,'PACK-SEALED.svg'))) throw new Error('Missing PACK-SEALED.svg.');

const source=fs.readFileSync(path.join(root,'tcg-v2','tcg.js'),'utf8');
const pattern=/\{\s*code:\x27GC-(\d+)\x27[^}]*?\bname:\x27([^\x27]+)\x27[^}]*?\ben:\x27([^\x27]+)\x27[^}]*?\brarity:\x27(R|SR|S|SS|SSS)\x27[^}]*?\}/g;
const cards=[...source.matchAll(pattern)].map((match)=>{
  const getString=(key)=>{ const found=match[0].match(new RegExp(`\\b${key}:\\s*'([^']*)'`)); if(!found) throw new Error(`GC-${match[1]} missing ${key}.`); return found[1]; };
  const getNumber=(key)=>{ const found=match[0].match(new RegExp(`\\b${key}:\\s*(\\d+)`)); if(!found) throw new Error(`GC-${match[1]} missing ${key}.`); return Number(found[1]); };
  return { code:Number(match[1]), nameZh:getString('name'), name:getString('en'), rarity:({R:0,SR:1,S:2,SS:3,SSS:4})[match[4]], faction:getString('faction'), skill:getString('skill'), element:getString('element'), attack:getNumber('atk'), defense:getNumber('def') };
}).sort((a,b)=>a.code-b.code);
if(cards.length!==75 || cards.some((card,index)=>card.code!==index+1)) throw new Error(`Expected GC-001..GC-075, found ${cards.length} catalog rows.`);
const supplies=[43_525,4_875,1_275,288,37], designs=[23,20,15,11,6], rarityIndexes=[0,0,0,0,0];
const caps=cards.map((card)=>{ const base=Math.floor(supplies[card.rarity]/designs[card.rarity]); return base+(rarityIndexes[card.rarity]++<supplies[card.rarity]%designs[card.rarity]?1:0); });
const totals=[0,0,0,0,0]; cards.forEach((card,index)=>totals[card.rarity]+=caps[index]);
if(totals.some((total,index)=>total!==supplies[index])) throw new Error('Card edition caps do not equal the season supply.');

const router='0x9Ac64Cc6e4415144C455BD8E4837Fea55603e5c3';
const coordinator='0xDA3b641D438362C440Ac5458c57e00a712b66700';
const keyHash=value('CHAINLINK_VRF_KEY_HASH')||'0x8596b430971ac45bdf6088665b9ad8e8630c9d5049ab54b14dff711bee7c0e26';
const provider=new JsonRpcProvider(rpcUrl,97);
const chain=await provider.getNetwork();
if(chain.chainId!==97n) throw new Error(`RPC is chain ${chain.chainId}; expected BSC testnet 97.`);
for(const [label,contractAddress] of [['Pancake V2 router',router],['Chainlink VRF coordinator',coordinator]]) {
  if(await provider.getCode(contractAddress)==='0x') throw new Error(`${label} address has no contract code on this network.`);
}
if(usdtAddress && await provider.getCode(usdtAddress)==='0x') throw new Error('Test quote token address has no contract code on this network.');
const routerContract=new Contract(router,['function factory() view returns(address)'],provider);
const factory=getAddress(await routerContract.factory());
if(await provider.getCode(factory)==='0x') throw new Error('Pancake V2 factory has no contract code on this network.');
const usdtDecimals=usdtAddress ? Number(await new Contract(usdtAddress,['function decimals() view returns(uint8)'],provider).decimals()) : 6;
if(usdtDecimals<6||usdtDecimals>18) throw new Error(`Unsupported quote token decimals: ${usdtDecimals}.`);
let subscription={owner:'',nativeBalance:0n,balance:0n};
if(subscriptionId) {
  const vrf=new Contract(coordinator,['function getSubscription(uint256) view returns(uint96 balance,uint96 nativeBalance,uint64 reqCount,address owner,address[] consumers)'],provider);
  subscription=await vrf.getSubscription(subscriptionId);
}
const nativePayment=(value('CHAINLINK_VRF_NATIVE_PAYMENT')||'true').toLowerCase()==='true';
if(!['true','false'].includes((value('CHAINLINK_VRF_NATIVE_PAYMENT')||'true').toLowerCase())) throw new Error('CHAINLINK_VRF_NATIVE_PAYMENT must be true or false.');
if(subscriptionId && nativePayment&&subscription.nativeBalance===0n) throw new Error('VRF subscription has no native BNB balance.');
if(subscriptionId && !nativePayment&&subscription.balance===0n) throw new Error('VRF subscription has no LINK balance.');

const params={
  network:'BNB Smart Chain Testnet',chainId:97,deployer:'',usdt:usdtAddress,usdtDecimals,
  pancakeV2Router:router,pancakeV2Factory:factory,vrfCoordinator:coordinator,vrfSubscriptionId:subscriptionId,
  vrfKeyHash:keyHash,vrfConfirmations:Number(value('CHAINLINK_VRF_CONFIRMATIONS')||3),
  vrfCallbackGas:Number(value('CHAINLINK_VRF_CALLBACK_GAS')||1500000),vrfNativePayment:nativePayment,
  baiTotalSupply:value('BAI_TOTAL_SUPPLY'),baiInitialAllocation:{liquidity:formatUnits(baiLiquidityAllocation-baiPackRewards,18),liquidityAndPackRewards:formatUnits(baiLiquidityAllocation,18),privateSaleAndMarketing:formatUnits(baiSupply/10n,18),nftHolders:formatUnits(baiHolderAllocation,18),packRewards:formatUnits(baiPackRewards,18),cardClaimEach:formatUnits(baiHolderAllocation/50_000n,18)},baiBuyTaxBps:Number(value('BAI_BUY_TAX_BPS')),
  baiSellTaxBps:Number(value('BAI_SELL_TAX_BPS')),baiBuyDividendTaxBps:Number(value('BAI_BUY_DIVIDEND_TAX_BPS')),
  baiSellDividendTaxBps:Number(value('BAI_SELL_DIVIDEND_TAX_BPS')),marketplaceFeeBps:Number(value('TCG_MARKET_FEE_BPS')),
  packPrices,packCount:10000,cardsPerPack:5,packRewardsBai:[1,5,15,100],packRewardReserveBai:'92500',
  catalogRarities:cards.map((card)=>card.rarity),editionCaps:caps,imageBaseURI,
  cardNamesZh:cards.map((card)=>card.nameZh),cardNamesEn:cards.map((card)=>card.name),
  cardFactions:cards.map((card)=>card.faction),cardSkills:cards.map((card)=>card.skill),
  cardElements:cards.map((card)=>card.element),cardAttack:cards.map((card)=>card.attack),cardDefense:cards.map((card)=>card.defense),
  wallets:{privateSaleWallet:value('BAI_PRIVATE_SALE_WALLET'),ecosystemWallet:value('BAI_ECOSYSTEM_WALLET'),operationsWallet:value('BAI_OPERATIONS_WALLET'),liquidityWallet:value('TCG_LIQUIDITY_WALLET')},
  liquidity:'Not created or locked by this deployment script. Pack proceeds route 50% of USDT to the configured liquidity wallet.'
};
const roleEnvToParam={BAI_PRIVATE_SALE_WALLET:'privateSaleWallet',BAI_ECOSYSTEM_WALLET:'ecosystemWallet',BAI_OPERATIONS_WALLET:'operationsWallet',TCG_LIQUIDITY_WALLET:'liquidityWallet'};
for(const [envKey,paramKey] of Object.entries(roleEnvToParam)) {
  if(params.wallets[paramKey]) params.wallets[paramKey]=address(envKey,params.wallets[paramKey]);
}
const plan={network,createdAt:new Date().toISOString(),rpcUrl,params,roleOverrides:params.wallets,frontendApiUrl:value('TCG_FRONTEND_API_URL').replace(/^https:\/\/REPLACE_WITH.*$/i,'').replace(/\/$/,''),
  needsTestQuote:!usdtAddress,needsVrfSubscription:!subscriptionId,
  display:{vrfOwner:subscription.owner,vrfNativeBalance:formatUnits(subscription.nativeBalance,18),vrfLinkBalance:formatUnits(subscription.balance,18)}};
const out=path.join(root,'deployments','tcg-wallet-plan.json');
fs.writeFileSync(out,`${JSON.stringify(plan,null,2)}\n`);
process.stdout.write(`Wallet deployment plan prepared for BSC testnet: ${out}\nNo transaction sent. The private key file setting was not read.\n`);
