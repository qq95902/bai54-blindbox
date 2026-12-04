import fs from 'node:fs';
import path from 'node:path';
import solc from 'solc';
import { BrowserProvider, ContractFactory, parseUnits, formatUnits, ZeroAddress } from 'ethers';

const root = path.resolve(import.meta.dirname, '..');
const sources = {};
for (const file of ['contracts/BAITCGCore.sol', 'sandbox/Mocks.sol']) {
  sources[file] = { content: fs.readFileSync(path.join(root, file), 'utf8') };
}
const input = {
  language: 'Solidity', sources,
  settings: { optimizer: { enabled: true, runs: 1 }, viaIR: true, evmVersion: 'shanghai', outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object'] } } }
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
  const localChain = ganache.provider({ logging: { quiet: true }, chain: { chainId: 31337, hardfork: 'shanghai', allowUnlimitedContractSize: false }, miner: { blockGasLimit: 30_000_000 }, wallet: { totalAccounts: 10, defaultBalance: 100_000 } });
  provider = new BrowserProvider(localChain);
  closeProvider = async () => { provider.destroy(); await localChain.disconnect(); };
} catch (error) {
  if (error?.code !== 'ERR_MODULE_NOT_FOUND') throw error;
  const configPath = path.join(root, 'hardhat.config.cjs');
  if (fs.existsSync(configPath)) throw new Error('Refusing to overwrite an existing Hardhat config.');
  fs.writeFileSync(configPath, "module.exports = { solidity: '0.8.26', networks: { hardhat: { chainId: 31337, hardfork: 'shanghai', blockGasLimit: 30000000 } } };\n");
  try {
    const hre = (await import('hardhat')).default;
    provider = new BrowserProvider(hre.network.provider);
    closeProvider = async () => fs.rmSync(configPath, { force: true });
  } catch (fallbackError) {
    fs.rmSync(configPath, { force: true });
    throw fallbackError;
  }
}

const signers = await Promise.all(Array.from({ length: 8 }, (_, i) => provider.getSigner(i)));
const [admin, firstLevel, secondLevel, liquidity, operations] = signers;
const [adminAddress, firstAddress, secondAddress, liquidityAddress, operationsAddress] = await Promise.all(signers.slice(0, 5).map(s => s.getAddress()));
const now = Date.now();
let txCount = 0;
let gasUsedTotal = 0n;
const prices = ['1.88', '8.88', '28.88', '188.88'].map(value => parseUnits(value, 18));
const tierCaps = [5_000, 3_000, 1_500, 500];
const tierRarityCaps = [[23_500,1_250,213,35,2],[12_900,1_650,375,68,7],[5_625,1_350,412,98,15],[1_500,625,275,87,13]];
const batch = async call => { const response = await call; const receipt = await response.wait(0); txCount++; gasUsedTotal += receipt.gasUsed; return receipt; };
function artifact(source, name) {
  const result = compiled.contracts[source]?.[name];
  if (!result?.evm?.bytecode?.object) throw new Error(`Missing artifact: ${name}`);
  return result;
}
async function deploy(source, name, args = []) {
  const item = artifact(source, name);
  const instance = await new ContractFactory(item.abi, `0x${item.evm.bytecode.object}`, admin).deploy(...args, { gasLimit: 25_000_000 });
  await instance.waitForDeployment();
  return instance;
}
function progress(stage, done, total) {
  process.stdout.write(`[${new Date().toLocaleTimeString('zh-CN')}] ${stage}: ${done.toLocaleString()} / ${total.toLocaleString()}\n`);
}
const eq = (actual, expected, label) => { if (actual !== expected) throw new Error(`${label}: expected ${expected}, got ${actual}`); };

try {
  progress('编译和本地链启动完成', 1, 1);
  const catalogSource = fs.readFileSync(path.join(root, 'tcg-v2/tcg.js'), 'utf8');
  const cardPattern = /\{\s*code:\x27GC-(\d+)\x27[^}]*?\bname:\x27([^\x27]+)\x27[^}]*?\ben:\x27([^\x27]+)\x27[^}]*?\brarity:\x27(R|SR|S|SS|SSS)\x27[^}]*?\}/g;
  const entries = [...catalogSource.matchAll(cardPattern)].map(m => {
    const field = key => m[0].match(new RegExp(`\\b${key}:\\s*'([^']*)'`))?.[1];
    const number = key => Number(m[0].match(new RegExp(`\\b${key}:\\s*(\\d+)`))?.[1]);
    return { code:Number(m[1]), zh:field('name'), en:field('en'), rarity:({R:0,SR:1,S:2,SS:3,SSS:4})[m[4]], faction:field('faction'), skill:field('skill'), element:field('element'), atk:number('atk'), def:number('def') };
  }).sort((a,b) => a.code-b.code);
  if (entries.length !== 75 || entries.some((card,i) => card.code !== i+1)) throw new Error(`Catalog should have 75 cards, found ${entries.length}`);
  const raritySupply = [43_525,4_875,1_275,288,37], designCounts = [23,20,15,11,6], seen = [0,0,0,0,0];
  const caps = entries.map(card => {
    const rarity = card.rarity;
    return Math.floor(raritySupply[rarity] / designCounts[rarity]) + (seen[rarity]++ < raritySupply[rarity] % designCounts[rarity] ? 1 : 0);
  });

  const usdt = await deploy('sandbox/Mocks.sol', 'SandboxUSDT');
  const vrf = await deploy('sandbox/Mocks.sol', 'SandboxVRF');
  const factory = await deploy('sandbox/Mocks.sol', 'SandboxFactory');
  const cards = await deploy('contracts/BAITCGCore.sol', 'BAITCGCards', [adminAddress, 'ipfs://bafybeiexample/']);
  for (let start = 0; start < 75; start += 15) {
    const records = entries.slice(start, start+15).map((card,index) => [card.zh,card.en,card.faction,card.skill,card.element,card.rarity,card.atk,card.def,caps[start+index]]);
    await batch(cards.setCardCatalogBatch(start, records));
  }
  await batch(cards.finalizeCatalog());
  const vault = await deploy('contracts/BAITCGCore.sol', 'BAITCGRewardsVault', [adminAddress, await cards.getAddress(), await usdt.getAddress()]);
  const token = await deploy('contracts/BAITCGCore.sol', 'BAITCGToken', [parseUnits('100000000',18),300,500,150,250,firstAddress,secondAddress,liquidityAddress,operationsAddress,await factory.getAddress(),await usdt.getAddress(),await vault.getAddress()]);
  const market = await deploy('contracts/BAITCGCore.sol', 'BAITCGMarketplace', [await cards.getAddress(),await usdt.getAddress(),await vault.getAddress(),500]);
  const packNFT = await deploy('contracts/BAITCGCore.sol', 'BAITCGPackNFT', [adminAddress,'ipfs://bafybeiexample/']);
  const sale = await deploy('contracts/BAITCGCore.sol', 'BAITCGPackSale', [await vrf.getAddress(),`0x${'11'.repeat(32)}`,1,3,1_500_000,true,await usdt.getAddress(),await cards.getAddress(),await packNFT.getAddress(),await token.getAddress(),liquidityAddress,operationsAddress,prices]);
  const batchBuyer = await deploy('sandbox/Mocks.sol', 'SandboxBatchBuyer', [await usdt.getAddress()]);
  await batch(packNFT.setMinter(await sale.getAddress()));
  await batch(cards.setMinter(await sale.getAddress()));
  await batch(vault.setSources(await token.getAddress(),await market.getAddress()));
  await batch(token.connect(secondLevel).fundPackRewards(await sale.getAddress()));
  await batch(sale.setSaleEnabled(true));
  eq(await token.totalSupply(),parseUnits('100000000',18),'fixed BAI supply');
  eq(await token.balanceOf(firstAddress),parseUnits('10000000',18),'10% private and marketing allocation');
  eq(await token.balanceOf(liquidityAddress),parseUnits('39907500',18),'40% liquidity and pack rewards allocation, less the separate pack reserve');
  eq(await token.balanceOf(await sale.getAddress()),parseUnits('92500',18),'pack reward reserve held outside the NFT allocation and funded to the sale');
  eq(await token.nftHolderAllocation(),parseUnits('50000000',18),'50% NFT-holder allocation');
  eq(await token.balanceOf(await vault.getAddress()),parseUnits('50000000',18),'full NFT holder allocation remains in the rewards vault');
  eq(await vault.cardRewardPerNFT(),parseUnits('1000',18),'equal per-NFT claim amount');
  await batchBuyer.approveSale(await sale.getAddress());
  await batch(factory.setPair(adminAddress));
  progress('部署并配置本地假 USDT / 假 VRF / NFT / 卡包合约', 1, 1);

  // First-level wallet is seeded as a buyer and inviter so later referral payouts reach both levels.
  await batch(usdt.mint(firstAddress, prices[0]));
  await batch(usdt.connect(firstLevel).approve(await sale.getAddress(), prices[0]));
  await batch(sale.connect(firstLevel).buyPacks(0,1,secondAddress));
  await batch(vrf.fulfill(1, 0x10001n));
  const observedByRarity = [0,0,0,0,0];
  const firstOpen = await batch(sale.connect(firstLevel).openPack(1,0,{gasLimit:5_000_000}));
  for (const log of firstOpen.logs) {
    try {
      const parsed = cards.interface.parseLog(log);
      if (parsed?.name === 'CardMinted') observedByRarity[Number(parsed.args.rarity)]++;
    } catch {}
  }
  progress('首笔购买建立二级邀请关系', 1, 1);

  // The sandbox runner batches several independent one-pack purchases and immediately fulfills
  // each mocked VRF request and opens each pack in the same local transaction to accelerate stress testing.
  const remainingTierCounts = [4_999,3_000,1_500,500];
  const remainingGross = remainingTierCounts.reduce((sum,count,tier) => sum + prices[tier]*BigInt(count), 0n);
  await batch(usdt.mint(await batchBuyer.getAddress(), remainingGross));
  const saleAddress = await sale.getAddress();
  for (let tier=0;tier<4;tier++) {
    for (let bought=0;bought<remainingTierCounts[tier];) {
      const quantity = Math.min(8,remainingTierCounts[tier]-bought);
      const receipt = await batch(batchBuyer.buyRevealMany(saleAddress,await vrf.getAddress(),tier,quantity,firstAddress,BigInt(tier*1_000_000+bought+1),{gasLimit:28_000_000}));
      for (const log of receipt.logs) {
        try {
          const parsed = cards.interface.parseLog(log);
          if (parsed?.name === 'CardMinted') observedByRarity[Number(parsed.args.rarity)]++;
        } catch {}
      }
      bought += quantity;
      if (bought % 800 === 0 || bought === remainingTierCounts[tier]) progress(`档位 ${tier+1} 购买进度`, bought, remainingTierCounts[tier]);
    }
    progress(`档位 ${tier+1} 购买完成`, tierCaps[tier], tierCaps[tier]);
  }
  eq(await sale.totalPacksSold(),10_000n,'total packs sold');
  for (let tier=0;tier<4;tier++) eq(await sale.packsRemaining(tier),0n,`tier ${tier+1} sold out`);

  // Full inventory, fixed rarity quotas, metadata token count, and every design edition cap.
  eq(await cards.nextTokenId(),50_001n,'total NFT supply');
  if (observedByRarity.reduce((sum,count)=>sum+count,0)!==50_000) throw new Error(`Expected 50,000 CardMinted events; got ${observedByRarity.reduce((sum,count)=>sum+count,0)}`);
  for (let rarity=0;rarity<5;rarity++) eq(BigInt(observedByRarity[rarity]),BigInt(raritySupply[rarity]),`NFT rarity ${rarity} supply`);
  for (let tier=0;tier<4;tier++) for (let rarity=0;rarity<5;rarity++) eq(await sale.remainingRarity(tier,rarity),0n,`tier ${tier+1} rarity ${rarity} quota drained`);
  for (let code=1;code<=75;code++) {
    eq(await cards.mintedOfCode(code),BigInt(caps[code-1]),`edition cap exhausted for GC-${String(code).padStart(3,'0')}`);
    eq(await sale.cardSupplyRemaining(code-1),0n,`sale supply exhausted for GC-${String(code).padStart(3,'0')}`);
  }

  const gross = prices.reduce((sum,price,tier) => sum + price*BigInt(tierCaps[tier]),0n);
  eq(gross,parseUnits('173800',18),'total gross revenue');
  const expectedLiquidity = gross/2n;
  const expectedDirect = remainingGross/10n;
  const expectedSecond = prices[0]/10n + remainingGross*3n/100n;
  const expectedOperations = gross-expectedLiquidity-expectedDirect-expectedSecond;
  eq(await usdt.balanceOf(liquidityAddress),expectedLiquidity,'liquidity-wallet proceeds');
  eq(await usdt.balanceOf(firstAddress),expectedDirect,'first-level referral proceeds');
  eq(await usdt.balanceOf(secondAddress),expectedSecond,'second-level referral proceeds');
  eq(await usdt.balanceOf(operationsAddress),expectedOperations,'operations-wallet proceeds');
  eq(await usdt.balanceOf(saleAddress),0n,'no USDT left stranded in sale contract');
  eq(await token.balanceOf(saleAddress),0n,'all reserved pack-tier BAI rewards are paid');
  eq(await packNFT.nextPackId(),10_001n,'10,000 sealed-pack NFTs were minted during the sellout');
  eq(await sale.inviterOf(firstAddress),secondAddress,'first-level buyer binds the second-level inviter');
  eq(await sale.inviterOf(await batchBuyer.getAddress()),firstAddress,'batch buyer direct inviter');

  const metrics = {
    totalPacks: 10_000,
    packsByTier: tierCaps,
    cardsPerPack: 5,
    nftMinted: 50_000,
    sealedPacksMinted: 10_000,
    baiPackRewardsFunded: formatUnits(await token.PACK_REWARD_RESERVE(),18),
    baiPackRewardsPaid: formatUnits(await token.PACK_REWARD_RESERVE(),18),
    baiInitialAllocation:{total:formatUnits(await token.totalSupply(),18),liquidity:formatUnits(await token.totalSupply()*4n/10n-await token.PACK_REWARD_RESERVE(),18),liquidityAndPackRewards:formatUnits(await token.totalSupply()*4n/10n,18),privateSaleAndMarketing:formatUnits(await token.totalSupply()/10n,18),nftHolders:formatUnits(await token.nftHolderAllocation(),18),packRewards:formatUnits(await token.PACK_REWARD_RESERVE(),18),perCardNFT:formatUnits(await vault.cardRewardPerNFT(),18),remainingCardClaims:formatUnits(await vault.remainingCardRewardPool(),18)},
    raritySupply: Object.fromEntries(['R','SR','S','SS','SSS'].map((name,index)=>[name,observedByRarity[index]])),
    grossUsdt: formatUnits(gross,18),
    liquidityUsdt: formatUnits(expectedLiquidity,18),
    firstLevelReferralUsdt: formatUnits(expectedDirect,18),
    secondLevelReferralUsdt: formatUnits(expectedSecond,18),
    operationsUsdt: formatUnits(expectedOperations,18),
    totalTransactions: txCount,
    totalGasUsed: gasUsedTotal.toString(),
    elapsedSeconds: ((Date.now()-now)/1000).toFixed(1),
    chain: 'local sandbox (chainId 31337, mock USDT + mock VRF)'
  };
  fs.writeFileSync(path.join(root,'sandbox','sellout-result.json'),JSON.stringify(metrics,null,2)+'\n');
  progress('全部链上状态核验通过',1,1);
  process.stdout.write(`${JSON.stringify(metrics,null,2)}\n`);
} finally {
  await closeProvider();
}
