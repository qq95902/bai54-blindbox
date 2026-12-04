import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import solc from 'solc';
import { AbiCoder, BrowserProvider, ContractFactory, ZeroAddress, formatUnits, keccak256, parseUnits } from 'ethers';

const root = path.resolve(import.meta.dirname, '..');
const sources = {};
for (const file of ['contracts/BAITCGCore.sol', 'sandbox/Mocks.sol']) {
  sources[file] = { content: fs.readFileSync(path.join(root, file), 'utf8') };
}
const input = {
  language: 'Solidity', sources,
  settings: { optimizer: { enabled: true, runs: 1 }, viaIR: true, evmVersion: 'shanghai', outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object', 'evm.deployedBytecode.object'] } } }
};
function findImports(importPath) {
  for (const file of [path.resolve(root, importPath), path.resolve(root, 'node_modules', importPath)]) {
    if (fs.existsSync(file)) return { contents: fs.readFileSync(file, 'utf8') };
  }
  return { error: `Import not found: ${importPath}` };
}
const compiled = JSON.parse(solc.compile(JSON.stringify(input), { import: findImports }));
const errors = (compiled.errors ?? []).filter(item => item.severity === 'error');
if (errors.length) throw new Error(errors.map(item => item.formattedMessage).join('\n'));
let provider;
let closeProvider = async () => {};
try {
  const ganache = (await import('ganache')).default;
  const localChain = ganache.provider({
    logging: { quiet: true },
    chain: { chainId: 31337, hardfork: 'shanghai', allowUnlimitedContractSize: false },
    miner: { blockGasLimit: 30_000_000 }, wallet: { totalAccounts: 10, defaultBalance: 100_000 }
  });
  provider = new BrowserProvider(localChain);
  closeProvider = async () => { provider.destroy(); await localChain.disconnect(); };
} catch (error) {
  if (error?.code !== 'ERR_MODULE_NOT_FOUND') throw error;
  const configPath = path.join(root, 'hardhat.config.cjs');
  if (fs.existsSync(configPath)) throw new Error('Refusing to overwrite an existing Hardhat config for sandbox fallback.');
  fs.writeFileSync(configPath, "module.exports = { solidity: '0.8.26', networks: { hardhat: { chainId: 31337, hardfork: 'shanghai' } } };\n");
  try {
    const hre = (await import('hardhat')).default;
    provider = new BrowserProvider(hre.network.provider);
    closeProvider = async () => fs.rmSync(configPath, { force: true });
  } catch (fallbackError) {
    fs.rmSync(configPath, { force: true });
    throw fallbackError;
  }
}
const signers = await Promise.all(Array.from({ length: 9 }, (_, i) => provider.getSigner(i)));
const [admin, buyer, direct, second, thirdParty, buyer2, ops, liquidity, other] = signers;
const address = await Promise.all(signers.map(signer => signer.getAddress()));
let passed = 0;
const checks = [];
function ok(condition, label) { if (!condition) throw new Error(`FAIL: ${label}`); passed++; checks.push(`PASS ${label}`); }
async function tx(call) { const response = await call; return response.wait(); }
async function revert(label, call) { try { await tx(call); } catch { passed++; checks.push(`PASS revert: ${label}`); return; } throw new Error(`Expected revert: ${label}`); }
function artifact(source, name) { const result = compiled.contracts[source]?.[name]; if (!result?.evm?.bytecode?.object) throw new Error(`Missing artifact ${name}`); return result; }
function findSeedWithRareHits(tier, targetHits) {
  const basePools = [[23500,1250,213,35,2],[12900,1650,375,68,7],[5625,1350,412,98,15],[1500,625,275,87,13]];
  const coder = AbiCoder.defaultAbiCoder();
  for (let seed = 1n; seed < 5_000_000n; seed++) {
    const pools = [...basePools[tier]];
    let hits = 0;
    for (let index = 0; index < 5; index++) {
      const encoded = coder.encode(['uint256','uint8','string'], [seed,index,'BAI_TCG_RARITY']);
      let pick = BigInt(keccak256(encoded)) % BigInt(pools.reduce((sum,n)=>sum+n,0));
      for (let rarity = 0; rarity < pools.length; rarity++) {
        if (pick < BigInt(pools[rarity])) { pools[rarity]--; if (rarity === 4) hits++; break; }
        pick -= BigInt(pools[rarity]);
      }
    }
    if (hits >= targetHits) return seed;
  }
  throw new Error(`Could not find a seed with ${targetHits} SSS draws in ${tier} tier.`);
}
async function deploy(source, name, args = [], signer = admin) {
  const a = artifact(source, name);
  const instance = await new ContractFactory(a.abi, `0x${a.evm.bytecode.object}`, signer).deploy(...args, { gasLimit: 25_000_000 });
  await instance.waitForDeployment();
  return instance;
}
try {
  const catalogSource = fs.readFileSync(path.join(root, 'tcg-v2/tcg.js'), 'utf8');
  const cardPattern = /\{\s*code:\x27GC-(\d+)\x27[^}]*?\bname:\x27([^\x27]+)\x27[^}]*?\ben:\x27([^\x27]+)\x27[^}]*?\brarity:\x27(R|SR|S|SS|SSS)\x27[^}]*?\}/g;
  const entries = [...catalogSource.matchAll(cardPattern)].map(m => {
    const stringField = key => m[0].match(new RegExp(`\\b${key}:\\s*'([^']*)'`))?.[1];
    const numberField = key => Number(m[0].match(new RegExp(`\\b${key}:\\s*(\\d+)`))?.[1]);
    return { code:Number(m[1]), nameZh:stringField('name'), nameEn:stringField('en'), rarity:({R:0,SR:1,S:2,SS:3,SSS:4})[m[4]],
      element:stringField('element'), faction:stringField('faction'), skill:stringField('skill'), attack:numberField('atk'), defense:numberField('def') };
  }).sort((a,b) => a.code-b.code);
  if (entries.length !== 75 || entries.some((item,index) => item.code !== index + 1)) throw new Error(`Expected 75 catalog cards; found ${entries.length}`);
  const supply = [43_525,4_875,1_275,288,37], designCounts = [23,20,15,11,6], indexes = [0,0,0,0,0];
  const caps = entries.map(item => Math.floor(supply[item.rarity] / designCounts[item.rarity]) + (indexes[item.rarity]++ < supply[item.rarity] % designCounts[item.rarity] ? 1 : 0));
  const namesZh = entries.map(item => item.nameZh), namesEn = entries.map(item => item.nameEn);
  const factions = entries.map(item => item.faction), skills = entries.map(item => item.skill), elements = entries.map(item => item.element);
  const attacks = entries.map(item => item.attack), defenses = entries.map(item => item.defense), rarities = entries.map(item => item.rarity);
  ok(namesEn.length === 75 && entries.every(item => item.nameZh && item.element && item.faction && item.skill) &&
    caps.reduce((sum,n) => sum+n, 0) === 50_000, 'catalog contains 75 fixed-rarity designs, complete metadata, and exactly 50,000 editions');
  const artDir = path.join(root,'assets','tcg','nft-ready');
  const artFiles = fs.readdirSync(artDir).filter(name=>/^GC-\d{3}\.jpg$/.test(name)).sort();
  ok(artFiles.length===75 && artFiles.every((name,index)=>name===`GC-${String(index+1).padStart(3,'0')}.jpg` &&
    fs.statSync(path.join(artDir,name)).size>20_000 && fs.readFileSync(path.join(artDir,name)).subarray(0,3).equals(Buffer.from([0xff,0xd8,0xff]))),
    'all 75 NFT metadata image targets exist as non-empty JPEG files');

  const usdt = await deploy('sandbox/Mocks.sol', 'SandboxUSDT');
  const vrf = await deploy('sandbox/Mocks.sol', 'SandboxVRF');
  const factory = await deploy('sandbox/Mocks.sol', 'SandboxFactory');
  const cards = await deploy('contracts/BAITCGCore.sol', 'BAITCGCards', [address[0], 'ipfs://bafybeiexample/']);
  await revert('catalog cannot be finalized until all rarity caps and metadata are loaded', () => cards.finalizeCatalog());
  for (let start = 0; start < 75; start += 15) {
    const end = Math.min(start + 15, 75);
    const batch = entries.slice(start, end).map((item, offset) => [item.nameZh, item.nameEn, item.faction, item.skill, item.element, item.rarity, item.attack, item.defense, caps[start + offset]]);
    await tx(cards.setCardCatalogBatch(start, batch));
  }
  await tx(cards.finalizeCatalog());
  ok(await cards.catalogFinalized() && await cards.catalogCursor() === 75n, '75-card catalog finalizes only after edition caps and metadata validate');
  const vault = await deploy('contracts/BAITCGCore.sol', 'BAITCGRewardsVault', [address[0], await cards.getAddress(), await usdt.getAddress()]);
  const token = await deploy('contracts/BAITCGCore.sol', 'BAITCGToken', [parseUnits('1000000000', 18), 300, 500, 150, 250, address[1], address[2], address[7], address[6], await factory.getAddress(), await usdt.getAddress(), await vault.getAddress()]);
  const market = await deploy('contracts/BAITCGCore.sol', 'BAITCGMarketplace', [await cards.getAddress(), await usdt.getAddress(), await vault.getAddress(), 500]);
  const price = parseUnits('1.88', 18);
  const packNFT = await deploy('contracts/BAITCGCore.sol', 'BAITCGPackNFT', [address[0], 'ipfs://bafybeiexample/']);
  const packSale = await deploy('contracts/BAITCGCore.sol', 'BAITCGPackSale', [await vrf.getAddress(), `0x${'11'.repeat(32)}`, 1, 3, 1_500_000, true, await usdt.getAddress(), await cards.getAddress(), await packNFT.getAddress(), await token.getAddress(), address[7], address[6], [price, parseUnits('8.88',18), parseUnits('28.88',18), parseUnits('188.88',18)]]);
  const sharedTreasurySale = await deploy('contracts/BAITCGCore.sol', 'BAITCGPackSale', [await vrf.getAddress(), `0x${'22'.repeat(32)}`, 2, 3, 1_500_000, true, await usdt.getAddress(), await cards.getAddress(), await packNFT.getAddress(), await token.getAddress(), address[7], address[7], [price, parseUnits('8.88',18), parseUnits('28.88',18), parseUnits('188.88',18)]]);
  ok((await sharedTreasurySale.liquidityWallet()).toLowerCase() === (await sharedTreasurySale.operationsWallet()).toLowerCase(), 'test deployment accepts a shared liquidity and operations treasury');
  process.stdout.write(`Contracts USDT=${await usdt.getAddress()} BAI=${await token.getAddress()} market=${await market.getAddress()} packNFT=${await packNFT.getAddress()} packs=${await packSale.getAddress()}\n`);
  await tx(vault.setSources(await token.getAddress(), await market.getAddress()));
  await tx(packNFT.setMinter(await packSale.getAddress()));
  await tx(cards.setMinter(await packSale.getAddress()));
  ok(!(await packSale.saleEnabled()), 'pack sales start closed after deployment until an authorized launch');
  await revert('sales cannot open before pack rewards are funded', () => packSale.setSaleEnabled(true));
  await revert('buyers cannot open the sale', () => packSale.connect(buyer).setSaleEnabled(true));
  await revert('buyers cannot purchase while the sale is closed', () => packSale.connect(buyer).buyPacks(0,1,ZeroAddress));
  await tx(token.connect(direct).fundPackRewards(await packSale.getAddress()));
  await tx(token.connect(liquidity).transfer(address[8],parseUnits('1000',18)));
  await tx(factory.setPair(address[8]));
  const tierPackCaps = [5_000,3_000,1_500,500];
  const tierRarityCaps = [[23_500,1_250,213,35,2],[12_900,1_650,375,68,7],[5_625,1_350,412,98,15],[1_500,625,275,87,13]];
  ok((await Promise.all(tierPackCaps.map((_,index)=>packSale.packsRemaining(index)))).every((value,index)=>value===BigInt(tierPackCaps[index])),
    'tier inventory starts at 5,000 / 3,000 / 1,500 / 500 packs');
  for (let tier=0;tier<4;tier++) for(let rarity=0;rarity<5;rarity++) {
    ok(await packSale.remainingRarity(tier,rarity)===BigInt(tierRarityCaps[tier][rarity]),`tier ${tier+1} rarity ${rarity} begins at its fixed quota`);
  }
  ok((await Promise.all([0,1,2,3].map(index=>packSale.packPrice(index)))).every((value,index)=>value===[price,parseUnits('8.88',18),parseUnits('28.88',18),parseUnits('188.88',18)][index]),
    'four pack price points match deployment input');
  ok(await packSale.packRewardsFunded() && await token.balanceOf(await packSale.getAddress())===parseUnits('92500',18),
    'sale reward inventory is funded exactly once with the 92,500 BAI reserve');
  await tx(packSale.setSaleEnabled(true));
  ok(await packSale.saleEnabled(), 'the deployment controller can open the funded pack sale');
  ok((await Promise.all([0,1,2,3].map(index=>packSale.packReward(index)))).every((value,index)=>value===[1n,5n,15n,100n][index]*10n**18n),
    'the four tiers have fixed 1 / 5 / 15 / 100 BAI rewards per pack');
  ok(await token.balanceOf(address[1]) === parseUnits('100000000',18) && (await token.balanceOf(address[7]))+(await token.balanceOf(address[8])) === parseUnits('399907500',18) && await token.nftHolderAllocation() === parseUnits('500000000',18) && await token.balanceOf(await vault.getAddress()) === parseUnits('500000000',18), '1 billion supply allocates 40% to liquidity and pack rewards, 10% to private sale and marketing, and the full 50% to NFT holders');
  ok(await vault.cardRewardPerNFT() === parseUnits('10000',18) && await vault.remainingCardRewardPool() === parseUnits('500000000',18), 'the full 500 million BAI NFT-holder allocation divides evenly into 10,000 BAI across 50,000 card NFTs');
  await tx(usdt.mint(address[2], price));
  await tx(usdt.mint(address[1], price));
  await tx(usdt.connect(direct).approve(await packSale.getAddress(), price));
  await tx(packSale.connect(direct).buyPacks(0, 1, address[3]));
  const callback1 = await tx(vrf.fulfill(1, 123456789));
  ok(await packSale.requestFulfilled(1), 'VRF fulfillment fixes the five card codes before anyone reveals the pack');
  ok(await packSale.callbackGasLimit()===1_500_000n && callback1.gasUsed < 1_500_000n, `one-pack VRF callback fits the configured 1.5m gas limit (${callback1.gasUsed} transaction gas)`);
  await tx(usdt.connect(buyer).approve(await packSale.getAddress(), price));
  await tx(packSale.connect(buyer).buyPacks(0, 1, address[2]));
  const secondPackId=await packSale.requestPackTokenId(2);
  ok(await packNFT.ownerOf(secondPackId)===address[1] && !(await packNFT.transferable(secondPackId)),
    'a sealed pack NFT is minted on purchase and remains locked while VRF is pending');
  const pendingPackMeta=JSON.parse(Buffer.from((await packNFT.tokenURI(secondPackId)).split(',')[1],'base64').toString('utf8'));
  ok(pendingPackMeta.image.endsWith('PACK-SEALED.svg') && pendingPackMeta.attributes.some(item=>item.trait_type==='Status'&&item.value==='VRF pending'),
    'sealed-pack NFT metadata points to original pack artwork and reports the pending state');
  await revert('pending Pack NFT cannot transfer before VRF verification', () => packNFT.connect(buyer).transferFrom(address[1],address[4],secondPackId));
  const callback2 = await tx(vrf.fulfill(2, 987654321));
  ok(callback2.gasUsed < 1_500_000n, `second one-pack callback fits the configured 1.5m limit (${callback2.gasUsed} transaction gas)`);
  ok(await packNFT.transferable(secondPackId), 'VRF fulfillment unlocks the sealed pack for transfer');
  const readyPackMeta=JSON.parse(Buffer.from((await packNFT.tokenURI(secondPackId)).split(',')[1],'base64').toString('utf8'));
  ok(readyPackMeta.attributes.some(item=>item.trait_type==='Status'&&item.value==='VRF verified - unopened'),
    'sealed-pack NFT metadata reflects verified randomness after fulfillment');
  await revert('one transaction cannot batch multiple VRF packs beyond callback limits', () => packSale.connect(buyer).buyPacks(0, 2, ZeroAddress));
  const liquidityBefore = await usdt.balanceOf(address[7]);
  const secondBefore = await usdt.balanceOf(address[3]);
  await tx(packNFT.connect(buyer).transferFrom(address[1],address[4],secondPackId));
  await tx(packSale.connect(direct).openPack(1, 0));
  await tx(packSale.connect(thirdParty).openPack(2, 0));
  ok(await cards.nextTokenId() === 11n, 'two packs reveal exactly ten NFT cards');
  ok(await token.balanceOf(address[2])===parseUnits('1',18) && await token.balanceOf(address[4])===parseUnits('1',18),
    'pack opening pays tier BAI rewards to the current NFT holder after an unopened pack transfer');
  ok((await usdt.balanceOf(address[7])) - liquidityBefore === price, 'exactly 50% of each pack payment reaches the liquidity wallet');
  ok((await usdt.balanceOf(address[3])) - secondBefore === price * 13n / 100n, 'inviter receives 10% direct plus 3% second-level referral across the two test purchases');
  ok(await cards.ownerOf(1) === address[2] && await cards.ownerOf(6) === address[4], 'opening mints all five card NFTs to the current sealed-pack owner');
  for (let id = 1n; id <= 10n; id++) {
    const code = Number(await cards.codeOfToken(id));
    ok(Number(await cards.rarityOfCode(code)) === entries[code - 1].rarity, `NFT ${id} retains its catalog-fixed rarity`);
  }
  const metadata = JSON.parse(Buffer.from((await cards.tokenURI(1)).split(',')[1], 'base64').toString('utf8'));
  ok(metadata.image.endsWith(`GC-${String(await cards.codeOfToken(1)).padStart(3,'0')}.jpg`) &&
    metadata.attributes.some(item => item.trait_type === 'Rarity') && metadata.attributes.some(item => item.trait_type === 'ATK') &&
    metadata.attributes.some(item => item.trait_type === 'Skill') && metadata.attributes.some(item => item.trait_type === 'Faction'),
    'NFT URI carries its IPFS image, rarity, localized card data, combat stats, and skill metadata');
  await revert('the same pack cannot be opened twice', () => packSale.connect(thirdParty).openPack(1, 0));
  ok(await packSale.totalPacksSold() === 2n && await packSale.packsRemaining(0) === 4_998n, 'season inventory tracks sold packs without exceeding the fixed 10,000 total');

  const marketAddress = await market.getAddress();
  await tx(cards.connect(direct).approve(marketAddress, 1));
  await tx(market.connect(direct).list(1, parseUnits('10',18)));
  await revert('unsolicited safe NFT transfers cannot get stuck in marketplace escrow', () => cards.connect(direct).safeTransferFrom(address[2], marketAddress, 2));
  await tx(usdt.mint(address[5], parseUnits('10',18)));
  await tx(usdt.connect(buyer2).approve(await market.getAddress(), parseUnits('10',18)));
  const marketVaultBefore = await vault.unallocated(await usdt.getAddress());
  await tx(market.connect(buyer2).buy(1));
  ok(await cards.ownerOf(1) === address[5], 'market purchase transfers the escrowed NFT to the buyer');
  ok((await vault.unallocated(await usdt.getAddress())) - marketVaultBefore === parseUnits('0.5',18), '5% market fee is routed to the SSS-card reward vault');
  await tx(cards.connect(thirdParty).transferFrom(address[4],address[5],6));
  const claimBefore=await token.balanceOf(address[5]);
  await tx(vault.connect(buyer2).claimCardAllocation(6));
  ok(await token.balanceOf(address[5])-claimBefore===parseUnits('10000',18) && await vault.cardRewardClaimedForToken(6), 'the current NFT owner claims its full 10,000 BAI allocation once after receiving the NFT');
  await revert('an address that does not own the NFT cannot claim its allocation',()=>vault.connect(direct).claimCardAllocation(2));
  await revert('the same NFT allocation cannot be claimed twice',()=>vault.connect(buyer2).claimCardAllocation(6));

  const pair = address[8];
  const pairBefore = await token.balanceOf(pair);
  await tx(token.connect(buyer).transfer(pair, parseUnits('1000',18)));
  ok((await token.balanceOf(pair)) - pairBefore === parseUnits('950',18), 'BAI sells charge 5% and send half of that fee to card rewards');
  ok(await vault.unallocated(await token.getAddress()) === parseUnits('25',18), 'sell-tax rewards are accrued separately at the configured 2.5% of trade volume');
  const buyerBefore = await token.balanceOf(address[5]);
  await tx(token.connect(other).transfer(address[5],parseUnits('1000',18)));
  ok(pairBefore - (await token.balanceOf(pair)) === parseUnits('50',18) && (await token.balanceOf(address[5])) - buyerBefore === parseUnits('970',18), 'BAI buys charge 3%');
  ok(await vault.unallocated(await token.getAddress()) === parseUnits('40',18), 'buy-tax rewards accrue at the configured 1.5% of trade volume');
  const directBefore = await token.balanceOf(address[2]);
  await tx(token.connect(buyer).transfer(address[2], parseUnits('1',18)));
  ok((await token.balanceOf(address[2])) - directBefore === parseUnits('1',18), 'ordinary wallet-to-wallet BAI transfers are not taxed');

  const genesisPrice = parseUnits('188.88',18);
  await tx(usdt.mint(address[5], genesisPrice));
  await tx(usdt.connect(buyer2).approve(await packSale.getAddress(), genesisPrice));
  await tx(packSale.connect(buyer2).buyPacks(3, 1, ZeroAddress));
  const urSeed = findSeedWithRareHits(3, 1);
  const rareCallback = await tx(vrf.fulfill(3, urSeed));
  ok(rareCallback.gasUsed < 1_500_000n, `rare-card VRF callback fits the configured 1.5m limit (${rareCallback.gasUsed} transaction gas)`);
  await tx(packSale.connect(buyer2).openPack(3, 0));

  const premiumCardIds=[];
  for(let id=11n;id<=15n;id++) if(Number(await cards.rarityOfCode(await cards.codeOfToken(id)))===4) premiumCardIds.push(id);
  ok(premiumCardIds.length>0,'genesis pack contains at least one SSS card for reward testing');
  await provider.send('evm_increaseTime',[24*60*60+60]);
  await provider.send('evm_mine',[]);
  const rewardBlock=await provider.getBlock('latest');
  const rewardDay=BigInt(Math.floor((rewardBlock.timestamp+8*60*60)/86400));
  const rewardSnapshot=rewardDay*86400n-8n*60n*60n;
  const secondTaxBefore=await vault.rewardPool(await token.getAddress(),rewardDay);
  await tx(token.connect(buyer).transfer(pair,parseUnits('1000',18)));
  const urSeller=buyer2;
  const listedPremiumCard=premiumCardIds[0];
  await tx(cards.connect(urSeller).approve(await market.getAddress(),listedPremiumCard));
  await tx(market.connect(urSeller).list(listedPremiumCard,parseUnits('10',18)));
  await tx(usdt.mint(address[8],parseUnits('10',18)));
  await tx(usdt.connect(other).approve(await market.getAddress(),parseUnits('10',18)));
  try { await market.connect(other).buy.staticCall(listedPremiumCard); }
  catch (error) { process.stderr.write(`Marketplace buy preflight failed: ${error.shortMessage ?? error.message}\n${error.data ?? ''}\n`); throw error; }
  await tx(market.connect(other).buy(listedPremiumCard, { gasLimit: 1_000_000 }));
  ok(await vault.rewardPool(await token.getAddress(),rewardDay)-secondTaxBefore===parseUnits('65',18),
    'BAI tax plus previously unallocated BAI becomes the eligible-holder daily reward pool');
  ok(await vault.rewardPool(await usdt.getAddress(),rewardDay)===parseUnits('1',18),
    'current SSS marketplace fees include previously unallocated fees in the daily pool');
  await provider.send('evm_increaseTime',[24*60*60+60]);
  await provider.send('evm_mine',[]);
  async function claimForEligibleHolders(rewardToken,minRarity,expected,label) {
    let paid=0n;
    for(let index=0;index<signers.length;index++) {
      const weight=await cards.getPastEligibleWeight(address[index],rewardSnapshot,minRarity);
      if(weight===0n) continue;
      const before=await (rewardToken===await token.getAddress()?token:usdt).balanceOf(address[index]);
      await tx(vault.connect(signers[index]).claim(rewardDay,rewardToken));
      const after=await (rewardToken===await token.getAddress()?token:usdt).balanceOf(address[index]);
      paid+=after-before;
    }
    ok(paid===expected,label);
  }
  await claimForEligibleHolders(await token.getAddress(),1,parseUnits('65',18),'all eligible SR+ holders can claim the full BAI reward pool by the next Beijing day');
  await claimForEligibleHolders(await usdt.getAddress(),4,parseUnits('1',18),'the historical SSS holder receives the complete USDT market-fee pool after a card sale');

  const buyer2BeforeRefund = await usdt.balanceOf(address[5]);
  await tx(usdt.mint(address[5], price));
  await tx(usdt.connect(buyer2).approve(await packSale.getAddress(), price));
  await tx(packSale.connect(buyer2).buyPacks(0, 1, address[8]));
  const refundedPackId=await packSale.requestPackTokenId(4);
  await revert('VRF timeout cannot be refunded before seven days', () => packSale.connect(buyer2).refundExpired(4));
  await provider.send('evm_increaseTime', [7 * 24 * 60 * 60 + 1]);
  await provider.send('evm_mine', []);
  await tx(packSale.connect(buyer2).refundExpired(4));
  const refundedTokenBurned=await packNFT.ownerOf(refundedPackId).then(()=>false,()=>true);
  ok(refundedTokenBurned,'a refunded pending Pack NFT is burned and can no longer be owned or transferred');
  ok((await usdt.balanceOf(address[5])) === buyer2BeforeRefund + price, 'expired VRF request refunds the full USDT payment');
  ok(await packSale.packsRemaining(0) === 4_998n && await packSale.packsRemaining(3) === 499n && await packSale.totalPacksSold() === 3n, 'VRF timeout restores pack capacity and sold-count accounting');
  ok(await packSale.inviterOf(address[5]) === ZeroAddress, 'referral binding from a fully refunded first purchase is cleared');

  process.stdout.write(`${checks.join('\n')}\n\n${passed} TCG sandbox checks passed.\n`);
} finally {
  await closeProvider();
}
