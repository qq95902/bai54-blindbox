Warning: truncated output (original token count: 47597)
Total output lines: 1890

(() => {
  'use strict';

  const STORAGE_KEY = 'bai-tcg-v2-cyber-demo-v7';
  const CARD_SET_VERSION = 3;
  const LANG_KEY = 'bai54-language';
  let language = 'zh';
  try { language = localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'zh'; } catch {}
  const RARITIES = [
    { id: 'R', grade: 'R', label: 'Common', labelZh:'普通', color: '#b8c5d5' },
    { id: 'SR', grade: 'SR', label: 'Rare', labelZh:'稀有', color: '#52dfc0' },
    { id: 'S', grade: 'S', label: 'Super Rare', labelZh:'超稀有', color: '#57c9ff' },
    { id: 'SS', grade: 'SS', label: 'Epic', labelZh:'史诗', color: '#bd8cff' },
    { id: 'SSS', grade: 'SSS', label: 'Legendary', labelZh:'传说', color: '#ffb84d' }
  ];
  const BATCH_ID = 'S01';
  // Season 01 test pack prices; the deployed contract remains the source of truth.
  const PACK_PRICE_USDT = Object.freeze({ starter:1.88, bronze:8.88, gold:28.88, genesis:188.88 });
  const CARDS = [
    { code:'GC-001',sprite:0,sheet:1, name:'采矿学徒', en:'ORE APPRENTICE', rarity:'R', element:'土', glyph:'⌖', atk:18, def:22, skill:'矿脉感知：探索时更容易找到基础晶矿。', faction:'边境工坊' },
    { code:'GC-002',sprite:1,sheet:1, name:'信标信使', en:'BEACON RUNNER', rarity:'R', element:'风', glyph:'➤', atk:24, def:15, skill:'快速传讯：为队伍提供先手优势。', faction:'远航公会' },
    { code:'GC-003',sprite:2,sheet:1, name:'微光护卫', en:'GLOW GUARD', rarity:'R', element:'光', glyph:'✦', atk:15, def:28, skill:'微光屏障：抵挡一次轻型冲击。', faction:'星环守望' },
    { code:'GC-004',sprite:3,sheet:1, name:'苔原修补师', en:'TUNDRA MENDER', rarity:'R', element:'水', glyph:'✚', atk:13, def:27, skill:'苔原修复：缓慢恢复队伍耐久。', faction:'边境工坊' },
    { code:'GC-005',sprite:0,sheet:2, name:'折跃拾荒者', en:'RIFT SCAVENGER', rarity:'R', element:'暗', glyph:'⌁', atk:25, def:17, skill:'折跃拾取：从废墟中带回额外素材。', faction:'远航公会' },
    { code:'GC-006',sprite:1,sheet:2, name:'熔炉点火员', en:'FURNACE KEEPER', rarity:'R', element:'火', glyph:'♨', atk:27, def:15, skill:'炉火不熄：火元素队友获得小幅增益。', faction:'星环守望' },
    { code:'GC-007',sprite:2,sheet:2, name:'回声测绘员', en:'ECHO CARTOGRAPHER', rarity:'SR', element:'风', glyph:'⌘', atk:32, def:25, skill:'回声定位：揭示下一段航路的危险。', faction:'远航公会' },
    { code:'GC-008',sprite:3,sheet:2, name:'晶格巡游者', en:'LATTICE RANGER', rarity:'SR', element:'光', glyph:'◇', atk:38, def:21, skill:'晶格标记：对被标记目标造成额外伤害。', faction:'星环守望' },
    { code:'GC-009',sprite:0,sheet:3, name:'潮汐驯兽师', en:'TIDE TAMER', rarity:'SR', element:'水', glyph:'≋', atk:29, def:35, skill:'潮汐协奏：水元素卡牌获得守护。', faction:'深蓝议会' },
    { code:'GC-010',sprite:1,sheet:3, name:'砂海工程师', en:'DUNE ENGINEER', rarity:'SR', element:'土', glyph:'⛭', atk:34, def:32, skill:'沙海工事：部署后提高队伍防御。', faction:'边境工坊' },
    { code:'GC-011',sprite:2,sheet:3, name:'影域斥候', en:'SHADE SCOUT', rarity:'SR', element:'暗', glyph:'◒', atk:41, def:19, skill:'暗影绕行：有机会规避一次攻击。', faction:'夜航旅团' },
    { code:'GC-012',sprite:3,sheet:3, name:'天穹导航官', en:'SKY NAVIGATOR', rarity:'S', element:'风', glyph:'✧', atk:52, def:39, skill:'天穹导航：风元素队友攻击提高。', faction:'远航公会' },
    { code:'GC-013',sprite:0,sheet:4, name:'深海共鸣者', en:'ABYSS RESONATOR', rarity:'S', element:'水', glyph:'◉', atk:45, def:53, skill:'深海共鸣：为队伍分摊一次重击。', faction:'深蓝议会' },
    { code:'GC-014',sprite:1,sheet:4, name:'赤曜守门人', en:'RUBY GATEKEEPER', rarity:'S', element:'火', glyph:'⛨', atk:57, def:46, skill:'赤曜反击：受到攻击后返还部分伤害。', faction:'星环守望' },
    { code:'GC-015',sprite:2,sheet:4, name:'星桥织造师', en:'STARBRIDGE WEAVER', rarity:'SS', element:'光', glyph:'✣', atk:72, def:61, skill:'星桥链接：相邻卡牌技能效果增强。', faction:'星环守望' },
    { code:'GC-016',sprite:3,sheet:4, name:'虚空档案官', en:'VOID ARCHIVIST', rarity:'SS', element:'暗', glyph:'⟁', atk:79, def:55, skill:'虚空档案：复制一项已触发的队伍增益。', faction:'夜航旅团' },
    { code:'GC-017',sprite:0,sheet:5, name:'熵潮领航者', en:'ENTROPY PILOT', rarity:'SS', element:'火', glyph:'⟡', atk:84, def:62, skill:'熵潮推进：队伍首次攻击造成连锁冲击。', faction:'深蓝议会' },
    { code:'GC-018',sprite:1,sheet:5, name:'星核铸造师', en:'NOVA FORGE', rarity:'SSS', element:'火', glyph:'✷', atk:96, def:88, skill:'创世星核：平衡全队能量并强化元素协同。', faction:'创世议会' },
    { code:'GC-019',sprite:2,sheet:5, name:'熔金铸誓者', en:'GILDED OATHSMITH', rarity:'R', element:'火', glyph:'₿', atk:24, def:20, skill:'余烬铸币：首次进攻后获得少量护盾。', faction:'比特熔炉' },
    { code:'GC-020',sprite:3,sheet:5, name:'紫晶观星师', en:'AMETHYST ORACLE', rarity:'R', element:'光', glyph:'◇', atk:16, def:29, skill:'晶簇预言：揭示一项未知战场效果。', faction:'以太高庭' },
    { code:'GC-021',sprite:0,sheet:6, name:'金链狮卫', en:'GOLDCHAIN LIONGUARD', rarity:'R', element:'土', glyph:'◆', atk:27, def:25, skill:'链环壁垒：相邻友军获得防护。', faction:'金链王庭' },
    { code:'GC-022',sprite:1,sheet:6, name:'双彗巡游者', en:'TWIN COMET RUNNER', rarity:'R', element:'风', glyph:'≋', atk:29, def:19, skill:'彗尾疾驰：有机会抢先行动。', faction:'霓虹航线' },
    { code:'GC-023',sprite:2,sheet:6, name:'银潮龙骑', en:'SILVER TIDE RIDER', rarity:'SR', element:'水', glyph:'✕', atk:39, def:35, skill:'潮汐回响：受到攻击时为队伍恢复耐久。', faction:'银潮联邦' },
    { code:'GC-024',sprite:3,sheet:6, name:'蓝穹织星者', en:'AZURE STARWEAVER', rarity:'SR', element:'光', glyph:'◉', atk:36, def:40, skill:'星图连结：强化光元素队友的防御。', faction:'蓝穹学会' },
    { code:'GC-025',sprite:0,sheet:7, name:'金尾星狐', en:'GOLDFLARE FOX', rarity:'SR', element:'火', glyph:'Ð', atk:43, def:29, skill:'幸运跃迁：闪避后反击一次。', faction:'彗星游乐团' },
    { code:'GC-026',sprite:1,sheet:7, name:'苍链裁决官', en:'COBALT LINKKEEPER', rarity:'S', element:'风', glyph:'∞', atk:58, def:46, skill:'链式裁决：连续命中时追加连锁伤害。', faction:'蓝链守序庭' },
    { code:'GC-027',sprite:2,sheet:7, name:'赤雪狼将', en:'CRIMSON SNOW WOLF', rarity:'SR', element:'冰', glyph:'▲', atk:47, def:37, skill:'冰原突袭：对受控目标造成额外冲击。', faction:'赤雪边军' },
    { code:'GC-028',sprite:3,sheet:7, name:'环轨舞姬', en:'ORBITAL DANCER', rarity:'S', element:'光', glyph:'●', atk:55, def:51, skill:'轨道共振：每回合为随机友军充能。', faction:'环轨剧团' },
    { code:'GC-029',sprite:0,sheet:8, name:'虹棱解码师', en:'PRISM DECIPHERER', rarity:'SS', element:'暗', glyph:'⌘', atk:78, def:68, skill:'棱镜重写：复制最近触发的队伍技能。', faction:'折光秘会' },
    { code:'GC-030',sprite:1,sheet:8, name:'翡翠锚卫', en:'EMERALD ANCHOR WARDEN', rarity:'SSS', element:'木', glyph:'⬡', atk:88, def:98, skill:'恒锚庇护：抵消一次重击并稳定全队。', faction:'绿洲议会' },
    { code:'GC-031',sprite:0,sheet:1,sheetSet:'classic',name:'比特创世者',en:'GENESIS ARCHON',rarity:'SSS',element:'火',glyph:'₿',atk:99,def:91,skill:'比特创世：为全队生成一次护盾并强化先手。',faction:'比特熔炉'},
    { code:'GC-032',sprite:1,sheet:1,sheetSet:'classic',name:'金链统御者',en:'GOLDEN SOVEREIGN',rarity:'SSS',element:'土',glyph:'◆',atk:92,def:99,skill:'金链守护：抵消一次重击并提升全队防御。',faction:'金链王庭'},
    { code:'GC-033',sprite:2,sheet:1,sheetSet:'classic',name:'以太构筑师',en:'ETHER ARCHITECT',rarity:'SS',element:'光',glyph:'◇',atk:84,def:76,skill:'以太构筑：强化全队技能并补充能量。',faction:'以太高庭'},
    { code:'GC-034',sprite:3,sheet:1,sheetSet:'classic',name:'神谕编织者',en:'ORACLE WEAVER',rarity:'SS',element:'风',glyph:'∞',atk:81,def:73,skill:'神谕链接：复制一项已触发的队伍技能。',faction:'神谕网络'},
    { code:'GC-035',sprite:0,sheet:2,sheetSet:'classic',name:'彗星疾行者',en:'COMET SPRINTER',rarity:'SS',element:'风',glyph:'≋',atk:88,def:70,skill:'彗星冲刺：连续攻击时追加一次连击。',faction:'霓虹航线'},
    { code:'GC-036',sprite:1,sheet:2,sheetSet:'classic',name:'账本守望者',en:'LEDGER SENTINEL',rarity:'SS',element:'水',glyph:'✕',atk:76,def:85,skill:'账本回响：将一次重击分摊给全队。',faction:'账本守望'},
    { code:'GC-037',sprite:2,sheet:2,sheetSet:'classic',name:'纪元守护者',en:'EPOCH WARDEN',rarity:'S',element:'光',glyph:'◉',atk:68,def:64,skill:'纪元庇护：为光元素队友增加护盾。',faction:'卡尔达诺议会'},
    { code:'GC-038',sprite:3,sheet:2,sheetSet:'classic',name:'减半骑士',en:'HALVING KNIGHT',rarity:'S',element:'火',glyph:'₿',atk:70,def:60,skill:'减半之力：首次攻击后提升队伍攻击。',faction:'比特熔炉'},
    { code:'GC-039',sprite:0,sheet:3,sheetSet:'classic',name:'燃料信使',en:'FUEL COURIER',rarity:'S',element:'光',glyph:'◇',atk:63,def:66,skill:'燃料传递：为下一位行动的队友充能。',faction:'以太高庭'},
    { code:'GC-040',sprite:1,sheet:3,sheetSet:'classic',name:'银光快递员',en:'SILVER COURIER',rarity:'S',element:'风',glyph:'Ł',atk:66,def:58,skill:'银光速递：有机会抢先行动并闪避。',faction:'银光车队'},
    { code:'GC-041',sprite:2,sheet:3,sheetSet:'classic',name:'验证者队长',en:'VALIDATOR CAPTAIN',rarity:'S',element:'土',glyph:'◆',atk:58,def:71,skill:'验证者阵列：提升全队防御并稳定阵形。',faction:'金链王庭'},
    { code:'GC-042',sprite:3,sheet:3,sheetSet:'classic',name:'月面信使',en:'MOON MESSENGER',rarity:'S',element:'光',glyph:'Ð',atk:72,def:55,skill:'月面弹跳：闪避后快速反击一次。',faction:'彗星游乐团'},
    { code:'GC-043',sprite:0,sheet:4,sheetSet:'classic',name:'极速竞速者',en:'VELOCITY RACER',rarity:'S',element:'风',glyph:'≋',atk:74,def:52,skill:'极速终点：命中后提升下一次攻击。',faction:'霓虹航线'},
    { code:'GC-044',sprite:1,sheet:4,sheetSet:'classic',name:'数据引路人',en:'DATA PATHFINDER',rarity:'SR',element:'水',glyph:'∞',atk:62,def:69,skill:'数据寻路：揭示并压制一个危险目标。',faction:'神谕网络'},
    { code:'GC-045',sprite:2,sheet:4,sheetSet:'classic',name:'雪崩先锋',en:'AVALANCHE VANGUARD',rarity:'SR',element:'冰',glyph:'▲',atk:55,def:52,skill:'雪崩突进：对受控目标造成额外冲击。',faction:'雪崩远征队'},
    { code:'GC-046',sprite:3,sheet:4,sheetSet:'classic',name:'中继织网者',en:'RELAY WEAVER',rarity:'SR',element:'光',glyph:'●',atk:50,def:59,skill:'中继共鸣：强化相邻卡牌的元素效果。',faction:'中继议会'},
    { code:'GC-047',sprite:0,sheet:5,sheetSet:'classic',name:'并行领航员',en:'PARALLEL PILOT',rarity:'SR',element:'风',glyph:'✧',atk:57,def:48,skill:'并行推进：队伍首次攻击追加连锁伤害。',faction:'并行舰队'},
    { code:'GC-048',sprite:1,sheet:5,sheetSet:'classic',name:'权益守卫',en:'STAKEKEEPER',rarity:'SR',element:'土',glyph:'◉',atk:45,def:64,skill:'权益屏障：抵挡一次轻型冲击。',faction:'卡尔达诺议会'},
    { code:'GC-049',sprite:2,sheet:5,sheetSet:'classic',name:'轻链矿工',en:'LIGHTCHAIN MINER',rarity:'SR',element:'土',glyph:'Ł',atk:53,def:51,skill:'轻链寻矿：探索时额外获得锻造素材。',faction:'银光车队'},
    { code:'GC-050',sprite:3,sheet:5,sheetSet:'classic',name:'跨链使者',en:'CROSS-LEDGER ENVOY',rarity:'SR',element:'水',glyph:'✕',atk:48,def:60,skill:'跨账本协作：分摊队伍受到的一次伤害。',faction:'账本守望'},
    { code:'GC-051',sprite:0,sheet:6,sheetSet:'classic',name:'燃气守卫',en:'GAS GUARDIAN',rarity:'R',element:'土',glyph:'◆',atk:39,def:48,skill:'燃气护甲：部署后小幅提高全队防御。',faction:'金链王庭'},
    { code:'GC-052',sprite:1,sheet:6,sheetSet:'classic',name:'笑面旅者',en:'GRINNING WAYFARER',rarity:'R',element:'光',glyph:'Ð',atk:46,def:36,skill:'欢跃回击：闪避后有机会反击。',faction:'彗星游乐团'},
    { code:'GC-053',sprite:2,sheet:6,sheetSet:'classic',name:'日蚀滑行者',en:'ECLIPSE RIDER',rarity:'R',element:'风',glyph:'≋',atk:43,def:40,skill:'日蚀滑步：提升一次闪避几率。',faction:'霓虹航线'},
    { code:'GC-054',sprite:3,sheet:6,sheetSet:'classic',name:'节点驯兽师',en:'NODE TAMER',rarity:'R',element:'水',glyph:'∞',atk:37,def:49,skill:'节点协同：为随机队友恢复少量耐久。',faction:'神谕网络'},
    { code:'GC-055',sprite:0,sheet:7,sheetSet:'classic',name:'火山巡守者',en:'VOLCANIC SCOUT',rarity:'R',element:'火',glyph:'▲',atk:49,def:35,skill:'火山踏击：对标记目标造成额外伤害。',faction:'雪崩远征队'},
    { code:'GC-056',sprite:1,sheet:7,sheetSet:'classic',name:'星际摆渡员',en:'STARFERRY PILOT',rarity:'R',element:'光',glyph:'●',atk:41,def:44,skill:'星际摆渡：提升光元素队友的防御。',faction:'中继议会'},
    { code:'GC-057',sprite:2,sheet:7,sheetSet:'classic',name:'密钥收藏家',en:'KEYSTONE KEEPER',rarity:'R',element:'暗',glyph:'₿',atk:47,def:38,skill:'密钥守藏：首次受到攻击时获得护盾。',faction:'比特熔炉'},
    { code:'GC-058',sprite:3,sheet:7,sheetSet:'classic',name:'区块学徒',en:'BLOCK APPRENTICE',rarity:'R',element:'光',glyph:'◇',atk:35,def:50,skill:'区块记录：揭示一项未知战场效果。',faction:'以太高庭'},
    { code:'GC-059',sprite:0,sheet:8,sheetSet:'classic',name:'莱特巡游者',en:'LITEWAYFARER',rarity:'R',element:'风',glyph:'Ł',atk:44,def:39,skill:'莱特疾行：有机会抢先行动。',faction:'银光车队'},
    { code:'GC-060',sprite:1,sheet:8,sheetSet:'classic',name:'并行信标',en:'PARALLEL BEACON',rarity:'R',element:'暗',glyph:'✧',atk:40,def:45,skill:'并行信标：提升队伍下一次技能效果。',faction:'并行舰队'},
    { code:'GC-061',sprite:2,sheet:8,sheetSet:'classic',name:'闪电巡链员',en:'LIGHTNING PATHFINDER',rarity:'R',element:'风',glyph:'Ł',atk:42,def:39,skill:'闪电通道：队伍首次行动后提高闪避。',faction:'银光车队'},
    { code:'GC-062',sprite:3,sheet:8,sheetSet:'classic',name:'狗狗币信使',en:'DOGECOIN COURIER',rarity:'R',element:'光',glyph:'Ð',atk:45,def:37,skill:'迷因快递：闪避后为队友补充少量能量。',faction:'彗星游乐团'},
    { code:'GC-063',sprite:0,sheet:1,sheetSet:'classic',name:'以太燃气术士',en:'ETHER GAS SAGE',rarity:'R',element:'火',glyph:'◇',atk:39,def:46,skill:'燃气调度：登场时小幅提升队伍防御。',faction:'以太高庭'},
    { code:'GC-064',sprite:1,sheet:2,sheetSet:'classic',name:'BNB 节点学徒',en:'BNB NODE APPRENTICE',rarity:'SR',element:'土',glyph:'◆',atk:48,def:53,skill:'节点协作：提升相邻队友的防御。',faction:'金链王庭'},
    { code:'GC-065',sprite:2,sheet:3,sheetSet:'classic',name:'比特闪电信使',en:'BITCOIN LIGHTNING RUNNER',rarity:'SR',element:'风',glyph:'₿',atk:56,def:48,skill:'闪电结算：先手攻击命中后追加链式伤害。',faction:'比特熔炉'},
    { code:'GC-066',sprite:3,sheet:4,sheetSet:'classic',name:'索拉纳验证者',en:'SOLANA VALIDATOR',rarity:'SR',element:'光',glyph:'≋',atk:51,def:57,skill:'高频共识：队伍行动后为随机队友充能。',faction:'远航公会'},
    { code:'GC-067',sprite:0,sheet:5,sheetSet:'classic',name:'莱特币银翼',en:'LITECOIN SILVERWING',rarity:'SR',element:'水',glyph:'Ł',atk:54,def:55,skill:'银翼确认：受到攻击时恢复少量耐久。',faction:'银光车队'},
    { code:'GC-068',sprite:1,sheet:6,sheetSet:'classic',name:'比特减半守望者',en:'BITCOIN HALVING WARDEN',rarity:'S',element:'火',glyph:'₿',atk:69,def:65,skill:'减半周期：首次攻击后提升全队攻击。',faction:'比特熔炉'},
    { code:'GC-069',sprite:2,sheet:7,sheetSet:'classic',name:'以太二层领航员',en:'ETHEREUM LAYER TWO GUIDE',rarity:'S',element:'风',glyph:'◇',atk:66,def:70,skill:'二层跃迁：降低队伍受到的下一次伤害。',faction:'以太高庭'},
    { code:'GC-070',sprite:3,sheet:8,sheetSet:'classic',name:'瑞波账本裁决官',en:'XRP LEDGER ARBITER',rarity:'S',element:'水',glyph:'✕',atk:72,def:63,skill:'账本终局：对已标记目标造成额外伤害。',faction:'账本守望'},
    { code:'GC-071',sprite:0,sheet:2,sheetSet:'classic',name:'BNB 金链龙骑',en:'BNB GOLDCHAIN DRAGOON',rarity:'SS',element:'土',glyph:'◆',atk:82,def:79,skill:'金链共振：为全队生成护盾并强化节点属性队友。',faction:'金链王庭'},
    { code:'GC-072',sprite:1,sheet:4,sheetSet:'classic',name:'以太合约编织者',en:'ETH SMART CONTRACT WEAVER',rarity:'SS',element:'光',glyph:'◇',atk:86,def:74,skill:'合约编织：复制一项队伍技能并强化其效果。',faction:'以太高庭'},
    { code:'GC-073',sprite:2,sheet:6,sheetSet:'classic',name:'比特链上先知',en:'BITCOIN ONCHAIN ORACLE',rarity:'SS',element:'暗',glyph:'₿',atk:80,def:83,skill:'链上预言：揭示敌方行动并抵消一次重击。',faction:'比特熔炉'},
    { code:'GC-074',sprite:3,sheet:7,sheetSet:'classic',name:'中本聪·创世密钥',en:'SATOSHI · GENESIS KEY',rarity:'SSS',element:'火',glyph:'₿',atk:100,def:96,skill:'创世密钥：为队伍抵挡一次重击，并强化下一次攻击。',faction:'比特熔炉'},
    { code:'GC-075',sprite:0,sheet:8,sheetSet:'classic',name:'以太创世使者',en:'ETHEREUM GENESIS HERALD',rarity:'SSS',element:'光',glyph:'◇',atk:97,def:99,skill:'信标共识：抵消一次重击并恢复全队能量。',faction:'以太高庭'}
  ];
  const CRYPTO_MOTIFS = [
    { ticker:'BTC', name:'Bitcoin', nameZh:'比特币', mark:'₿', color:'#f7931a' },
    { ticker:'ETH', name:'Ether', nameZh:'以太币', network:'Ethereum', mark:'◇', color:'#a9a5ff' },
    { ticker:'BNB', name:'BNB', nameZh:'BNB', network:'BNB Chain', mark:'◆', color:'#f0b90b' },
    { ticker:'SOL', name:'Solana', nameZh:'索拉纳', mark:'≋', color:'#a879ff' },
    { ticker:'XRP', name:'XRP', nameZh:'XRP', network:'XRP Ledger', mark:'✕', color:'#9ab4ff' },
    { ticker:'ADA', name:'Ada', nameZh:'艾达币', network:'Cardano', mark:'◉', color:'#4ea7ff' },
    { ticker:'DOGE', name:'Dogecoin', nameZh:'狗狗币', mark:'Ð', color:'#c6a84a' },
    { ticker:'LINK', name:'Chainlink', nameZh:'Chainlink', mark:'∞', color:'#5d8cff' },
    { ticker:'AVAX', name:'Avalanche', nameZh:'雪崩协议', mark:'▲', color:'#ef5260' },
    { ticker:'DOT', name:'Polkadot', nameZh:'波卡', mark:'●', color:'#e6007a' },
    { ticker:'MON', name:'Monad', nameZh:'蒙纳德', mark:'✧', color:'#c3a9ff' },
    { ticker:'USDT', name:'Tether USDt', nameZh:'泰达币', network:'Tether', mark:'₮', color:'#53ae94' },
    { ticker:'LTC', name:'Litecoin', nameZh:'莱特币', mark:'Ł', color:'#aeb6bf' }
  ];
  const CARD_CRYPTO_MOTIF = Object.freeze({
    'GC-001':'BTC','GC-002':'ETH','GC-003':'BNB','GC-004':'SOL','GC-005':'XRP','GC-006':'DOGE',
    'GC-007':'ADA','GC-008':'LINK','GC-009':'AVAX','GC-010':'DOT','GC-011':'BTC','GC-012':'ETH',
    'GC-013':'BNB','GC-014':'SOL','GC-015':'XRP','GC-016':'ADA','GC-017':'LINK','GC-018':'BTC',
    'GC-019':'BTC','GC-020':'ETH','GC-021':'BNB','GC-022':'SOL','GC-023':'XRP','GC-024':'ADA',
    'GC-025':'DOGE','GC-026':'LINK','GC-027':'AVAX','GC-028':'DOT','GC-029':'MON','GC-030':'USDT',
    'GC-031':'BTC','GC-032':'BNB','GC-033':'ETH','GC-034':'LINK','GC-035':'SOL','GC-036':'XRP',
    'GC-037':'ADA','GC-038':'BTC','GC-039':'ETH','GC-040':'LTC','GC-041':'BNB','GC-042':'DOGE',
    'GC-043':'SOL','GC-044':'LINK','GC-045':'AVAX','GC-046':'DOT','GC-047':'MON','GC-048':'ADA',
    'GC-049':'LTC','GC-050':'XRP','GC-051':'BNB','GC-052':'DOGE','GC-053':'SOL','GC-054':'LINK',
    'GC-055':'AVAX','GC-056':'DOT','GC-057':'BTC','GC-058':'ETH','GC-059':'LTC','GC-060':'MON',
    'GC-061':'LTC','GC-062':'DOGE','GC-063':'ETH','GC-064':'BNB','GC-065':'BTC','GC-066':'SOL',
    'GC-067':'LTC','GC-068':'BTC','GC-069':'ETH','GC-070':'XRP','GC-071':'BNB','GC-072':'ETH',
    'GC-073':'BTC','GC-074':'BTC','GC-075':'ETH'
  });
  // Player-facing bilingual names and skill text. Keep the crypto motif in the
  // title, and make the card's role/ability read naturally in both languages.
  const CARD_COPY = Object.freeze({
    'GC-001':['链上矿工','Onchain Miner','哈希勘探','搜寻矿脉时，有机会发现额外的锻造材料。','Hashrate Survey','May find extra forging material while scouting a vein.'],
    'GC-002':['信标使者','Beacon Runner','区块快讯','提升队伍先手率，抢在对手前行动。','Block Beacon','Raises the squad’s chance to act first.'],
    'GC-003':['燃气护卫','Gas Warden','燃气护盾','为队伍抵挡一次轻型攻击。','Gas Shield','Blocks one light attack against the squad.'],
    'GC-004':['验证者工程师','Validator Engineer','节点维护','每回合为队伍恢复少量生命值。','Validator Uptime','Restores a small amount of squad health each turn.'],
    'GC-005':['跨链拾荒者','Cross-chain Scavenger','桥接寻宝','探索废墟时，有机会带回额外素材。','Bridge Salvage','May recover extra material while exploring ruins.'],
    'GC-006':['矿池点火员','Mining Pool Igniter','矿池增幅','提升火属性队友的攻击力。','Pool Boost','Raises the attack of allied Flame cards.'],
    'GC-007':['共识测绘员','Consensus Cartographer','链路扫描','提前标记下一段航路上的危险目标。','Route Scan','Marks a dangerous target on the next route in advance.'],
    'GC-008':['预言机标记者','Oracle Marker','价格预言','标记目标，使其受到的下一次攻击增强。','Oracle Mark','Marks a target to amplify the next hit it takes.'],
    'GC-009':['流动性驯潮师','Liquidity Tidemancer','流动性护航','为水属性队友提供一次伤害减免。','Liquidity Guard','Grants allied Tide cards one instance of damage reduction.'],
    'GC-010':['链上筑垒师','Onchain Bastion Engineer','节点防线','登场时提升全队防御。','Validator Bastion','Raises squad defense on deployment.'],
    'GC-011':['闪电网络斥候','Lightning Scout','快速通道','有机会避开一次来袭攻击。','Fast Channel','May evade one incoming attack.'],
    'GC-012':['质押导航官','Staking Navigator','质押增益','提升风属性队友的攻击力。','Staking Uplift','Raises the attack of allied Wind cards.'],
    'GC-013':['深海共识者','Deep Consensus Rider','共识分担','将一次重击的伤害分摊给全队。','Shared Consensus','Splits one heavy hit across the squad.'],
    'GC-014':['熔岩验证者','Magma Validator','区块反击','受到攻击后，对攻击者返还部分伤害。','Block Counter','Returns part of the damage to an attacker.'],
    'GC-015':['星桥织造师','Starweaver','跨链协同','强化相邻队友的技能效果。','Cross-chain Synergy','Strengthens the abilities of adjacent allies.'],
    'GC-016':['链上档案官','Onchain Archivist','状态复刻','复制一项已触发的队伍增益。','State Snapshot','Copies one squad boost that has already triggered.'],
    'GC-017':['区块熵潮领航者','Mempool Navigator','连续打包','队伍首次攻击后追加一次连锁冲击。','Block Sequence','Adds a chain impact after the squad’s first attack.'],
    'GC-018':['创世区块铸造师','Genesis Block Forger','创世共鸣','平衡全队能量，并强化元素协同。','Genesis Resonance','Balances squad energy and amplifies elemental synergy.'],
    'GC-019':['铸币师','Mintkeeper','余烬护盾','首次攻击后获得一层护盾。','Ember Shield','Gains one shield after the first attack.'],
    'GC-020':['链上预言者','Onchain Oracle','链上预警','揭示一项尚未公开的战场效果。','Onchain Forecast','Reveals one undisclosed battlefield effect.'],
    'GC-021':['金链节点狮卫','Golden Chain Nodeguard','节点壁垒','为相邻队友提供护盾。','Node Barrier','Shields adjacent allies.'],
    'GC-022':['双彗巡游者','Comet Runner','高速出块','有机会获得先手。','Rapid Finality','May gain the first move.'],
    'GC-023':['账本守护者','Ledger Guardian','账本回响','受到攻击时，为队伍恢复少量生命值。','Ledger Reprise','Restores a small amount of squad health when attacked.'],
    'GC-024':['星图织造者','Starweaver','共识星图','提升光属性队友的防御。','Consensus Chart','Raises defense for allied Light cards.'],
    'GC-025':['金尾星狐','Goldflare Fox','幸运回撤','闪避攻击后，反击一次。','Lucky Reversal','Counterattacks once after evading.'],
    'GC-026':['链式裁决官','Chainkeeper','预言连击','连续命中时追加链式伤害。','Oracle Chain','Adds chained damage on consecutive hits.'],
    'GC-027':['赤雪先锋','Frost Vanguard','雪崩清算','对受控目标造成额外伤害。','Avalanche Liquidation','Deals extra damage to a controlled target.'],
    'GC-028':['平行链共鸣者','Parachain Resonator','平行充能','每回合为一名随机队友充能。','Parachain Charge','Charges a random ally each turn.'],
    'GC-029':['棱镜解码师','Prism Decoder','状态重写','复制最近触发的一项队伍技能。','State Rewrite','Copies the most recently triggered squad ability.'],
    'GC-030':['稳定锚卫','Stability Warden','锚定防护','抵消一次重击，并稳住全队阵形。','Peg Stability','Negates one heavy hit and steadies the squad.'],
    'GC-031':['创世守护者','Genesis Warden','创世防线','为全队生成一次护盾，并提升首回合先手率。','Genesis Guard','Shields the squad once and raises its chance to act first.'],
    'GC-032':['金链统御者','Chain Sovereign','验证者壁垒','抵消一次重击，并提升全队防御。','Validator Bastion','Negates one heavy hit and raises squad defense.'],
    'GC-033':['合约构筑师','Contract Architect','合约增幅','强化全队技能，并恢复少量能量。','Contract Amplifier','Strengthens squad abilities and restores a little energy.'],
    'GC-034':['神谕编织者','Oracle Weaver','预言复制','复制一项已触发的队伍技能。','Oracle Copy','Copies one squad ability that has triggered.'],
    'GC-035':['彗星疾行者','Comet Sprinter','极速连击','连续攻击时追加一次连击。','Quickstrike Combo','Adds a combo strike during consecutive attacks.'],
    'GC-036':['账本守望者','Ledger Sentinel','账本共担','将一次重击分摊给全队。','Ledger Share','Shares one heavy hit across the squad.'],
    'GC-037':['纪元守护者','Epoch Warden','纪元护盾','为光属性队友提供护盾。','Epoch Shield','Shields allied Light cards.'],
    'GC-038':['减半骑士','Halving Knight','减半增幅','首次攻击后提升全队攻击力。','Halving Surge','Raises squad attack after the first strike.'],
    'GC-039':['燃料信使','Gas Courier','燃料传递','为下一位行动的队友补充能量。','Gas Transfer','Restores energy to the next ally to act.'],
    'GC-040':['银光快递员','Silver Courier','闪电速递','有机会先手行动并闪避一次攻击。','Lightning Dispatch','May act first and evade one attack.'],
    'GC-041':['验证者队长','Validator Captain','节点阵列','提升全队防御并稳固阵形。','Validator Formation','Raises squad defense and steadies its formation.'],
    'GC-042':['月面信使','Lunar Courier','弹性回击','闪避后快速反击一次。','Bounce Back','Quickly counterattacks after evading.'],
    'GC-043':['极速竞速者','Velocity Racer','高速确认','命中后提升下一次攻击。','Fast Confirmation','Raises the next attack after a hit.'],
    'GC-044':['数据引路人','Data Pathfinder','预言定位','揭示并削弱一个危险目标。','Oracle Lock','Reveals and weakens a dangerous target.'],
    'GC-045':['雪崩先锋','Avalanche Vanguard','雪崩突进','对受控目标造成额外伤害。','Avalanche Charge','Deals extra damage to a controlled target.'],
    'GC-046':['中继织网者','Relay Weaver','中继协同','强化相邻卡牌的元素效果。','Relay Synergy','Strengthens elemental effects of adjacent cards.'],
    'GC-047':['并行领航员','Parallel Pilot','并行执行','队伍首次攻击后追加链式伤害。','Parallel Execution','Adds chained damage after the squad’s first attack.'],
    'GC-048':['权益守卫','Stake Warden','权益护盾','抵挡一次轻型攻击。','Stake Shield','Blocks one light attack.'],
    'GC-049':['轻链矿工','Litecoin Miner','轻链寻矿','探索时额外获得锻造材料。','Litecoin Prospecting','Finds extra forging material during exploration.'],
    'GC-050':['跨账本使者','Cross-ledger Envoy','跨账本共担','替全队分摊一次伤害。','Cross-ledger Share','Shares one instance of damage across the squad.'],
    'GC-051':['燃气守卫','Gas Guardian','燃气护甲','登场时小幅提升全队防御。','Gas Armor','Slightly raises squad defense on deployment.'],
    'GC-052':['笑面旅者','Grinning Wayfarer','趣味反击','闪避后有机会反击。','Lucky Riposte','May counterattack after evading.'],
    'GC-053':['日蚀滑行者','Eclipse Rider','快速闪避','提高一次闪避攻击的几率。','Swift Evade','Raises the chance to evade one attack.'],
    'GC-054':['预言机信使','Oracle Courier','价格馈送','为一名随机队友恢复少量生命值。','Oracle Feed','Restores a little health to a random ally.'],
    'GC-055':['火山巡守者','Volcanic Scout','火山清算','对已标记目标造成额外伤害。','Volcanic Liquidation','Deals extra damage to a marked target.'],
    'GC-056':['星际摆渡员','Starferry Pilot','平行链护航','提升光属性队友的防御。','Parachain Guard','Raises defense for allied Light cards.'],
    'GC-057':['密钥收藏家','Keykeeper','密钥保险库','首次受到攻击时获得护盾。','Key Vault','Gains a shield when first attacked.'],
    'GC-058':['区块学徒','Block Apprentice','区块索引','揭示一项尚未公开的战场效果。','Block Index','Reveals one undisclosed battlefield effect.'],
    'GC-059':['巡游者','Wayfarer','轻链疾行','有机会抢先行动。','Litecoin Sprint','May gain the first move.'],
    'GC-060':['并行信标','Parallel Beacon','并行增幅','提升队伍下一次技能效果。','Parallel Boost','Boosts the squad’s next ability.'],
    'GC-061':['莱特闪电巡链员','Litecoin Lightning Pathfinder','闪电通道','队伍首次行动后提高闪避。','Lightning Channel','Raises the squad’s evasion after its first move.'],
    'GC-062':['狗狗币信使','Dogecoin Courier','迷因快递','闪避后为队友补充少量能量。','Meme Dispatch','Restores a little energy to an ally after evading.'],
    'GC-063':['以太燃气术士','Ether Gas Sage','燃气调度','登场时小幅提升队伍防御。','Gas Routing','Slightly raises squad defense on deployment.'],
    'GC-064':['BNB 节点学徒','BNB Node Apprentice','节点协作','提升相邻队友的防御。','Node Assist','Raises the defense of adjacent allies.'],
    'GC-065':['比特闪电信使','Bitcoin Lightning Runner','闪电结算','先手攻击命中后追加链式伤害。','Lightning Settlement','Adds chained damage when the opening strike lands.'],
    'GC-066':['索拉纳验证者','Solana Validator','高频共识','队伍行动后为随机队友充能。','Fast Consensus','Charges a random ally after the squad acts.'],
    'GC-067':['莱特币银翼','Litecoin Silverwing','银翼确认','受到攻击时恢复少量耐久。','Silver Confirmation','Restores a little durability when attacked.'],
    'GC-068':['比特减半守望者','Bitcoin Halving Warden','减半周期','首次攻击后提升全队攻击。','Halving Cycle','Raises squad attack after the first strike.'],
    'GC-069':['以太二层领航员','Ethereum Layer Two Guide','二层跃迁','降低队伍受到的下一次伤害。','Layer Two Shift','Reduces the next damage taken by the squad.'],
    'GC-070':['瑞波账本裁决官','XRP Ledger Arbiter','账本终局','对已标记目标造成额外伤害。','Ledger Verdict','Deals extra damage to a marked target.'],
    'GC-071':['BNB 金链龙骑','BNB Golden Chain Dragoon','金链共振','为全队生成护盾并强化节点属性队友。','Golden Chain Resonance','Shields the squad and strengthens allied Node cards.'],
    'GC-072':['以太合约编织者','Ethereum Contract Weaver','合约编织','复制一项队伍技能并强化其效果。','Contract Weave','Copies a squad ability and strengthens its effect.'],
    'GC-073':['比特链上先知','Bitcoin Onchain Oracle','链上预言','揭示敌方行动并抵消一次重击。','Onchain Oracle','Reveals an enemy move and negates one heavy strike.'],
    'GC-074':['中本聪','Satoshi Nakamoto','创世密钥','为队伍抵挡一次重击，并强化下一次攻击。','Genesis Key','Blocks one heavy strike and strengthens the squad’s next attack.'],
    'GC-075':['以太创世使者','Ethereum Genesis Herald','信标共识','抵消一次重击并恢复全队能量。','Beacon Consensus','Negates one heavy strike and restores squad energy.']
  });
  const PACKS = [
    { id:'starter', name:'First Spark', nameZh:'初火', en:'FIRST SPARK', price:PACK_PRICE_USDT.starter, count:5, baiReward:1, batchSize:25000, rarityCounts:{R:23500,SR:1250,S:213,SS:35,SSS:2}, color:'#63cdb7' },
    { id:'bronze', name:'Frontier Kit', nameZh:'前线补给', en:'FRONTIER KIT', price:PACK_PRICE_USDT.bronze, count:5, baiReward:5, batchSize:15000, rarityCounts:{R:12900,SR:1650,S:375,SS:68,SSS:7}, color:'#cd8c5a' },
    { id:'gold', name:'Star Forge', nameZh:'星铸', en:'STAR FORGE', price:PACK_PRICE_USDT.gold, count:5, baiReward:15, batchSize:7500, rarityCounts:{R:5625,SR:1350,S:412,SS:98,SSS:15}, color:'#f0b90b' },
    { id:'genesis', name:'Genesis Vault', nameZh:'创世宝库', en:'GENESIS VAULT', price:PACK_PRICE_USDT.genesis, count:5, baiReward:100, batchSize:2500, rarityCounts:{R:1500,SR:625,S:275,SS:87,SSS:13}, color:'#b88cff' }
  ];
  const TOTAL_CARD_SUPPLY = PACKS.reduce((sum, pack) => sum + pack.batchSize, 0);
  const TOTAL_PACK_SUPPLY = PACKS.reduce((sum, pack) => sum + pack.batchSize / pack.count, 0);
  const TOTAL_RARITY_SUPPLY = Object.fromEntries(RARITIES.map(rarity => [rarity.id, PACKS.reduce((sum, pack) => sum + pack.rarityCounts[rarity.id], 0)]));
  const EDITION_SUPPLY_BY_CODE = (() => {
    const supply = {};
    for (const rarity of RARITIES) {
      const templates = CARDS.filter(card => card.rarity === rarity.id);
      const base = Math.floor(TOTAL_RARITY_SUPPLY[rarity.id] / templates.length);
      const remainder = TOTAL_RARITY_SUPPLY[rarity.id] % templates.length;
      templates.forEach((card, index) => { supply[card.code] = base + (index < remainder ? 1 : 0); });
    }
    return Object.freeze(supply);
  })();
  const NEXT_RARITY = { R:'SR', SR:'S', S:'SS', SS:'SSS' };
  const MARKET_SEED = [
    { id:'mkt-001',code:'GC-008',price:4.8,seller:'Wayfarer #018',listed:'12 min ago' },
    { id:'mkt-002',code:'GC-013',price:12,seller:'Halo Visitor #072',listed:'28 min ago' },
    { id:'mkt-003',code:'GC-015',price:31.5,seller:'Drifter #204',listed:'1 hr ago' },
    { id:'mkt-004',code:'GC-011',price:6.2,seller:'Deepwatch #091',listed:'2 hrs ago' },
    { id:'mkt-005',code:'GC-017',price:64,seller:'Drifter #156',listed:'4 hrs ago' },
    { id:'mkt-006',code:'GC-004',price:1.6,seller:'Frontier Forge #033',listed:'Today' },
    { id:'mkt-007',code:'GC-012',price:15.8,seller:'Star Cartographer #128',listed:'Today' },
    { id:'mkt-008',code:'GC-016',price:43,seller:'Nightflight #067',listed:'Today' },
    { id:'mkt-009',code:'GC-006',price:2.4,seller:'First Spark #042',listed:'Today' },
    { id:'mkt-010',code:'GC-018',price:188,seller:'Genesis Archive #001',listed:'Today' }
  ];

  const cardByCode = new Map(CARDS.map(card => [card.code, card]));
  const rarityById = new Map(RARITIES.map(rarity => [rarity.id, rarity]));
  const ELEMENT_EN = Object.freeze({土:'Earth',风:'Wind',光:'Light',水:'Tide',暗:'Void',火:'Flame',冰:'Frost',木:'Verdant'});
  const FACTION_EN = Object.freeze({
    '边境工坊':'Frontier Foundry','远航公会':'Wayfarer Guild','星环守望':'Halo Watch','深蓝议会':'Abyssal Conclave','夜航旅团':'Nightflight Crew','创世议会':'Genesis Council',
    '比特熔炉':'Bitcoin Crucible','以太高庭':'Ethereum Court','金链王庭':'Golden Chain Court','霓虹航线':'Neon Route','银潮联邦':'Silver Tide Federation','蓝穹学会':'Azure Observatory',
    '彗星游乐团':'Comet Carnival','蓝链守序庭':'Cobalt Order','赤雪边军':'Crimson Snow Guard','环轨剧团':'Orbital Theatre','折光秘会':'Prismatic Circle','绿洲议会':'Oasis Assembly',
    '神谕网络':'Oracle Network','账本守望':'Ledger Watch','卡尔达诺议会':'Cardano Council','银光车队':'Silverlight Convoy','雪崩远征队':'Avalanche Expedition','中继议会':'Relay Council','并行舰队':'Parallel Fleet'
  });
  const SKILL_EN = Object.freeze({
    'GC-001':['Vein Sense','Find basic crystal more easily during exploration.'],'GC-002':['Rapid Dispatch','Gives your squad the first move.'],'GC-003':['Glimmer Ward','Blocks one light impact.'],'GC-004':['Tundra Mend','Slowly restores squad durability.'],'GC-005':['Rift Salvage','Recovers extra materials from ruins.'],'GC-006':['Everflame','Slightly boosts allied Flame cards.'],
    'GC-007':['Echo Trace','Reveals a hazard along the next route.'],'GC-008':['Lattice Mark','Deals extra damage to a marked target.'],'GC-009':['Tidal Chorus','Grants a ward to allied Tide cards.'],'GC-010':['Dune Bastion','Raises squad defense on deployment.'],'GC-011':['Shade Step','May evade one incoming attack.'],'GC-012':['Skyward Guidance','Raises attack for allied Wind cards.'],
    'GC-013':['Abyssal Resonance','Shares the impact of one heavy strike.'],'GC-014':['Ruby Riposte','Returns part of damage after being hit.'],'GC-015':['Starbridge Link','Strengthens adjacent card abilities.'],'GC-016':['Void Archive','Copies one triggered squad boost.'],'GC-017':['Entropy Drive','Adds a chain impact to the squad’s first attack.'],'GC-018':['Genesis Core','Balances team energy and amplifies elemental synergy.'],
    'GC-019':['Ember Mint','Gain a small shield after your first attack.'],'GC-020':['Crystal Omen','Reveals one unknown battlefield effect.'],'GC-021':['Chainwall','Shields adjacent allies.'],'GC-022':['Comet Sprint','May claim the first move.'],'GC-023':['Tide Reprise','Restores squad durability when attacked.'],'GC-024':['Star Chart Link','Strengthens defense for allied Light cards.'],
    'GC-025':['Fortune Shift','Counterattacks once after evading.'],'GC-026':['Chain Verdict','Adds chain damage on consecutive hits.'],'GC-027':['Frostline Ambush','Deals extra impact to a controlled target.'],'GC-028':['Orbital Resonance','Charges a random ally each turn.'],'GC-029':['Prism Rewrite','Copies the latest triggered squad abi…27597 tokens truncated…  await refreshSwapBalances(); await requestSwapQuote();
      toast(language==='zh'?'兑换已确认':'Swap confirmed');
    } finally { swapPending=false; renderSwap(); }
  }
  function scheduleSwapQuote() { clearTimeout(swapQuoteTimer); swapQuoteTimer=setTimeout(()=>requestSwapQuote(),350); }
  function toggleSwapDirection() { swapDirection=swapDirection==='buy'?'sell':'buy'; swapQuoteRaw=null; renderSwap(); scheduleSwapQuote(); }
  function renderArena() {
    state.deck = state.deck.filter(id => state.inventory.some(item => item.id === id)).slice(0,3);
    const power = deckPower();
    el('deck-power').textContent = String(power).padStart(3,'0');
    el('deck-count').textContent = `${state.deck.length} / 3`;
    el('deck-slots').innerHTML = [0,1,2].map(index => {
      const item = state.inventory.find(card => card.id === state.deck[index]);
      return item ? `<div class="deck-slot">${cardMarkup(item)}<button data-remove-deck="${item.id}">Remove ×</button></div>` : `<div class="deck-slot">Select card</div>`;
    }).join('');
    const used = new Set(state.deck);
    const selectable = state.inventory.slice(-60).reverse();
    el('deck-picker').innerHTML = selectable.length ? selectable.map(item => `<button class="deck-pick ${used.has(item.id)||state.deck.length>=3?'disabled':''}" data-deck-card="${item.id}" title="Add to squad">${cardMarkup(item)}<span>${escapeHtml(cardTitle(cardByCode.get(item.code)))}</span></button>`).join('') : '<div class="empty-state">No cards</div>';
    el('battle-button').disabled=state.deck.length<3;
  }
  function renderProfile() {
    const counts = inventoryCounts();
    const unique = counts.size;
    const address=el('profile-wallet-address'); if(address) address.textContent=walletAddress|| (language==='zh'?'未连接钱包':'Wallet not connected');
    const balanceLabel=onchainEnabled()?(language==='zh'?'钱包余额':'Wallet balance'):(language==='zh'?'演示余额':'Demo balance');
    const ownedTotal=onchainEnabled()&&walletAddress&&onchainOwnedCount!==null?onchainOwnedCount:state.inventory.length;
    const metrics = language==='zh' ? [['卡牌',ownedTotal],['不同卡牌',`${unique} / ${CARDS.length}`],[balanceLabel,`${formatMoney(state.usdt)} USDT`]] : [['Cards',ownedTotal],['Unique',`${unique} / ${CARDS.length}`],[balanceLabel,`${formatMoney(state.usdt)} USDT`]];
    el('profile-metrics').innerHTML = metrics.map(([label,value]) => `<div class="profile-metric"><small>${label}</small><b>${value}</b></div>`).join('');
    el('owned-card-total').textContent=String(ownedTotal);
    const rarityOrder={SSS:0,SS:1,S:2,SR:3,R:4};
    const ownedCards=[...counts.entries()].map(([code,count])=>({card:state.inventory.find(item=>item.code===code),count})).filter(item=>item.card&&cardByCode.has(item.card.code)).sort((a,b)=>(rarityOrder[cardByCode.get(a.card.code)?.rarity]??9)-(rarityOrder[cardByCode.get(b.card.code)?.rarity]??9)||a.card.code.localeCompare(b.card.code));
    const rarityFilters=[{id:'all',grade:language==='zh'?'全部':'ALL'},...RARITIES.map(item=>({id:item.id,grade:item.grade}))];
    el('profile-rarity-filters').innerHTML=rarityFilters.map(item=>{
      const matching=ownedCards.filter(({card})=>item.id==='all'||cardByCode.get(card.code)?.rarity===item.id);
      const copies=matching.reduce((sum,item)=>sum+item.count,0);
      const designs=matching.length;
      const countText=language==='zh'?`${copies} 张 · ${designs} 款`:`${copies} cards · ${designs} designs`;
      const label=item.id==='all'?(language==='zh'?'全部等级':'All tiers'):`${item.grade} ${rarityName(rarityById.get(item.id))}`;
      return `<button type="button" class="profile-rarity-chip ${profileRarity===item.id?'selected':''}" data-profile-rarity="${item.id}" aria-pressed="${profileRarity===item.id}"><span>${escapeHtml(label)}</span><b>${escapeHtml(countText)}</b></button>`;
    }).join('');
    const visibleCards=ownedCards.filter(({card})=>profileRarity==='all'||cardByCode.get(card.code)?.rarity===profileRarity);
    const noCardText=onchainCardsLoading?(language==='zh'?'正在从链上读取卡牌…':'Reading cards from chain…'):onchainCardsError?(language==='zh'?'卡面读取失败，请稍后刷新':'Could not load cards. Refresh and try again.'):(language==='zh'?'还没有卡牌':'No cards yet');
    el('profile-card-grid').innerHTML=visibleCards.length?visibleCards.map(({card,count})=>`<div class="profile-owned-item">${cardPreviewButtonMarkup(card,{count})}</div>`).join(''):`<div class="empty-state">${ownedCards.length?(language==='zh'?'这个等级还没有卡牌':'No cards in this tier'):noCardText}</div>`;
    const physicalSelect=el('physical-card-select');
    if(physicalSelect) {
      const oldValue=physicalSelect.value;
      const physicalCards=state.inventory.filter(card=>card.assetId&&/^\d+$/.test(String(card.assetId)));
      physicalSelect.innerHTML=physicalCards.length?physicalCards.map(card=>`<option value="${escapeHtml(card.assetId)}">${escapeHtml(cardTitle(cardByCode.get(card.code)))} · ${escapeHtml(card.code)} · #${escapeHtml(card.assetId)}</option>`).join(''):`<option value="">${language==='zh'?'没有可申领的链上卡牌':'No eligible on-chain cards'}</option>`;
      if(physicalCards.some(card=>String(card.assetId)===oldValue)) physicalSelect.value=oldValue;
    }
    el('opened-pack-count').textContent = String(state.packHistory.length);
    el('sealed-pack-count').textContent = String(state.sealedPacks.length);
    el('sealed-pack-list').innerHTML = state.sealedPacks.length ? state.sealedPacks.slice().reverse().map(box => { const pack=PACKS.find(item=>item.id===box.packId); if(!pack)return ''; return `<article class="sealed-pack-row" style="--pack-accent:${escapeHtml(pack.color)}"><div class="sealed-pack-art" aria-label="${escapeHtml(packName(pack))}"><div class="sealed-pack-crimp"></div><div class="sealed-pack-seal"><small>BAI TCG · SEASON 01</small><b>${escapeHtml(pack.en)}</b><span>5 NFT CARDS</span></div><div class="sealed-pack-crimp sealed-pack-crimp-bottom"></div><i>✧</i></div><div class="sealed-pack-details"><small>${language==='zh'?'待开启卡包':'SEALED PACK NFT'}</small><b>${escapeHtml(packName(pack))}</b><span>#${escapeHtml(box.id.slice(-6))} <i>·</i> ${pack.count} ${language==='zh'?'张卡':'CARDS'}</span></div><div class="sealed-pack-actions"><button class="button button-gold" data-open-sealed-pack="${escapeHtml(box.id)}" ${activePack?.id===box.id?'disabled':''}>${language==='zh'?'开启卡包':'Open pack'} <span>↗</span></button>${box.onchain?`<button class="button button-quiet" data-refund-sealed-pack="${escapeHtml(box.id)}">${language==='zh'?'检查退款':'Check refund'}</button>`:''}</div></article>`; }).join('') : `<div class="empty-state">${language==='zh'?'暂无卡包':'No packs'}</div>`;
    el('pack-history').innerHTML = state.packHistory.length ? state.packHistory.slice(0,10).map(item => { const pack=PACKS.find(value=>value.en.toLowerCase()===String(item.name).toLowerCase()); return `<div class="history-row"><span>${escapeHtml(pack?packName(pack):item.name)} ×${item.packs || 1} · ${item.count} ${language==='zh'?'张卡牌':item.count===1?'card':'cards'} · ${item.at}</span><b>-${formatMoney(item.price)} USDT</b></div>`; }).join('') : profileActivityStatus==='loading'?`<div class="empty-state">${language==='zh'?'正在读取开包记录…':'Loading opening history…'}</div>`:profileActivityStatus==='error'?`<div class="empty-state">${language==='zh'?'开包记录读取失败':'Could not load opening history'} <button class="text-button" data-retry-profile-activity>${language==='zh'?'重试':'Retry'}</button></div>`:`<div class="empty-state">${language==='zh'?'暂无开包记录':'No openings'}</div>`;
    el('activity-history').innerHTML = state.activity.length ? state.activity.slice(0,12).map(item => `<div class="history-row"><span>${escapeHtml(item.text)}</span><b>${escapeHtml(item.at)}</b></div>`).join('') : '<div class="empty-state">No activity</div>';
    renderRewards();
  }
  function render() {
    el('top-card-count').textContent = onchainEnabled()&&walletAddress&&onchainOwnedCount!==null?onchainOwnedCount:state.inventory.length;
    renderOpeningBroadcast(); renderShop(); renderCollection(); renderFusion(); renderMarket(); renderSwap(); renderArena(); renderProfile();
  }
  async function openPhysicalClaim() {
    if(!walletAddress||!walletSigner) { toast(language==='zh'?'请先连接钱包再申请实体卡。':'Connect your wallet before requesting a physical card.'); return; }
    if(!onchainEnabled()) { toast(language==='zh'?'仅支持申领当前链上铸造的卡牌。':'Only cards minted on the configured chain can be claimed.'); return; }
    const eligible=state.inventory.filter(card=>card.assetId&&/^\d+$/.test(String(card.assetId)));
    if(!eligible.length) { toast(language==='zh'?'当前没有可申领的链上卡牌。':'No on-chain cards are available to claim.'); return; }
    const dialog=el('physical-claim-dialog'), form=el('physical-claim-form'), status=el('physical-claim-status');
    el('physical-claim-error').hidden=true; el('physical-claim-success').hidden=true;
    form.hidden=true; status.hidden=false; status.textContent=language==='zh'?'正在检查实体卡申领服务…':'Checking shipping service…';
    dialog.showModal();
    const base=String(chainConfig.apiUrl||'').replace(/\/$/,'');
    if(!base) { status.textContent=language==='zh'?'实体卡申领服务尚未配置；收件信息未提交。':'Shipping service is not configured; no delivery details were submitted.'; return; }
    try {
      const response=await fetch(`${base}/v1/tcg/physical-claims/status`,{cache:'no-store'});
      const result=await response.json();
      if(!response.ok||result.available!==true) throw new Error('unavailable');
      status.hidden=true; form.hidden=false;
    } catch {
      status.textContent=language==='zh'?'实体卡申领服务当前未就绪；收件信息未提交，请稍后再试。':'Shipping service is not ready; no delivery details were submitted. Please try again later.';
    }
  }
  async function submitPhysicalClaim(event) {
    event.preventDefault();
    const form=el('physical-claim-form'), submit=el('physical-claim-submit'), errorNode=el('physical-claim-error'), success=el('physical-claim-success');
    if(!walletAddress||!walletSigner) { errorNode.textContent=language==='zh'?'请先连接钱包再申请实体卡。':'Connect your wallet before requesting a physical card.'; errorNode.hidden=false; return; }
    const base=String(chainConfig.apiUrl||'').replace(/\/$/,'');
    if(!base) { errorNode.textContent=language==='zh'?'实体卡申领服务尚未配置，请稍后再试。':'Shipping service is not configured yet. Please try again later.'; errorNode.hidden=false; return; }
    const formData=new FormData(form), tokenId=String(formData.get('tokenId')||'');
    const body=Object.fromEntries(['recipient','phone','country','region','city','postalCode','addressLine1','addressLine2','deliveryNote'].map(key=>[key,String(formData.get(key)||'').trim()]));
    body.privacyConsent=formData.get('privacyConsent')==='on';
    submit.disabled=true; submit.textContent=language==='zh'?'正在提交申请…':'Submitting claim…'; errorNode.hidden=true;
    try {
      const challengeResponse=await fetch(`${base}/v1/tcg/physical-claims/challenge`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({address:walletAddress,tokenId})});
      const challenge=await challengeResponse.json();
      if(!challengeResponse.ok) throw new Error(challenge.error||'request_failed');
      submit.textContent=language==='zh'?'等待钱包签名…':'Signing request…';
      const signature=await walletSigner.signMessage(challenge.message);
      const response=await fetch(`${base}/v1/tcg/physical-claims`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({address:walletAddress,tokenId,signature,...body})});
      const result=await response.json();
      if(!response.ok) throw new Error(result.error||'request_failed');
      form.hidden=true; success.hidden=false;
      success.replaceChildren();
      const heading=document.createElement('h2'); heading.textContent=language==='zh'?'实体卡申领已登记':'Physical card claim received';
      const note=document.createElement('p'); note.textContent=language==='zh'?'申请已收到，请保存编号以便后续查询。':'Request received. Keep this reference for follow-up.';
      const ref=document.createElement('code'); ref.textContent=`${language==='zh'?'申请编号':'Claim reference'} · ${result.claimId}`;
      success.append(heading,note,ref);
    } catch(error) {
      const messages={physical_claims_not_configured:language==='zh'?'实体卡申领服务尚未配置，请稍后再试。':'Shipping service is not configured yet. Please try again later.',card_already_claimed:language==='zh'?'这张卡牌已提交过申领。':'This card has already been claimed.',wallet_does_not_own_card:language==='zh'?'当前钱包不持有这张卡牌。':'The connected wallet does not own this card.',invalid_shipping_fields:language==='zh'?'收件信息不完整，请检查必填项目。':'Invalid shipping details. Check all required fields.',card_not_found:language==='zh'?'找不到这张链上卡牌。':'This on-chain card was not found.',owner_verification_unavailable:language==='zh'?'链上暂时无法验证卡牌归属，请稍后重试。':'Could not verify card ownership right now. Try again later.'};
      errorNode.textContent=messages[error.message]||(error.code===4001?(language==='zh'?'你取消了钱包签名。':'You cancelled the wallet signature.'):language==='zh'?'提交失败，请稍后重试。':'Could not submit the request. Try again later.'); errorNode.hidden=false;
    } finally { submit.disabled=false; submit.textContent=language==='zh'?'签名并提交申请':'Sign and submit request'; }
  }
  function addDemoResources() {
    if(onchainEnabled()) { toast(language==='zh'?'链上模式不支持演示资产':'Demo assets are disabled in on-chain mode'); return; }
    const supplies = ['GC-001','GC-001','GC-001','GC-003','GC-003','GC-004','GC-007','GC-007','GC-009','GC-012','GC-015','GC-015','GC-018'];
    supplies.forEach(code => state.inventory.push(createOwnedCard(code)));
    state.usdt += 50;
    addActivity('Loaded 13 demo cards and 50 Demo USDT', 'Demo collection');
    save(); render(); toast('Demo loaded.');
  }
  function mintSealedPacks(packId, quantity = packQuantity) {
    if(onchainEnabled()) { buyOnchainPack(packId).catch(error=>toast(error?.shortMessage||error?.message||'On-chain purchase failed')); return; }
    const pack = PACKS.find(item => item.id === packId);
    if (!pack) return;
    quantity = Math.max(1, Math.min(10, Math.floor(Number(quantity) || 1)));
    if (availablePacks(pack) < quantity) { toast('Batch sold out.'); return; }
    const unitPriceCents = toCents(packPrice(pack));
    const totalPriceCents = unitPriceCents === null ? null : unitPriceCents * quantity;
    const balanceCents = toCents(state.usdt);
    if (!Number.isSafeInteger(totalPriceCents) || !Number.isSafeInteger(balanceCents) || balanceCents < totalPriceCents) { toast('Insufficient balance.'); return; }
    const reservations = [];
    for (let index=0; index<quantity; index++) {
      const assets = reserveBatchAssets(pack,pack.count);
      if (!assets) { toast('Batch sold out.'); return; }
      reservations.push(assets);
    }
    state.usdt = (balanceCents - totalPriceCents) / 100;
    const unitPrice = unitPriceCents / 100;
    for (let index=0; index<quantity; index++) state.sealedPacks.push({id:`box-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`,packId:pack.id,price:unitPrice,reservedAssets:reservations[index],mintedAt:new Date().toISOString(),assetState:'Local demo pack'});
    addActivity(`${quantity} ${pack.en} demo ${quantity===1?'pack':'packs'} created`, 'Sealed pack'); save(); render();
    toast(`${quantity} pack${quantity===1?'':'s'} added.`);
  }
  function openSealedPack(boxId) {
    if(state.sealedPacks.find(item=>item.id===boxId)?.onchain) { openOnchainPack(boxId).catch(error=>toast(error?.shortMessage||error?.message||'On-chain opening failed')); return; }
    const box = state.sealedPacks.find(item => item.id === boxId);
    const pack = PACKS.find(item => item.id === box?.packId);
    if (!box || !pack || activePack) return;
    if (!Array.isArray(box.reservedAssets)) {
      box.reservedAssets = reserveBatchAssets(pack,pack.count);
      if (!box.reservedAssets) { toast('Batch sold out.'); return; }
    }
    activePack = {...box, pack};
    el('pack-results').hidden = true; el('pack-animation').hidden = false;
    el('pack-animation').classList.remove('is-opening');
    el('pack-dialog').style.setProperty('--pack-accent',pack.color);
    el('pack-animation-tier').textContent = language==='zh'?`${pack.nameZh} · 已封装`:`${pack.en} · SEALED`;
    el('pack-animation-label').textContent = language==='zh'?'开包中…':'Opening…';
    el('result-cards').scrollTop = 0;
    el('pack-dialog').scrollTop = 0;
    el('pack-dialog').showModal();
    requestAnimationFrame(() => el('pack-animation').classList.add('is-opening'));
    packRevealTimer = window.setTimeout(() => {
      packRevealTimer = null;
      if (!el('pack-dialog').open) return;
      const cards = box.reservedAssets.map(asset=>createOwnedCard(asset.code,asset));
      state.inventory.push(...cards);
      state.sealedPacks = state.sealedPacks.filter(item => item.id !== box.id);
      const history = {name:pack.en,packs:1,count:cards.length,price:box.price,at:new Date().toLocaleString('en-US',{month:'short',day:'2-digit',hour:'2-digit',minute:'2-digit'})};
      state.packHistory.unshift(history);
      addActivity(`Opened ${pack.en} · ${cards.length} cards`, 'Pack opened');
      activePack = null; save(); render();
      el('pack-animation').hidden = true;
      el('result-title').textContent = language==='zh'?`${cards.length} 张卡牌`:`${cards.length} cards`;
      el('result-cards').innerHTML = cards.map((card,index) => `<div class="result-card-item" style="--reveal-order:${Math.min(index,12)}">${cardPreviewButtonMarkup(card)}</div>`).join('');
      el('result-cards').scrollTop = 0;
      el('pack-results').hidden = false;
    }, 2100);
  }
  function fuseCards() {
    const chosen = [...selectedFusion].map(id => state.inventory.find(card => card.id === id)).filter(Boolean);
    if (chosen.length !== 3 || chosen.some(item => item.code !== chosen[0].code)) { toast('Select 3 identical cards.'); return; }
    const source = cardByCode.get(chosen[0].code), targetRarity = NEXT_RARITY[source.rarity];
    if (!targetRarity) { toast('SSS is the top tier.'); return; }
    if(onchainEnabled()) {
      const candidates=CARDS.filter(card=>card.rarity===targetRarity), target=candidates[randomInt(candidates.length)];
      selectedFusion.clear(); renderFusion();
      el('fusion-stage').innerHTML=`<div class="forge-rune">✧</div><p class="eyebrow">${language==='zh'?'锻造模拟':'FORGE SIMULATION'}</p><h2>${language==='zh'?'预览结果':'Preview result'}</h2>${cardMarkup(target)}<p class="game-mode-note">${language==='zh'?'仅为外观预览；链上卡牌未被销毁，且未铸造新 NFT。':'Visual preview only. Your NFTs were not burned and no new NFT was minted.'}</p>`;
      return;
    }
    chosen.forEach(item => state.inventory.splice(state.inventory.findIndex(card => card.id === item.id),1));
    const candidates = CARDS.filter(card => card.rarity === targetRarity);
    const target = candidates[randomInt(candidates.length)];
    const result = createOwnedCard(target.code);
    state.inventory.push(result); selectedFusion.clear(); addActivity(`Forged ${cardTitle(source)} ×3 → ${cardTitle(target)}`, 'Card forge'); save(); render();
    el('fusion-stage').innerHTML = `<div class="forge-rune">✧</div><h2>Forged</h2>${cardMarkup(result)}`;
  }
  function buyListing(listingId) {
    const chainListing=state.market.find(item=>item.id===listingId);
    if(chainListing?.onchain) { buyOnchainListing(chainListing).catch(error=>toast(error?.shortMessage||error?.message||'On-chain purchase failed')); return; }
    const index = state.market.findIndex(item => item.id === listingId);
    if (index < 0) return;
    const listing = state.market[index];
    const ownListing = listing.seller === 'You · Local demo listing';
    if (ownListing) return;
    const priceCents = toCents(listing.price);
    const balanceCents = toCents(state.usdt);
    if (priceCents === null || priceCents <= 0 || balanceCents === null || balanceCents < priceCents) { toast('Insufficient balance.'); return; }
    const feeCents = Math.floor(priceCents * 200 / 10_000);
    state.usdt = (balanceCents-priceCents)/100;
    state.marketplaceFeePool = ((toCents(state.marketplaceFeePool || 0) ?? 0)+feeCents)/100;
    const volumeCents = toCents(state.marketVolume);
    state.inventory.push(listing.cardSnapshot ? {...listing.cardSnapshot, id:`transfer-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`, acquiredAt:new Date().toISOString()} : createOwnedCard(listing.code));
    state.marketVolume = ((volumeCents ?? 0) + priceCents) / 100;
    state.market.splice(index,1);
    addActivity(`Bought ${cardTitle(cardByCode.get(listing.code))} · ${formatMoney(listing.price)} USDT`, 'Demo market'); save(); render(); toast('Purchased.');
  }
  function cancelListing(listingId) {
    const chainListing=state.market.find(item=>item.id===listingId);
    if(chainListing?.onchain) { cancelOnchainListing(chainListing).catch(error=>toast(error?.shortMessage||error?.message||'On-chain cancellation failed')); return; }
    const index = state.market.findIndex(item => item.id === listingId);
    if (index < 0) return;
    const listing = state.market[index];
    if (listing.seller !== 'You · Local demo listing') return;
    const returnedCard = listing.cardSnapshot || createOwnedCard(listing.code);
    state.market.splice(index,1);
    state.inventory.push(returnedCard);
    addActivity(`Cancelled listing · ${cardTitle(cardByCode.get(returnedCard.code))}`, 'Demo market');
    save(); render(); toast(language==='zh'?'已撤下挂单':'Listing cancelled.');
  }
  function showSellDialog() {
    if (!state.inventory.length) { toast('No cards to sell.'); return; }
    el('sell-card-select').innerHTML = state.inventory.map(item => `<option value="${item.id}">${escapeHtml(cardTitle(cardByCode.get(item.code)))} · ${escapeHtml(rarityGrade(cardByCode.get(item.code).rarity))} · ${item.id.slice(-5)}</option>`).join('');
    el('sell-dialog').showModal();
  }
  function createListing() {
    const id = el('sell-card-select').value, priceInput = el('sell-price').value.trim(), rawPrice = Number(priceInput);
    const index = state.inventory.findIndex(item => item.id === id);
    if (index < 0 || !Number.isFinite(rawPrice) || rawPrice <= 0 || rawPrice > 1_000_000) { toast('Check card and price.'); return; }
    if(onchainEnabled()) {
      const card=state.inventory[index];
      if(!walletAddress||!card.assetId) { toast(language==='zh'?'只能挂售链上NFT':'Only on-chain NFTs can be listed'); return; }
      listOnchainCard(card,priceInput).catch(error=>toast(error?.shortMessage||error?.message||'On-chain listing failed')); return;
    }
    const price = Math.round(rawPrice*100)/100;
    const [card] = state.inventory.splice(index,1);
    state.market.unshift({id:`local-${Date.now()}-${randomInt(1_000_000)}`,code:card.code,cardSnapshot:card,price,seller:'You · Local demo listing',listed:'Just now'});
    addActivity(`Listed ${cardTitle(cardByCode.get(card.code))} · ${formatMoney(price)} USDT`, 'Demo listing'); save(); el('sell-dialog').close(); render(); toast('Listed.');
  }
  async function listOnchainCard(card,rawPrice) {
    if(!marketContract||!walletSigner) throw new Error('Connect wallet on the configured BSC network first');
    const price=window.ethers.parseUnits(String(rawPrice),quoteDecimals);
    if(price<=0n||price>=(1n<<128n)) throw new Error('Listing price is out of range');
    const cardWriter=new window.ethers.Contract(chainConfig.cards,cardAbi,walletSigner);
    await (await cardWriter.approve(chainConfig.market,card.assetId)).wait();
    await (await marketContract.list(card.assetId,price)).wait();
    state.inventory=state.inventory.filter(item=>String(item.assetId)!==String(card.assetId));
    if(!state.hiddenInventoryTokenIds.includes(String(card.assetId))) state.hiddenInventoryTokenIds.push(String(card.assetId));
    state.inactiveMarketTokenIds=state.inactiveMarketTokenIds.filter(id=>String(id)!==String(card.assetId));
    state.market.unshift({id:String(card.assetId),tokenId:String(card.assetId),code:Number(card.code.slice(-3)),price:Number(window.ethers.formatUnits(price,quoteDecimals)),priceRaw:price.toString(),seller:walletAddress,onchain:true,listed:'Just now'});
    save(); render();
    el('sell-dialog').close(); marketScanStatus='idle'; await refreshOnchainState(); await syncOnchainMarketFromChain(true); toast(language==='zh'?'已在链上挂单':'Card listed on-chain');
  }
  async function buyOnchainListing(listing) {
    if(!walletAddress||!quoteContract||!marketContract) throw new Error('Connect wallet on the configured BSC network first');
    const price=listing.priceRaw !== undefined ? BigInt(listing.priceRaw) : window.ethers.parseUnits(String(listing.price),quoteDecimals);
    const allowance=await quoteContract.allowance(walletAddress,chainConfig.market);
    if(allowance<price) await (await quoteContract.approve(chainConfig.market,price)).wait();
    await (await marketContract.buy(listing.tokenId)).wait();
    if(!state.inactiveMarketTokenIds.includes(String(listing.tokenId))) state.inactiveMarketTokenIds.push(String(listing.tokenId));
    const codeNumber=Number(listing.code),edition=Number(await cardContract.editionOfToken(listing.tokenId)),cap=Number(await cardContract.editionCapOfCode(codeNumber));
    state.inventory.push(createOwnedCard(`GC-${String(codeNumber).padStart(3,'0')}`,{assetId:String(listing.tokenId),editionNumber:edition,editionSupply:cap}));
    state.market=state.market.filter(item=>String(item.tokenId)!==String(listing.tokenId));
    save(); render(); marketScanStatus='idle'; await refreshOnchainState(); await syncOnchainMarketFromChain(true); toast(language==='zh'?'购买完成':'Purchase confirmed');
  }
  async function cancelOnchainListing(listing) {
    if(!walletAddress||!marketContract) throw new Error('Connect wallet on the configured BSC network first');
    await (await marketContract.cancel(listing.tokenId)).wait();
    if(!state.inactiveMarketTokenIds.includes(String(listing.tokenId))) state.inactiveMarketTokenIds.push(String(listing.tokenId));
    const codeNumber=Number(listing.code),edition=Number(await cardContract.editionOfToken(listing.tokenId)),cap=Number(await cardContract.editionCapOfCode(codeNumber));
    state.inventory.push(createOwnedCard(`GC-${String(codeNumber).padStart(3,'0')}`,{assetId:String(listing.tokenId),editionNumber:edition,editionSupply:cap}));
    state.market=state.market.filter(item=>String(item.tokenId)!==String(listing.tokenId));
    save(); render(); marketScanStatus='idle'; await refreshOnchainState(); await syncOnchainMarketFromChain(true); toast(language==='zh'?'挂单已撤销':'Listing cancelled');
  }
  function battle() {
    if (state.deck.length < 3) { toast('Select 3 cards.'); return; }
    const cards = state.deck.map(id => cardByCode.get(state.inventory.find(item=>item.id===id).code));
    const power = deckPower();
    const elements = new Set(cards.map(card => card.element)).size;
    const factionBonus = new Set(cards.map(card => card.faction)).size === 3 ? 8 : 0;
    const score = power + elements*8 + factionBonus;
    const victory = score >= 245;
    const result = el('battle-result');
    result.className = `battle-result ${victory?'success':'fail'}`;
    result.textContent = `${language==='zh'?'训练模拟 · ': 'TRAINING · '}${victory?(language==='zh'?'胜利':'CLEARED'):(language==='zh'?'未通过':'DEFEATED')} · Power ${score} · Elements ${elements}/3${factionBonus?' · Faction +8':''}`;
    addActivity(`${victory?'Cleared':'Completed'} Void Echo · ${score} power`, 'Training simulation'); save(); renderProfile();
  }
  function resetDemo() {
    if (!window.confirm('Reset demo?')) return;
    state = freshState(); selectedFusion.clear(); save(); render(); toast('Reset.');
  }

  document.addEventListener('click', event => {
    if (event.target.closest('#lang-zh')) { setLanguage('zh'); return; }
    if (event.target.closest('#lang-en')) { setLanguage('en'); return; }
    if (event.target.closest('#swap-direction')) { toggleSwapDirection(); return; }
    if (event.target.closest('#swap-retry')) { loadSwapPool(); return; }
    if (event.target.closest('#swap-submit')) { submitSwap().catch(error=>{toast(error?.shortMessage||error?.message||'Swap failed');renderSwap();}); return; }
    if (event.target.closest('#physical-claim-open')) { openPhysicalClaim(); return; }
    const previewCard=event.target.closest('[data-preview-card]');
    if(previewCard) { showCardPreview(previewCard.dataset.previewCard); return; }
    if (event.target.closest('[data-refresh-sale-state]')) { if(walletAddress) refreshOnchainState().catch(error=>{saleStateStatus='error';renderShop();toast(error?.shortMessage||error?.message||'Unable to read sale state')}); else loadPublicSaleState(); return; }
    const saleToggle=event.target.closest('[data-sale-toggle]');
    if(saleToggle) {
      if(!walletAddress||!walletSigner||!saleControllerAddress||walletAddress.toLowerCase()!==saleControllerAddress.toLowerCase()) { toast(language==='zh'?'只有部署钱包可以调整销售状态':'Only the deployment wallet can change sale status'); return; }
      saleToggle.disabled=true;
      (async()=>{ await (await packContract.setSaleEnabled(saleToggle.dataset.saleToggle==='true')).wait(); await refreshOnchainState(); toast(language==='zh'?(onchainSaleEnabled?'卡包销售已开放':'卡包销售已关闭'):(onchainSaleEnabled?'Pack sales opened':'Pack sales closed')); })().catch(error=>{saleToggle.disabled=false;toast(error?.shortMessage||error?.message||'Could not change sale status')});
      return;
    }
    if (event.target.closest('#refresh-rewards')) { refreshClaimableRewards().catch(error=>toast(error?.shortMessage||error?.message||'Unable to refresh rewards')); return; }
    if (event.target.closest('[data-retry-market]')) { syncOnchainMarketFromChain(true); return; }
    if (event.target.closest('[data-retry-profile-activity]')) { syncOnchainProfileActivity(); return; }
    if (event.target.closest('#copy-invite')) { const input=el('invite-url'); if(!input) {toast(language==='zh'?'请先连接钱包':'Connect wallet first');return;} input.select(); navigator.clipboard?.writeText(input.value).then(()=>toast(language==='zh'?'邀请链接已复制':'Invite link copied')).catch(()=>{document.execCommand('copy');toast(language==='zh'?'邀请链接已复制':'Invite link copied');}); return; }
    const claimButton=event.target.closest('[data-claim-reward]');
    if(claimButton) { const [token,day]=claimButton.dataset.claimReward.split(':'); claimButton.disabled=true; claimReward(token,Number(day)).catch(error=>{claimButton.disabled=false;toast(error?.shortMessage||error?.message||'Reward claim failed');}); return; }
    const cardAllocationButton=event.target.closest('[data-claim-card-allocation]');
    if(cardAllocationButton) { const tokenId=cardAllocationButton.dataset.claimCardAllocation; cardAllocationButton.disabled=true; (async()=>{const tx=await rewardContract.claimCardAllocation(tokenId);await tx.wait();await refreshOnchainState();await refreshCardAllocationButtons();toast(language==='zh'?'NFT 持有人份额已领取':'NFT holder allocation claimed');})().catch(error=>{cardAllocationButton.disabled=false;toast(error?.shortMessage||error?.message||'Card allocation claim failed')}); return; }
    const viewButton = event.target.closest('[data-view]');
    if (viewButton) { event.preventDefault(); switchView(viewButton.dataset.view); }
    const tierButton = event.target.closest('[data-select-pack]');
    if (tierButton) { selectedPackId = tierButton.dataset.selectPack; packQuantity = 1; renderShop(); }
    const packStep = event.target.closest('[data-pack-step]');
    if (packStep) { packQuantity = Math.max(1,Math.min(10,packQuantity + Number(packStep.dataset.packStep))); renderShop(); }
    if (event.target.closest('[data-mint-selected-pack]')) mintSealedPacks(selectedPackId,packQuantity);
    const sealedPackButton = event.target.closest('[data-open-sealed-pack]');
    if (sealedPackButton) openSealedPack(sealedPackButton.dataset.openSealedPack);
    const refundPackButton = event.target.closest('[data-refund-sealed-pack]');
    if (refundPackButton) refundOnchainPack(refundPackButton.dataset.refundSealedPack).catch(error=>toast(error?.shortMessage||error?.message||'Refund unavailable'));
    const closeButton = event.target.closest('[data-close-dialog]');
    if (closeButton) { const dialog = closeButton.closest('dialog'); if (dialog?.open) { if (dialog.id === 'pack-dialog') { if (packRevealTimer) { clearTimeout(packRevealTimer); packRevealTimer = null; } activePack=null; renderProfile(); } dialog.close(); } }
    const fusionButton = event.target.closest('[data-fusion-card]');
    if (fusionButton) {
      if (selectedFusion.has(fusionButton.dataset.fusionCard)) selectedFusion.delete(fusionButton.dataset.fusionCard);
      else if (selectedFusion.size < 3) selectedFusion.add(fusionButton.dataset.fusionCard);
      else toast('Choose up to three forge materials.');
      renderFusion();
    }
    const marketBuy = event.target.closest('[data-market-buy]');
    if (marketBuy) buyListing(marketBuy.dataset.marketBuy);
    const marketCancel = event.target.closest('[data-market-cancel]');
    if (marketCancel) cancelListing(marketCancel.dataset.marketCancel);
    const deckPick = event.target.closest('[data-deck-card]');
    if (deckPick && state.deck.length < 3 && !state.deck.includes(deckPick.dataset.deckCard)) { state.deck.push(deckPick.dataset.deckCard); save(); renderArena(); }
    const deckRemove = event.target.closest('[data-remove-deck]');
    if (deckRemove) { state.deck = state.deck.filter(id => id !== deckRemove.dataset.removeDeck); save(); renderArena(); }
    const filter = event.target.closest('#catalog-filters [data-rarity]');
    if (filter) { catalogRarity=filter.dataset.rarity; document.querySelectorAll('#catalog-filters button').forEach(button=>button.classList.toggle('selected',button===filter)); renderCollection(); }
    const mfilter = event.target.closest('#market-rarity [data-rarity]');
    if (mfilter) { marketRarity=mfilter.dataset.rarity; document.querySelectorAll('#market-rarity button').forEach(button=>button.classList.toggle('selected',button===mfilter)); renderMarket(); }
    const profileFilter = event.target.closest('#profile-rarity-filters [data-profile-rarity]');
    if (profileFilter) { profileRarity=profileFilter.dataset.profileRarity; renderProfile(); }
    if (event.target.closest('#grant-demo, #footer-grant')) addDemoResources();
    if (event.target.closest('#fuse-button')) fuseCards();
    if (event.target.closest('#sell-card-button')) showSellDialog();
    if (event.target.closest('#confirm-listing')) createListing();
    if (event.target.closest('#battle-button')) battle();
    if (event.target.closest('#reset-demo')) resetDemo();
  });
  el('physical-claim-form').addEventListener('submit',event=>submitPhysicalClaim(event));
  el('pack-dialog').addEventListener('close', () => {
    if (packRevealTimer) { clearTimeout(packRevealTimer); packRevealTimer = null; }
    activePack = null;
    renderProfile();
  });
  el('catalog-search').addEventListener('input', event => { catalogQuery=event.target.value.trim(); renderCollection(); });
  el('swap-amount').addEventListener('input',scheduleSwapQuote);
  el('swap-slippage').addEventListener('change',scheduleSwapQuote);
  el('market-sort').addEventListener('change', event => { marketSort=event.target.value; renderMarket(); });
  el('wallet-connect').addEventListener('click',()=>walletAddress?switchView('profile'):connectWallet());
  el('mobile-menu').addEventListener('click', () => document.querySelector('.main-nav').classList.toggle('open'));
  function observeWalletProvider(provider) {
    if(!provider || typeof provider.on!=='function' || observedWalletProviders.has(provider)) return;
    observedWalletProviders.add(provider);
    provider.on('accountsChanged',async accounts=>{
      walletAddress=accounts?.[0]||''; walletSigner=null; walletProvider=null; walletChainId=null; onchainOwnedCount=null; onchainCardsLoading=false; onchainCardsError=false; rewardRows=[]; referralStats=null;
      state.inventory=[]; state.market=[]; state.sealedPacks=[]; state.packHistory=[]; profileActivityStatus='idle'; referralStats=null;
      if(walletAddress) { walletProvider=new window.ethers.BrowserProvider(provider); walletSigner=await walletProvider.getSigner(); walletChainId=Number((await walletProvider.getNetwork()).chainId); }
      if(onchainEnabled()&&walletAddress) await refreshOnchainState();
      setWalletButton(); render();
    });
    provider.on('chainChanged',async()=>{
      onchainOwnedCount=null; rewardRows=[]; referralStats=null;
      if(walletAddress) { walletProvider=new window.ethers.BrowserProvider(provider); walletSigner=await walletProvider.getSigner(); walletChainId=Number((await walletProvider.getNetwork()).chainId); }
      await refreshOnchainState(); setWalletButton(); render();
    });
  }
  [window.okxwallet, window.ethereum, ...(window.ethereum?.providers||[])].forEach(observeWalletProvider);
  window.addEventListener('eip6963:announceProvider', event=>{
    if(event.detail?.provider) {
      announcedWallets.push(event.detail);
      observeWalletProvider(event.detail.provider);
    }
  });
  window.dispatchEvent(new Event('eip6963:requestProvider'));
  if(onchainEnabled()) {
    document.querySelectorAll('#grant-demo,#footer-grant,#reset-demo').forEach(button=>button.hidden=true);
  }
  document.addEventListener('keydown', event => { if (event.key === 'Escape') document.querySelector('.main-nav').classList.remove('open'); });

  if(onchainEnabled()) { state.usdt=0; state.inventory=[]; state.market=[]; state.marketVolume=0; state.packHistory=[]; state.activity=[]; state.deck=[]; state.sealedPacks=(state.sealedPacks||[]).filter(item=>item.onchain); }
  setWalletButton();
  render();
  const startupView=new URLSearchParams(window.location.search).get('view');
  if(startupView&&el(`view-${startupView}`)) switchView(startupView);
  if(onchainEnabled()) {
    loadPublicSaleState();
    window.setInterval(()=>{if(!document.hidden) loadOpeningBroadcast(true);},90_000);
  }
  document.documentElement.lang=language==='en'?'en':'zh-CN';
  document.title=language==='en'?'BAI TCG · Crypto Genesis':'BAI TCG · 加密创世纪';
  el('lang-zh').classList.toggle('active',language==='zh'); el('lang-en').classList.toggle('active',language==='en');
  el('lang-zh').setAttribute('aria-pressed',String(language==='zh')); el('lang-en').setAttribute('aria-pressed',String(language==='en'));
  localizeTree();
  const languageObserver=new MutationObserver(records=>records.forEach(record=>{
    if(record.type==='characterData') localizeNode(record.target);
    record.addedNodes?.forEach(node=>{ if(node.nodeType===Node.TEXT_NODE) localizeNode(node); else if(node.nodeType===Node.ELEMENT_NODE) localizeTree(node); });
  }));
  languageObserver.observe(document.body,{subtree:true,childList:true,characterData:true});
})();
