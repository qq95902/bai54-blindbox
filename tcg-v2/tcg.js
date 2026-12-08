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
    'GC-015':['星桥织造师','Starbridge Weaver','跨链协同','强化相邻队友的技能效果。','Cross-chain Synergy','Strengthens the abilities of adjacent allies.'],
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
    { id:'starter', name:'First Spark', nameZh:'初火', en:'FIRST SPARK', price:PACK_PRICE_USDT.starter, count:5, batchSize:25000, rarityCounts:{R:23500,SR:1250,S:213,SS:35,SSS:2}, color:'#63cdb7' },
    { id:'bronze', name:'Frontier Kit', nameZh:'前线补给', en:'FRONTIER KIT', price:PACK_PRICE_USDT.bronze, count:5, batchSize:15000, rarityCounts:{R:12900,SR:1650,S:375,SS:68,SSS:7}, color:'#cd8c5a' },
    { id:'gold', name:'Star Forge', nameZh:'星铸', en:'STAR FORGE', price:PACK_PRICE_USDT.gold, count:5, batchSize:7500, rarityCounts:{R:5625,SR:1350,S:412,SS:98,SSS:15}, color:'#f0b90b' },
    { id:'genesis', name:'Genesis Vault', nameZh:'创世宝库', en:'GENESIS VAULT', price:PACK_PRICE_USDT.genesis, count:5, batchSize:2500, rarityCounts:{R:1500,SR:625,S:275,SS:87,SSS:13}, color:'#b88cff' }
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

  const DIVIDEND_CARD = Object.freeze({code:'DIVIDEND-001',name:'神秘分红卡',en:'Mystery Dividend Relic',rarity:'SSS',element:'暗',faction:'创世密藏',skill:'持有此卡可按日快照分享专属 BAI 交易税分红池。',atk:'—',def:'—'});
  const cardByCode = new Map([...CARDS, DIVIDEND_CARD].map(card => [card.code, card]));
  const rarityById = new Map(RARITIES.map(rarity => [rarity.id, rarity]));
  const ELEMENT_EN = Object.freeze({土:'Earth',风:'Wind',光:'Light',水:'Tide',暗:'Void',火:'Flame',冰:'Frost',木:'Verdant'});
  const FACTION_EN = Object.freeze({
    '边境工坊':'Frontier Foundry','远航公会':'Wayfarer Guild','星环守望':'Halo Watch','深蓝议会':'Abyssal Conclave','夜航旅团':'Nightflight Crew','创世议会':'Genesis Council',
    '比特熔炉':'Bitcoin Crucible','以太高庭':'Ethereum Court','金链王庭':'Golden Chain Court','创世密藏':'Genesis Vault','霓虹航线':'Neon Route','银潮联邦':'Silver Tide Federation','蓝穹学会':'Azure Observatory',
    '彗星游乐团':'Comet Carnival','蓝链守序庭':'Cobalt Order','赤雪边军':'Crimson Snow Guard','环轨剧团':'Orbital Theatre','折光秘会':'Prismatic Circle','绿洲议会':'Oasis Assembly',
    '神谕网络':'Oracle Network','账本守望':'Ledger Watch','卡尔达诺议会':'Cardano Council','银光车队':'Silverlight Convoy','雪崩远征队':'Avalanche Expedition','中继议会':'Relay Council','并行舰队':'Parallel Fleet'
  });
  const SKILL_EN = Object.freeze({
    'GC-001':['Vein Sense','Find basic crystal more easily during exploration.'],'GC-002':['Rapid Dispatch','Gives your squad the first move.'],'GC-003':['Glimmer Ward','Blocks one light impact.'],'GC-004':['Tundra Mend','Slowly restores squad durability.'],'GC-005':['Rift Salvage','Recovers extra materials from ruins.'],'GC-006':['Everflame','Slightly boosts allied Flame cards.'],
    'GC-007':['Echo Trace','Reveals a hazard along the next route.'],'GC-008':['Lattice Mark','Deals extra damage to a marked target.'],'GC-009':['Tidal Chorus','Grants a ward to allied Tide cards.'],'GC-010':['Dune Bastion','Raises squad defense on deployment.'],'GC-011':['Shade Step','May evade one incoming attack.'],'GC-012':['Skyward Guidance','Raises attack for allied Wind cards.'],
    'GC-013':['Abyssal Resonance','Shares the impact of one heavy strike.'],'GC-014':['Ruby Riposte','Returns part of damage after being hit.'],'GC-015':['Starbridge Link','Strengthens adjacent card abilities.'],'GC-016':['Void Archive','Copies one triggered squad boost.'],'GC-017':['Entropy Drive','Adds a chain impact to the squad’s first attack.'],'GC-018':['Genesis Core','Balances team energy and amplifies elemental synergy.'],
    'GC-019':['Ember Mint','Gain a small shield after your first attack.'],'GC-020':['Crystal Omen','Reveals one unknown battlefield effect.'],'GC-021':['Chainwall','Shields adjacent allies.'],'GC-022':['Comet Sprint','May claim the first move.'],'GC-023':['Tide Reprise','Restores squad durability when attacked.'],'GC-024':['Star Chart Link','Strengthens defense for allied Light cards.'],
    'GC-025':['Fortune Shift','Counterattacks once after evading.'],'GC-026':['Chain Verdict','Adds chain damage on consecutive hits.'],'GC-027':['Frostline Ambush','Deals extra impact to a controlled target.'],'GC-028':['Orbital Resonance','Charges a random ally each turn.'],'GC-029':['Prism Rewrite','Copies the latest triggered squad ability.'],'GC-030':['Evergreen Anchor','Negates one heavy strike and stabilizes the squad.'],
    'GC-031':['Genesis Shield','Shields the squad once and boosts its opening move.'],'GC-032':['Golden Guard','Negates one heavy strike and raises squad defense.'],'GC-033':['Ether Architecture','Strengthens squad abilities and restores energy.'],'GC-034':['Oracle Link','Copies one triggered squad ability.'],'GC-035':['Comet Rush','Adds a combo strike during consecutive attacks.'],'GC-036':['Ledger Echo','Shares one heavy strike across the squad.'],
    'GC-037':['Epoch Ward','Shields allied Light cards.'],'GC-038':['Halving Force','Raises squad attack after the first strike.'],'GC-039':['Fuel Transfer','Charges the next ally to act.'],'GC-040':['Silver Dispatch','May act first and evade an attack.'],'GC-041':['Validator Formation','Raises squad defense and steadies its formation.'],'GC-042':['Lunar Bounce','Quickly counterattacks after evading.'],'GC-043':['Velocity Finish','Raises the next attack after a hit.'],
    'GC-044':['Data Path','Reveals and suppresses a dangerous target.'],'GC-045':['Avalanche Charge','Deals extra impact to a controlled target.'],'GC-046':['Relay Resonance','Strengthens the elemental effects of adjacent cards.'],'GC-047':['Parallel Drive','Adds chain damage to the squad’s first attack.'],'GC-048':['Stake Ward','Blocks one light impact.'],'GC-049':['Lightchain Salvage','Finds extra forging materials during exploration.'],'GC-050':['Cross-Ledger Pact','Shares one instance of squad damage.'],
    'GC-051':['Gas Armor','Slightly raises squad defense on deployment.'],'GC-052':['Joyful Riposte','May counterattack after evading.'],'GC-053':['Eclipse Step','Improves the chance to evade one attack.'],'GC-054':['Node Harmony','Slightly restores a random ally’s durability.'],'GC-055':['Volcanic Impact','Deals extra damage to a marked target.'],'GC-056':['Starferry Guard','Raises defense for allied Light cards.'],'GC-057':['Keystone Cache','Gains a shield when first attacked.'],'GC-058':['Block Record','Reveals one unknown battlefield effect.'],'GC-059':['Lite Sprint','May claim the first move.'],'GC-060':['Parallel Signal','Boosts the squad’s next ability.']
  });
  const cardTitle = card => {
    const copy = CARD_COPY[card?.code];
    const motif = CRYPTO_MOTIFS.find(item => item.ticker === CARD_CRYPTO_MOTIF[card?.code]);
    const nickname = language === 'zh' ? (copy?.[0] || card?.name || '创世卡牌') : (copy?.[1] || card?.en || card?.code || 'Genesis Card');
    return motif ? `${language === 'zh' ? motif.nameZh : motif.name} · ${nickname}` : nickname;
  };
  const elementTitle = value => language === 'zh' ? (value || '未知') : (ELEMENT_EN[value] || value || 'Unknown');
  const factionTitle = value => language === 'zh' ? (value || '创世') : (FACTION_EN[value] || value || 'Genesis');
  const skillCopy = card => {
    const copy = CARD_COPY[card?.code];
    if (copy) return language === 'zh' ? [copy[2] || '卡牌技能',copy[3] || '暂无技能描述。'] : [copy[4] || 'Card ability',copy[5] || 'No ability description is available.'];
    if (card?.code === 'DIVIDEND-001') return language === 'zh'
      ? ['每日快照分红','按北京时间每日快照及当日分红卡权重，分享专属 BAI 交易税分红池。']
      : ['Daily snapshot share','Shares its dedicated BAI trading-tax dividend pool based on the Beijing-time daily snapshot and eligible relic weight.'];
    const raw = typeof card?.skill === 'string' ? card.skill.trim() : '';
    if (language === 'zh') {
      const parts = raw.split('：');
      return parts.length > 1 ? [parts.shift() || '卡牌技能',parts.join('：') || '暂无技能描述。'] : ['卡牌技能',raw || '暂无技能描述。'];
    }
    return SKILL_EN[card?.code] || ['Card ability',raw || 'No ability description is available.'];
  };
  const rarityName = rarity => language === 'zh' ? (rarity?.labelZh || rarity?.label || '') : (rarity?.label || '');
  const packName = pack => language === 'zh' ? (pack?.nameZh || pack?.name || '') : String(pack?.en || pack?.name || '').replace(/\b[a-z]/g,letter=>letter.toUpperCase());
  const ZH_TEXT = new Map(Object.entries({
    'Main navigation':'主导航','BNB CHAIN · CRYPTO GENESIS':'BNB 链 · 加密创世纪','Language':'语言','Discover':'发现','Card Packs':'卡包','Card Archive':'卡牌图鉴','Forge':'锻造','Not enough BAI':'BAI 余额不足','The current fusion fee is':'本次合成费用','Your balance is':'当前余额','Buy BAI to continue the fusion.':'购买 BAI 后继续合成。','Buy BAI':'购买 BAI','Cancel':'取消','Trading Market':'交易市场','Arena':'竞技场','LOCAL DEMO':'本地演示','Collection':'卡册','Personal Center':'个人中心','Open menu':'打开菜单',
    'ORIGINAL TCG CARD SET':'原创 TCG 卡牌','Explore packs':'浏览卡包','View the archive':'查看图鉴','Cards':'卡牌','Rarity tiers':'稀有度','Pack tiers':'卡包档位','THE FIRST SIGNAL':'初始信号','CRYPTO ROOTS':'加密起源','Crypto Genesis motifs: Bitcoin, Ethereum and BNB Chain':'加密元素：比特币、以太币与 BNB Chain','Crypto':'加密','Genesis':'创世纪','GENESIS':'创世','S01 · GENESIS':'第 01 赛季 · 创世','Size':'显示尺寸','Card size':'卡牌尺寸','Compact':'紧凑','Standard':'标准','HD':'高清','Featured':'精选',
    'Explore all 75 cards, their elements and editions.':'浏览全部 75 张战斗卡牌及其属性与发行信息。','cards collected':'张卡牌已收集','COLLECTOR ARCHIVE · SEASON 01':'收藏图鉴 · 第 01 赛季','Genesis Legendary Collection':'创世传奇典藏','Six original SSS cards from the first BAI TCG collection.':'BAI TCG 首季的六张 SSS 战斗卡牌。','Six SSS battle cards from the first BAI TCG collection.':'BAI TCG 首季的六张 SSS 战斗卡牌。','75 battle-card designs + 1 separate rights card (76 total).':'75 款战斗卡牌 + 1 款独立权益卡（共 76 款）。','75 battle-card designs':'75 款战斗卡牌','50,000 battle-card NFTs':'50,000 张战斗卡牌 NFT','One separate fusion-only rights card, minted only when a fusion succeeds.':'另有一款独立权益卡卡面，合成成功时铸造','A separate rights-card design, minted when a fusion succeeds.':'另有一款独立权益卡卡面，合成成功时铸造','SPECIAL FUSION RELIC':'特殊合成权益卡','Mystery Dividend Relic':'神秘分红卡','A separate rights card · any 3 battle cards can attempt fusion.':'独立权益卡 · 任意 3 张战斗卡均可尝试合成。','Any 3 battle cards can attempt fusion; higher rarity improves the chance.':'任意 3 张战斗卡均可尝试合成，稀有度越高成功率越高。','Daily Beijing-time snapshot · shares its dedicated pool from actual BAI trading-tax dividends.':'每日按北京时间快照 · 分享实际 BAI 交易税分红中的专属奖池。','View rights card':'查看权益卡','FUSION ONLY':'仅限合成','Filter by rarity':'按稀有度筛选','Card layout':'卡牌布局','Coin':'币种','Element':'属性','Series':'系列','Ownership':'持有状态','Sort':'排序','All coins':'全部币种','All elements':'全部属性','All series':'全部系列','All cards':'全部卡牌','Owned':'已拥有','Not owned':'未拥有','Card number':'卡牌编号','ATK: high to low':'ATK 从高到低','DEF: high to low':'DEF 从高到低','Edition: low to high':'发行量从少到多','Grid view':'网格视图','List view':'列表视图','All':'全部','Search name, ID or element':'搜索名称、编号或属性',
    'Choose a pack tier':'选择卡包档位','All':'全部','Collected':'已收集','Search name, ID or element':'搜索名称、编号或属性','Select any 3 cards':'任意选择 3 张卡牌','Select 3 cards':'选择 3 张卡牌','Any 3 cards':'任意 3 张卡牌','Any 3 battle cards':'任意 3 张战斗卡','Any 3 battle cards can attempt fusion':'任意 3 张战斗卡均可尝试合成分红卡','Start fusion':'开始合成','Pay $10 worth of BAI · VRF fusion':'支付等值 10 美元的 BAI · VRF 随机合成','Mystery Dividend Relic · any 3 battle cards · $10 in BAI':'神秘分红卡 · 任意 3 张战斗卡 · 支付等值 10 美元的 BAI','Attempt relic fusion':'尝试合成分红卡','Attempt fusion · $10 in BAI':'支付等值 10 美元的 BAI 并尝试合成','BAI price (USD)':'BAI 美元价格','Update price':'更新价格','Sell':'出售','Market':'交易市场','Token Swap':'代币交易','SWAP TOKENS':'代币兑换','You pay':'支付','You receive (estimated)':'预计收到','Minimum received':'最低到账','BAI transfer tax':'BAI 转账税','Route':'交易路由','Slippage':'滑点','Quote unavailable':'当前无法报价','Connect wallet':'连接钱包','Connect Wallet':'连接钱包','Switch network':'切换网络','Switch buy and sell':'切换买入与卖出','Enter amount':'输入金额','Approve token':'授权代币','Confirm swap':'确认兑换','Transaction pending':'交易处理中','Swap complete':'兑换完成','No balance':'余额不足','VOLUME':'成交额','All tiers':'全部等级','Sort by price':'价格排序','Price: low to high':'价格从低到高','Price: high to low':'价格从高到低','My Collection':'个人中心','My cards':'我的卡牌','BAI balance':'BAI 代币余额','Card archive':'卡牌图鉴','Team':'团队','Copy invite':'复制邀请链接','Pending openings':'待开包','Opening history':'开包记录','Activity':'动态','Close':'关闭','Sell a card':'出售卡牌','Card':'卡牌','Price':'价格','List':'挂单','Whitepaper':'白皮书',
    'DEMO BALANCE':'演示余额','QUANTITY':'数量','Get pack':'开包','Sold out':'已售罄','Insufficient balance':'余额不足','BATCH':'批次','LEFT':'剩余','Common':'普通','Rare':'稀有','Super Rare':'超稀有','Epic':'史诗','Legendary':'传说','No cards match this search.':'没有符合条件的卡牌。','No cards':'暂无卡牌','No listings':'暂无挂单','No packs':'暂无卡包','No openings':'暂无开包记录','No activity':'暂无动态','Rewards':'奖励','Refresh':'刷新','Balance —':'余额 —','FORGE':'锻造','BAI TCG · COLLECTOR SERVICE':'BAI TCG · 收藏服务','LIVE ON-CHAIN PULLS':'实时链上开卡','SQUAD POWER':'队伍战力','Whitepaper':'白皮书','Opening history':'开包记录','CURRENT BATCH':'当前批次','75 card designs':'75 款卡牌','10,000 packs':'10,000 个卡包','50,000 cards':'50,000 张卡牌','Limited editions':'限量发行','Rarity tiers':'稀有等级','MAX ':'限量 ',
    'Claim physical card':'领取实体卡','Physical card claim':'实体卡牌申领','Choose an on-chain card you currently own and submit delivery details. Your signature verifies ownership only; it does not send a blockchain transaction.':'选择你当前持有的链上卡牌并提交收件信息。签名仅用于验证归属，不会发送链上交易。','Recipient name':'收件人','Phone':'联系电话','Country or region':'国家 / 地区','State or province':'省 / 州','City':'城市','Postal code':'邮政编码','Street address':'详细地址','Address line 2 (optional)':'地址补充（选填）','Delivery note (optional)':'配送备注（选填）','I agree to use my delivery details for this card claim and shipment. The address is encrypted in the project database and is never written to the blockchain.':'我同意将收件信息用于实体卡申领和配送。地址会在项目数据库中加密保存，不会写入区块链。','This registers a claim request. Inventory, delivery regions, fees, and shipping dates will be confirmed after review.':'本表单仅登记申领申请。实体卡库存、配送范围、费用及发货时间将在审核后确认。','Sign and submit request':'签名并提交申请','Signing request…':'等待钱包签名…','Submitting claim…':'正在提交申请…','Physical card claim received':'实体卡申领已登记','Claim reference':'申请编号','Request received. Keep this reference for follow-up.':'申请已收到，请保存编号以便后续查询。','Connect your wallet before requesting a physical card.':'请先连接钱包再申请实体卡。','Only cards minted on the configured chain can be claimed.':'仅支持申领当前链上铸造的卡牌。','No on-chain cards are available to claim.':'当前没有可申领的链上卡牌。','Shipping service is not configured yet. Please try again later.':'实体卡申领服务尚未配置，请稍后再试。','This card has already been claimed.':'这张卡牌已提交过申领。','The connected wallet does not own this card.':'当前钱包不持有这张卡牌。','Invalid shipping details. Check all required fields.':'收件信息不完整，请检查必填项目。','Could not verify wallet ownership. Try again later.':'无法验证钱包归属，请稍后重试。','Could not submit the request. Try again later.':'提交失败，请稍后重试。','Preview forge':'锻造预览',
    'Selected':'已选择','Cards':'张卡牌','Demo balance':'演示余额','Unique':'不同卡牌','card':'张卡','cards':'张卡','Open':'开启','Remove':'移除','Add to squad':'编入队伍','Select card':'选择卡牌','Squad':'队伍','Enemy':'敌方','Void Echo':'虚空回响','SQUAD POWER':'队伍战力','Battle':'开始战斗','CLEARED':'胜利','DEFEATED':'失败','Elements':'属性','Faction':'阵营','CURRENT BATCH':'当前批次','BATCH':'批次','LEFT':'剩余',
    'GENESIS':'创世','GENESIS VAULT':'创世宝库','FIRST SPARK':'初火','FRONTIER KIT':'前线补给','STAR FORGE':'星铸','SEASON 01':'第 01 赛季','ORIGINAL CARD SET':'原创卡牌','CRYPTO GENESIS':'加密创世纪','BAI · GENESIS':'BAI · 创世','BAI TCG · CRYPTO GENESIS':'BAI TCG · 加密创世纪','BITCOIN':'比特币','BITCOIN · FIRE ELEMENT':'比特币 · 火属性','NOVA FORGE':'新星铸造','ETHER':'以太币','ETHEREUM':'以太坊','BNB CHAIN':'BNB Chain','FIRE ELEMENT':'火属性','GENESIS SSS':'创世 SSS','THE FIRST SIGNAL':'初始信号','Rarity':'稀有度','Legendary':'传说','JUST NOW':'刚刚','Just now':'刚刚','Buy':'购买','Sell':'出售','＋ Sell':'＋ 出售','Remove ×':'移出队伍 ×','Opening…':'开包中…','Pack opened':'卡包已开启','GENESIS PACK':'创世卡包','SEALED · SEASON 01':'已封装 · 第 01 赛季','Battle':'开始战斗','Open':'开启','Select card':'选择卡牌','Select 3 cards.':'请选择 3 张卡牌。','LOCAL DEMO':'本地演示','BNB CHAIN · CRYPTO GENESIS':'BNB 链 · 加密创世纪',
    'Reset demo?':'确定重置本地演示吗？','Demo loaded.':'演示数据已载入。','Reset.':'已重置。','Purchased.':'购买成功。','Listed.':'已挂单。','Sold':'已出售','No cards to sell.':'暂无可出售的卡牌。','Check card and price.':'请检查卡牌和价格。','SSS is the top tier.':'SSS 已是最高等级。','Choose up to three forge materials.':'最多选择 3 张锻造材料。','Batch sold out.':'本批次已售罄。','Pack opened':'已开包','Card forge':'卡牌锻造','Demo market':'演示交易市场','Demo listing':'演示挂单','Sealed pack':'未开启卡包','Demo collection':'演示卡册'
  }));
  for (const [en, zh] of Object.entries({
    "COLLECTOR'S SELECTION":"收藏精选", "Genesis cards":"创世卡牌", "Featured pieces from the current card archive.":"从当前卡牌图鉴中精选。", "View all cards":"查看全部卡牌",
    'Card detail':'卡牌详情','Full screen':'全屏查看','Series':'系列','Edition limit':'发行限量','NFT ownership':'NFT 持有状态','Owned on-chain':'链上持有','Not held on-chain':'未持有链上 NFT'
  })) ZH_TEXT.set(en, zh);
  for (const card of CARDS) {
    const motif=CRYPTO_MOTIFS.find(item=>item.ticker===CARD_CRYPTO_MOTIF[card.code]);
    if (motif) {
      const nickname=String(card.en).toLowerCase().replace(/\b[a-z]/g,letter=>letter.toUpperCase());
      ZH_TEXT.set(`${motif.name} · ${nickname}`,`${motif.nameZh} · ${card.name}`);
    }
  }
  const originalText = new WeakMap(), originalAttrs = new WeakMap();
  function translateText(value) {
    if (language === 'en') return value;
    const trimmed = value.trim();
    if (ZH_TEXT.has(trimmed)) return value.replace(trimmed, ZH_TEXT.get(trimmed));
    let match = trimmed.match(/^Selected (\d+) \/ 3$/); if (match) return value.replace(trimmed, `已选 ${match[1]} / 3`);
    match = trimmed.match(/^(\d+) \/ 75$/); if (match) return value.replace(trimmed, `${match[1]} / 75`);
    match = trimmed.match(/^(\d+) cards?$/); if (match) return value.replace(trimmed, `${match[1]} 张卡牌`);
    match = trimmed.match(/^Opened (.+) · (\d+) cards$/); if (match) { const pack=PACKS.find(item=>item.en.toLowerCase()===match[1].toLowerCase()); return value.replace(trimmed, `已开启 ${pack?packName(pack):match[1]} · ${match[2]} 张卡牌`); }
    match = trimmed.match(/^(\d+) (.+) demo packs? created$/); if (match) { const pack=PACKS.find(item=>item.en.toLowerCase()===match[2].toLowerCase()); return value.replace(trimmed, `新增 ${pack?packName(pack):match[2]} 卡包 ×${match[1]}`); }
    match = trimmed.match(/^(\d+) packs? added\.$/); if (match) return value.replace(trimmed, `已添加 ${match[1]} 个卡包。`);
    match = trimmed.match(/^Loaded (\d+) demo cards and ([\d,.]+) Demo USDT$/); if (match) return value.replace(trimmed, `已载入 ${match[1]} 张演示卡牌和 ${match[2]} 演示 USDT`);
    match = trimmed.match(/^BATCH S01 · (\d+) LEFT$/); if (match) return value.replace(trimmed, `批次 S01 · 剩余 ${match[1]}`);
    let result=trimmed;
    for(const [en,zh] of ZH_TEXT) if(result.includes(en)) result=result.split(en).join(zh);
    match=result.match(/^Forged (.+) ×3 → (.+)$/); if(match) result=`锻造：${match[1]} ×3 → ${match[2]}`;
    match=result.match(/^(Bought|Sold|Listed) (.+) · ([\d,.]+) USDT$/); if(match) result=`${({Bought:'已购买',Sold:'已出售',Listed:'已挂单'})[match[1]]} ${match[2]} · ${match[3]} USDT`;
    return value.replace(trimmed,result);
  }
  function localizeNode(node) {
    if (!node || node.nodeType !== Node.TEXT_NODE || node.parentElement?.closest('script,style,canvas,#wallet-connect')) return;
    if (!originalText.has(node)) originalText.set(node,node.nodeValue);
    const source = originalText.get(node), next = language === 'en' ? source : translateText(source);
    if (node.nodeValue !== next) node.nodeValue = next;
  }
  function localizeTree(root=document.body) {
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT); let node;
    while(node=walker.nextNode()) localizeNode(node);
    const attrs=[...(root.matches?.('[placeholder],[aria-label],[title]')?[root]:[]),...(root.querySelectorAll?.('[placeholder],[aria-label],[title]')||[])].filter(element=>!element.closest('#wallet-connect'));
    attrs.forEach(element=>{
      if(!originalAttrs.has(element)) originalAttrs.set(element,{});
      const saved=originalAttrs.get(element);
      for(const attr of ['placeholder','aria-label','title']) if(element.hasAttribute(attr)) {
        saved[attr] ??= element.getAttribute(attr);
        const source=saved[attr], next=language==='en'?source:translateText(source);
        if(element.getAttribute(attr)!==next) element.setAttribute(attr,next);
      }
    });
  }
  function setLanguage(next) {
    language=next==='en'?'en':'zh';
    // Rebuild native <select> options on every language change.
    catalogFilterOptionsLanguage='';
    try { localStorage.setItem(LANG_KEY,language); } catch {}
    document.documentElement.lang=language==='en'?'en':'zh-CN';
    document.title=language==='en'?'BAI TCG · Crypto Genesis':'BAI TCG · 加密创世纪';
    document.querySelector('meta[name="description"]')?.setAttribute('content',language==='en'?'BAI TCG: Crypto Genesis — 75 original cards, four pack tiers, collecting, and on-chain trading.':'BAI TCG：加密创世纪，75 款原创卡牌、四档卡包、收藏与链上交易。');
    el('lang-zh')?.classList.toggle('active',language==='zh'); el('lang-en')?.classList.toggle('active',language==='en');
    el('lang-zh')?.setAttribute('aria-pressed',String(language==='zh')); el('lang-en')?.setAttribute('aria-pressed',String(language==='en'));
    render(); setWalletButton(); localizeTree();
  }
  const el = id => document.getElementById(id);
  const chainConfig = window.BAI_TCG_CONFIG || Object.freeze({chainId:null,chainName:'Local Demo',rpcUrls:[],explorerUrl:'',apiUrl:''});
  const localDemoHost = /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);
  const saleControlEnabled = chainConfig.saleControlEnabled === true;
  const quoteTokenSymbol = () => Number(chainConfig.chainId) === 97 ? 'tUSDT' : 'USDT';
  const zeroAddress = '0x0000000000000000000000000000000000000000';
  const packAbi = [
    'function buyPacks(uint8 tier,uint8 quantity,address inviter) returns (uint256 requestId)',
    'function saleEnabled() view returns (bool)',
    'function saleController() view returns (address)',
    'function setSaleEnabled(bool enabled)',
    'function packPrice(uint256 tier) view returns (uint256)',
    'function packsRemaining(uint256 tier) view returns (uint16)',
    'function currentCardOdds(uint8 tier) view returns (uint256[5])',
    'function remainingRarity(uint8 tier,uint8 rarity) view returns (uint16)',
    'function inviterOf(address buyer) view returns (address)',
    'function requestTime(uint256 requestId) view returns (uint64)',
    'function requestPaid(uint256 requestId) view returns (uint256)',
    'function requestBuyer(uint256 requestId) view returns (address)',
    'function requestTier(uint256 requestId) view returns (uint8)',
    'function requestFulfilled(uint256 requestId) view returns (bool)',
    'function purchaseSettled(uint256 requestId) view returns (bool)',
    'function requestQuantity(uint256 requestId) view returns (uint8)',
    'function packOpened(uint256 requestId,uint8 packIndex) view returns (bool)',
    'function requestPackTokenId(uint256 requestId) view returns (uint256)',
    'function openPack(uint256 requestId,uint8 packIndex) returns (uint256[5] tokenIds)',
    'function purchaseRewardsFunded() view returns (bool)',
    'function purchaseRewardForAmount(uint256 usdtAmount) view returns (uint256)',
    'function maxGrossPackRevenue() view returns (uint256)',
    'function refundExpired(uint256 requestId)',
    'event PackPurchased(address indexed buyer,uint256 indexed requestId,uint8 tier,uint8 quantity,uint256 totalPaid,address inviter)',
    'event PackOpened(address indexed buyer,uint256 indexed requestId,uint8 packIndex,uint256[5] tokenIds)',
    'event PackRefunded(address indexed buyer,uint256 indexed requestId,uint8 tier,uint8 quantity,uint256 amount)'
  ];
  const packNftAbi = [
    'function ownerOf(uint256 tokenId) view returns (address)',
    'function nextPackId() view returns (uint256)',
    'function requestOfPack(uint256 tokenId) view returns (uint256)',
    'function tierOfPack(uint256 tokenId) view returns (uint8)',
    'function transferable(uint256 tokenId) view returns (bool)',
    'event PackMinted(address indexed buyer,uint256 indexed requestId,uint256 indexed packId,uint8 tier)',
    'event Transfer(address indexed from,address indexed to,uint256 indexed tokenId)',
    'event PackConsumed(uint256 indexed requestId,uint256 indexed packId,address indexed opener)'
  ];
  const cardAbi = [
    'function balanceOf(address owner) view returns (uint256)',
    'function ownerOf(uint256 tokenId) view returns (address)',
    'event Transfer(address indexed from,address indexed to,uint256 indexed tokenId)',
    'function approve(address to,uint256 tokenId)',
    'function codeOfToken(uint256 tokenId) view returns (uint8)',
    'function editionOfToken(uint256 tokenId) view returns (uint16)',
    'function editionCapOfCode(uint8 code) view returns (uint16)',
    'function nextTokenId() view returns (uint256)',
    'function rarityOfCode(uint8 code) view returns (uint8)',
    'event CardMinted(address indexed to,uint256 indexed tokenId,uint8 indexed code,uint8 rarity,uint16 edition,uint16 cap)',
    'function getPastEligibleWeight(address,uint64,uint8) view returns (uint64)',
    'function getPastTotalWeight(uint64,uint8) view returns (uint64)'
  ];
  const marketAbi = [
    'function list(uint256 tokenId,uint128 price)',
    'function cancel(uint256 tokenId)',
    'function buy(uint256 tokenId)',
    'function listings(uint256 tokenId) view returns(address seller,uint128 price,bool active)',
    'event Listed(uint256 indexed tokenId,address indexed seller,uint256 price)',
    'event ListingCancelled(uint256 indexed tokenId)',
    'event Sold(uint256 indexed tokenId,address indexed seller,address indexed buyer,uint256 price,uint256 fee)'
  ];
  const rewardsAbi = [
    'function claimable(uint64 dayId,address rewardToken,address account) view returns(uint256)',
    'function claim(uint64 dayId,address rewardToken) returns(uint256)',
    'function baiToken() view returns(address)',
    'function quoteToken() view returns(address)',
    'event RewardNotified(address indexed token,uint64 indexed dayId,uint256 amount)',
    'event DividendCardRewardNotified(uint64 indexed dayId,uint256 amount)'
  ];
  const fusionAbi = ['function requestFusion(uint256[3] tokenIds) returns(uint256 requestId)','function fusionFeeBai() view returns(uint256)','function fusionChanceBps(uint256[3] tokenIds) view returns(uint16)','function fusionRequests(uint256 requestId) view returns(address requester,uint256 feeAmount,uint64 requestedAt,uint16 chanceBps,bool fulfilled)','function setBaiPriceUsdE18(uint256 newPriceUsdE18)','function baiPriceUsdE18() view returns(uint256)','function owner() view returns(address)','function refundExpired(uint256 requestId)','event FusionRequested(address indexed owner,uint256 indexed requestId,uint256 feeAmount,uint16 chanceBps,uint256[3] cardTokenIds)','event FusionResolved(address indexed owner,uint256 indexed requestId,bool success,uint256 relicTokenId,uint16 chanceBps)','event FusionRefunded(address indexed owner,uint256 indexed requestId,uint256 feeAmount)'];
  const dividendCardAbi = ['function balanceOf(address owner) view returns(uint256)','function ownerOf(uint256 tokenId) view returns(address)','function tokenURI(uint256 tokenId) view returns(string)','function nextTokenId() view returns(uint256)','event DividendCardMinted(address indexed recipient,uint256 indexed tokenId)','event Transfer(address indexed from,address indexed to,uint256 indexed tokenId)'];
  const quoteAbi = ['function decimals() view returns(uint8)','function balanceOf(address) view returns(uint256)','function allowance(address,address) view returns(uint256)','function approve(address,uint256) returns(bool)'];
  const swapTokenAbi = [...quoteAbi,'function buyTaxBps() view returns(uint16)','function sellTaxBps() view returns(uint16)','function dexFactory() view returns(address)','function quoteToken() view returns(address)'];
  const swapFactoryAbi = ['function getPair(address,address) view returns(address)'];
  const swapRouterAbi = ['function factory() view returns(address)','function getAmountsOut(uint256,address[]) view returns(uint256[])','function swapExactTokensForTokensSupportingFeeOnTransferTokens(uint256,uint256,address[],address,uint256)'];
  const configuredAddress = value => Boolean(window.ethers?.isAddress(value) && value !== zeroAddress);
  const onchainEnabled = () => ['purchase-dividends-v1','purchase-dividends-v2-random-fusion'].includes(chainConfig.economicsVersion) && ['quoteToken','cards','market','packSale','packNFT','token','vault','dividendCard','fusion'].every(key=>configuredAddress(chainConfig[key]));
  const fusionV2Enabled = () => chainConfig.economicsVersion==='purchase-dividends-v2-random-fusion';
  const productionChainUnavailable = !onchainEnabled() && !localDemoHost;
  let walletProvider = null, publicProvider = null, readRpcFallbacks = [], readRpcProviders = [], readRpcIndex = 0, walletSigner = null, walletAddress = '', walletChainId = null, onchainOwnedCount = null, onchainCardsLoading = false, onchainCardsError = false, packContract = null, packNftContract = null, cardContract = null, quoteContract = null, baiContract = null, fusionContract = null, dividendCardContract = null, packReader = null, packNftReader = null, cardReader = null, marketReader = null, quoteReader = null;
  const announcedWallets = [];
  const observedWalletProviders = new WeakSet();
  function getInjectedWallet() {
    const ethereum = window.ethereum;
    const candidates = [window.okxwallet, ...(ethereum?.providers || []), ethereum, ...announcedWallets.map(item=>item.provider)]
      .filter(provider=>provider && typeof provider.request === 'function');
    const okxProvider = announcedWallets.find(item=>/okx|okex/i.test(`${item.info?.name||''} ${item.info?.rdns||''}`))?.provider;
    return candidates.find(provider=>provider.isOkxWallet || provider.isOKXWallet || provider.isOkxWallet === true || provider===okxProvider)
      || candidates.find(provider=>provider === window.okxwallet)
      || candidates[0]
      || null;
  }
  let quoteDecimals = 18, onchainRemaining = null, onchainRarityRemaining = null, onchainOdds = null, onchainPrices = null, onchainMaxGrossPackRevenue = null;
  let swapDirection='buy', swapPoolState='loading', swapPoolAddress='', swapQuoteRaw=null, swapQuoteInput='', swapQuoteSeq=0, swapQuoteTimer=null, swapBalances={bai:null,quote:null}, swapBuyTaxBps=Number(chainConfig.buyTaxBps??300), swapSellTaxBps=Number(chainConfig.sellTaxBps??500), swapLastTx='', swapPending=false;
  let saleStateStatus = 'loading', saleStateError = '', onchainSaleEnabled = false, saleControllerAddress = '';
  function bindReadProvider(provider,index=readRpcProviders.indexOf(provider)) {
    if(!provider) return;
    publicProvider=provider;
    if(index>=0) { readRpcIndex=index; readRpcFallbacks=readRpcProviders.filter((_,i)=>i!==index); }
    packReader=new window.ethers.Contract(chainConfig.packSale,packAbi,provider);
    packNftReader=new window.ethers.Contract(chainConfig.packNFT,packNftAbi,provider);
    cardReader=new window.ethers.Contract(chainConfig.cards,cardAbi,provider);
    dividendCardContract=new window.ethers.Contract(chainConfig.dividendCard,dividendCardAbi,provider);
    marketReader=new window.ethers.Contract(chainConfig.market,marketAbi,provider);
    quoteReader=new window.ethers.Contract(chainConfig.quoteToken,quoteAbi,provider);
  }
  let readCallsInFlight=0, readCallWaiters=[];
  const withReadTimeout = (promise, label, timeoutMs=9000) => Promise.race([
    promise,
    new Promise((_,reject)=>setTimeout(()=>reject(new Error(`${label}: read timed out after ${timeoutMs}ms`)),timeoutMs))
  ]);
  async function acquireReadSlot() { if(readCallsInFlight>=4) await new Promise(resolve=>readCallWaiters.push(resolve)); readCallsInFlight++; }
  function releaseReadSlot() { readCallsInFlight--; readCallWaiters.shift()?.(); }
  const readSaleCall = async(label,read) => {
    await acquireReadSlot();
    try {
      let lastError;
      const maxAttempts=Math.max(1,readRpcProviders.length);
      for(let attempt=0;attempt<maxAttempts;attempt++) {
        try { return await read(); }
        catch(error) {
          lastError=error;
          const message=String(error?.shortMessage||error?.reason||error?.message||error).toLowerCase();
          const retryable=/retry limit|rate.?limit|too many|429|network|timeout|fetch|502|503|504|missing response|server error|exceeded maximum/.test(message);
          if(!retryable||attempt+1>=maxAttempts||!readRpcProviders.length) break;
          const nextIndex=(readRpcIndex+1)%readRpcProviders.length;
          bindReadProvider(readRpcProviders[nextIndex],nextIndex);
          await new Promise(resolve=>setTimeout(resolve,250*(attempt+1)));
        }
      }
      const detail=lastError?.shortMessage||lastError?.reason||lastError?.message||String(lastError);
      throw new Error(`${label}: ${detail}`);
    } finally { releaseReadSlot(); }
  };
  async function readBlockNumber() {
    let lastError;
    const sources=[...readRpcProviders];
    if(walletProvider&&!sources.includes(walletProvider)) sources.push(walletProvider);
    for(let attempt=0;attempt<Math.max(1,sources.length);attempt++) {
      try { return await withReadTimeout(publicProvider.getBlockNumber(),`RPC ${readRpcIndex+1}`,9000); }
      catch(error) {
        lastError=error;
        if(!sources.length||attempt+1>=sources.length) break;
        const nextIndex=(readRpcIndex+1)%readRpcProviders.length;
        const nextProvider=sources[(attempt+1)%sources.length];
        bindReadProvider(nextProvider,readRpcProviders.indexOf(nextProvider));
      }
    }
    throw lastError||new Error('No working read-only RPC provider');
  }
  let rewardContract = null, rewardRows = [], referralStats = null;
  let marketScanStatus='idle', marketScanError='', marketVolumeAvailable=!onchainEnabled(), profileActivityStatus='idle', profileActivityError='', profileActivityPromise=null;
  let openingBroadcasts=[], openingBroadcastStatus='idle', openingBroadcastPromise=null, openingBroadcastLastBlock=0;
  async function queryFilterChunks(contract, filter, startBlock, endBlock, chunkSize=20000) {
    const result=[];
    async function queryRange(from,to) {
      let error=null;
      const providers=[...readRpcProviders];
      if(walletProvider&&!providers.includes(walletProvider)) providers.push(walletProvider);
      const sources=[contract,...providers.filter(provider=>provider!==publicProvider).map(provider=>contract.connect(provider))];
      const reasonOf=caught=>{
        let extra='';
        try { extra=JSON.stringify({code:caught?.code,info:caught?.info,cause:caught?.cause?.message}); } catch {}
        return `${caught?.shortMessage||''} ${caught?.message||''} ${extra}`.toLowerCase();
      };
      const canRetry=message=>/rate.?limit|too many|query returned|response size|more than|429|-32005|block range|limit exceeded|missing response|could not coalesce|unknown error|server error|timeout|network|connection|fetch|retry limit|request failed/.test(message);
      const canSplit=message=>/rate.?limit|too many|query returned|response size|more than|429|-32005|block range|limit exceeded|missing response|could not coalesce|unknown error|server error/.test(message);
      for(const source of sources) {
        for(let attempt=0;attempt<2;attempt++) {
          try { result.push(...await withReadTimeout(source.queryFilter(filter,from,to),`Event query ${from}-${to}`,9000)); return; }
          catch(caught) {
            error=caught;
            const message=reasonOf(caught);
            if(!canRetry(message)) break;
            if(attempt<2) await new Promise(resolve=>setTimeout(resolve,250*(attempt+1)));
          }
        }
      }
      const finalMessage=reasonOf(error||new Error('Unknown queryFilter error'));
      if(canSplit(finalMessage)&&to-from>8) {
        const middle=Math.floor((from+to)/2);
        await queryRange(from,middle);
        await queryRange(middle+1,to);
        return;
      }
      throw error||new Error(`Could not read event blocks ${from}-${to}`);
    }
    const ranges=[];
    for(let from=startBlock;from<=endBlock;from+=chunkSize) ranges.push([from,Math.min(from+chunkSize-1,endBlock)]);
    for(let index=0;index<ranges.length;index+=3) await Promise.all(ranges.slice(index,index+3).map(([from,to])=>queryRange(from,to)));
    return result;
  }
  function renderOpeningBroadcast() {
    const root=el('opening-broadcast'), track=el('opening-broadcast-track');
    if(!root||!track) return;
    if(!onchainEnabled()) { root.hidden=true; return; }
    const title=el('opening-broadcast-title');
    title.textContent=language==='zh'?'开卡播报':'OPENING FEED';
    root.setAttribute('aria-label',language==='zh'?'最近的链上开卡记录':'Recent on-chain card openings');
    const cards=openingBroadcasts.flatMap(opening=>opening.cards.map(card=>({buyer:opening.buyer,card})));
    const entries=cards.map(item=>{
      const address=`${item.buyer.slice(0,6)}…${item.buyer.slice(-4)}`;
      const source=language==='zh'?'开包':'PACK OPENED';
      return `<article class="opening-broadcast-card"><div class="opening-broadcast-card-source"><span class="opening-live-dot"></span><span>${source}</span><b>${escapeHtml(address)}</b><small>#${escapeHtml(item.card.assetId)}</small></div>${cardMarkup(item.card)}</article>`;
    }).join('');
    if(!entries) {
      track.classList.add('is-empty');
      const message=openingBroadcastStatus==='loading'?(language==='zh'?'正在同步链上开包…':'Syncing on-chain openings…'):openingBroadcastStatus==='error'?(language==='zh'?'链上播报暂不可用':'On-chain feed unavailable'):(language==='zh'?'等待链上开包记录':'Waiting for on-chain openings');
      track.innerHTML='';
      root.classList.add('is-compact-empty');
      const status=root.querySelector('.opening-broadcast-label small');
      if(status) status.textContent=message;
      root.hidden=false;
      return;
    }
    root.classList.remove('is-compact-empty');
    const status=root.querySelector('.opening-broadcast-label small');
    if(status) status.textContent='LIVE ON-CHAIN PULLS';
    track.classList.remove('is-empty');
    const copies=Math.max(1,Math.ceil((window.innerWidth+228)/(cards.length*246)));
    const sequence=entries.repeat(copies);
    track.innerHTML=`<div class="opening-broadcast-group">${sequence}</div><div class="opening-broadcast-group" aria-hidden="true">${sequence}</div>`;
    root.hidden=false;
  }
  async function loadOpeningBroadcast(force=false) {
    if(!onchainEnabled()||!publicProvider||!packContract||!cardContract) return;
    if(openingBroadcastPromise) return openingBroadcastPromise;
    if(!force&&openingBroadcastStatus==='ready') return;
    openingBroadcastStatus='loading'; renderOpeningBroadcast();
    openingBroadcastPromise=(async()=>{
      const latest=await readBlockNumber();
      const deployment=Number(chainConfig.packSaleDeploymentBlock||0);
      const from=openingBroadcastLastBlock?openingBroadcastLastBlock+1:Math.max(deployment,latest-25000);
      if(!deployment||from>latest) { openingBroadcastStatus='ready'; return; }
      const packSource=packReader||packContract, cardSource=cardReader||cardContract;
      const opens=await queryFilterChunks(packSource,packSource.filters.PackOpened(),from,latest);
      if(!opens.length) { openingBroadcastLastBlock=latest; openingBroadcastStatus='ready'; return; }
      const minted=await queryFilterChunks(cardSource,cardSource.filters.CardMinted(),from,latest);
      const cardsByToken=new Map(minted.map(event=>[String(event.args.tokenId),event]));
      const fresh=opens.map(event=>{
        const tokenIds=Array.from(event.args.tokenIds||[],String);
        const cards=tokenIds.map(tokenId=>{
          const mint=cardsByToken.get(tokenId);
          const card=mint&&cardByCode.get(`GC-${String(Number(mint.args.code)).padStart(3,'0')}`);
          return card?{...card,assetId:tokenId,editionNumber:Number(mint.args.edition),editionSupply:Number(mint.args.cap)}:null;
        }).filter(Boolean);
        if(cards.length!==5) return null;
        return {id:`${event.transactionHash}:${event.index??event.logIndex??0}`,buyer:String(event.args.buyer),cards,blockNumber:Number(event.blockNumber),transactionIndex:Number(event.transactionIndex||0)};
      }).filter(Boolean);
      const recentIds=new Set(openingBroadcasts.map(item=>item.id));
      openingBroadcasts=[...fresh.filter(item=>!recentIds.has(item.id)),...openingBroadcasts].sort((a,b)=>b.blockNumber-a.blockNumber||b.transactionIndex-a.transactionIndex).slice(0,4);
      openingBroadcastLastBlock=latest;
      openingBroadcastStatus='ready';
    })().catch(error=>{
      openingBroadcastStatus='error';
      console.warn('On-chain opening feed unavailable',error);
    }).finally(()=>{openingBroadcastPromise=null;renderOpeningBroadcast();});
    return openingBroadcastPromise;
  }
  function setWalletButton() {
    const button=el('wallet-connect'); if(!button) return;
    button.disabled=productionChainUnavailable&&!walletAddress;
    button.hidden=productionChainUnavailable&&!walletAddress;
    button.dataset.connected=String(Boolean(walletAddress));
    button.textContent=walletAddress?`${walletAddress.slice(0,6)}…${walletAddress.slice(-4)}`:(language==='zh'?'连接钱包':'Connect Wallet');
    button.title=walletAddress?walletAddress:'';
    button.setAttribute('aria-label',walletAddress?(language==='zh'?`打开个人中心 ${walletAddress}`:`Open profile ${walletAddress}`):(language==='zh'?'连接钱包':'Connect wallet'));
    const pill=el('network-pill');
    if(pill) {
      pill.hidden=productionChainUnavailable;
      if(!productionChainUnavailable) pill.innerHTML=`<i></i> ${onchainEnabled()?(chainConfig.chainName||'BSC'):(language==='zh'?'本地演示':'LOCAL DEMO')}`;
    }
  }
  async function ensureWalletNetwork(provider=getInjectedWallet()) {
    if(!provider) throw new Error(language==='zh'?'未检测到钱包':'Wallet not detected');
    if(!onchainEnabled()) return;
    const target=Number(chainConfig.chainId), current=Number(await provider.request({method:'eth_chainId'}));
    if(current===target) return;
    const chainId=`0x${target.toString(16)}`;
    try { await provider.request({method:'wallet_switchEthereumChain',params:[{chainId}]}); }
    catch(error) {
      if(error.code!==4902) throw error;
      await provider.request({method:'wallet_addEthereumChain',params:[{chainId,chainName:chainConfig.chainName||`BSC ${target}`,nativeCurrency:{name:target===56?'BNB':'tBNB',symbol:target===56?'BNB':'tBNB',decimals:18},rpcUrls:chainConfig.rpcUrls||(chainConfig.rpcUrl?[chainConfig.rpcUrl]:[]),blockExplorerUrls:chainConfig.explorerUrl?[chainConfig.explorerUrl]:[]}]});
    }
  }
  async function refreshOnchainState() {
    if(!walletProvider || !walletAddress || !onchainEnabled()) return;
    saleStateStatus='loading'; saleStateError='';
    const network=await walletProvider.getNetwork();
    walletChainId=Number(network.chainId);
    if(walletChainId!==Number(chainConfig.chainId)) { saleStateStatus='wrong-network'; onchainRemaining=null; onchainRarityRemaining=null; setWalletButton(); renderShop(); renderSwap(); return; }
    packContract=new window.ethers.Contract(chainConfig.packSale,packAbi,walletSigner);
    fusionContract=new window.ethers.Contract(chainConfig.fusion,fusionAbi,walletSigner);
    packNftContract=new window.ethers.Contract(chainConfig.packNFT,packNftAbi,walletProvider);
    cardContract=new window.ethers.Contract(chainConfig.cards,cardAbi,walletProvider);
    if(publicProvider) bindReadProvider(publicProvider);
    else {
      packReader=new window.ethers.Contract(chainConfig.packSale,packAbi,walletProvider);
      packNftReader=new window.ethers.Contract(chainConfig.packNFT,packNftAbi,walletProvider);
      cardReader=new window.ethers.Contract(chainConfig.cards,cardAbi,walletProvider);
      dividendCardContract=new window.ethers.Contract(chainConfig.dividendCard,dividendCardAbi,walletProvider);
      marketReader=new window.ethers.Contract(chainConfig.market,marketAbi,walletProvider);
      quoteReader=new window.ethers.Contract(chainConfig.quoteToken,quoteAbi,walletProvider);
    }
    quoteContract=new window.ethers.Contract(chainConfig.quoteToken,quoteAbi,walletSigner);
    baiContract=new window.ethers.Contract(chainConfig.token,quoteAbi,walletSigner);
    marketContract=new window.ethers.Contract(chainConfig.market,marketAbi,walletSigner);
    rewardContract=new window.ethers.Contract(chainConfig.vault,rewardsAbi,walletSigner);
    quoteDecimals=Number(await readSaleCall('USDT decimals',()=>quoteReader.decimals()));
    const tierIndexes=[0,1,2,3];
    [state.usdt,onchainOwnedCount,onchainRemaining,onchainOdds,onchainRarityRemaining,onchainPrices,onchainMaxGrossPackRevenue,onchainSaleEnabled,saleControllerAddress]=await Promise.all([
      readSaleCall('USDT balance',()=>quoteReader.balanceOf(walletAddress)).then(value=>Number(window.ethers.formatUnits(value,quoteDecimals))),
      readSaleCall('Card balance',()=>cardReader.balanceOf(walletAddress)).then(Number),
      Promise.all(tierIndexes.map(tier=>readSaleCall(`PackSale packsRemaining(${tier})`,()=>packReader.packsRemaining(tier)).then(Number))),
      Promise.all(tierIndexes.map(tier=>readSaleCall(`PackSale currentCardOdds(${tier})`,()=>packReader.currentCardOdds(tier)))),
      Promise.all(tierIndexes.map(tier=>Promise.all([0,1,2,3,4].map(rarity=>readSaleCall(`PackSale remainingRarity(${tier},${rarity})`,()=>packReader.remainingRarity(tier,rarity)).then(Number))))),
      Promise.all(tierIndexes.map(tier=>readSaleCall(`PackSale packPrice(${tier})`,()=>packReader.packPrice(tier)).then(value=>Number(window.ethers.formatUnits(value,quoteDecimals))))),
      readSaleCall('PackSale maxGrossPackRevenue',()=>packReader.maxGrossPackRevenue()),
      saleControlEnabled?readSaleCall('PackSale saleEnabled',()=>packReader.saleEnabled()):Promise.resolve(true),
      saleControlEnabled?readSaleCall('PackSale saleController',()=>packReader.saleController()):Promise.resolve('')
    ]);
    saleStateStatus='ready'; saleStateError='';
    state.sealedPacks=state.sealedPacks.filter(item=>item.onchain&&item.owner?.toLowerCase()===walletAddress.toLowerCase());
    save(); setWalletButton(); render(); await refreshSwapBalances();
    if(chainConfig.apiUrl) await syncIndexedWallet();
    else { await syncOwnedCardsFromChain(); await syncOnchainProfileActivity(); }
    if(fusionV2Enabled()) recoverPendingFusion().catch(error=>console.warn('Could not restore pending fusion',error));
  }
  async function loadPublicSaleState() {
    if(!onchainEnabled()||!chainConfig.rpcUrl) return;
    saleStateStatus='loading'; saleStateError=''; renderShop();
    try {
      const rpcUrls=chainConfig.rpcUrls?.length?chainConfig.rpcUrls:[chainConfig.rpcUrl];
      const injected=getInjectedWallet();
      const injectedReadProvider=injected?new window.ethers.BrowserProvider(injected):null;
      readRpcProviders=[...rpcUrls.map(url=>new window.ethers.JsonRpcProvider(url,Number(chainConfig.chainId),{batchMaxCount:1})),...(injectedReadProvider?[injectedReadProvider]:[])];
      readRpcIndex=0;
      let rpcReady=false, rpcError=null;
      for(let index=0;index<readRpcProviders.length;index++) {
        try {
          bindReadProvider(readRpcProviders[index],index);
          const network=await publicProvider.getNetwork();
          if(Number(network.chainId)!==Number(chainConfig.chainId)) throw new Error('Read-only RPC chain ID mismatch');
          quoteDecimals=Number(await quoteReader.decimals());
          rpcReady=true; break;
        } catch(error) { rpcError=error; }
      }
      if(!rpcReady) throw rpcError||new Error('No working read-only RPC provider');
      packContract=new window.ethers.Contract(chainConfig.packSale,packAbi,publicProvider);
      packNftContract=new window.ethers.Contract(chainConfig.packNFT,packNftAbi,publicProvider);
      cardContract=new window.ethers.Contract(chainConfig.cards,cardAbi,publicProvider);
      marketContract=new window.ethers.Contract(chainConfig.market,marketAbi,publicProvider);
      quoteContract=new window.ethers.Contract(chainConfig.quoteToken,quoteAbi,publicProvider);
      const tiers=[0,1,2,3];
      [onchainRemaining,onchainOdds,onchainRarityRemaining,onchainPrices,onchainMaxGrossPackRevenue,onchainSaleEnabled,saleControllerAddress]=await Promise.all([
        Promise.all(tiers.map(tier=>readSaleCall(`PackSale packsRemaining(${tier})`,()=>packReader.packsRemaining(tier)).then(Number))),
        Promise.all(tiers.map(tier=>readSaleCall(`PackSale currentCardOdds(${tier})`,()=>packReader.currentCardOdds(tier)))),
        Promise.all(tiers.map(tier=>Promise.all([0,1,2,3,4].map(rarity=>readSaleCall(`PackSale remainingRarity(${tier},${rarity})`,()=>packReader.remainingRarity(tier,rarity)).then(Number))))),
        Promise.all(tiers.map(tier=>readSaleCall(`PackSale packPrice(${tier})`,()=>packReader.packPrice(tier)).then(value=>Number(window.ethers.formatUnits(value,quoteDecimals))))),
        readSaleCall('PackSale maxGrossPackRevenue',()=>packReader.maxGrossPackRevenue()),
        saleControlEnabled?readSaleCall('PackSale saleEnabled',()=>packReader.saleEnabled()):Promise.resolve(true),
        saleControlEnabled?readSaleCall('PackSale saleController',()=>packReader.saleController()):Promise.resolve('')
      ]);
      saleStateStatus='ready'; saleStateError='';
      renderShop();
      loadOpeningBroadcast();
      loadSwapPool();
      await syncOnchainMarketFromChain();
    } catch(error) { saleStateStatus='error'; saleStateError=error?.message||String(error); console.warn('Read-only BSC state unavailable',error); renderShop(); swapPoolState='error'; renderSwap(); }
  }
  let marketSyncPromise = null;
  async function syncOnchainMarketFromChain(force=false) {
    if(!onchainEnabled()||!publicProvider||!marketContract||!cardContract) return;
    // Keep the successful full-history scan in memory while users navigate.
    // Replaying every market event on each tab visit quickly hits public RPC limits.
    if(!force&&marketScanStatus==='ready') return;
    if(marketSyncPromise) return marketSyncPromise;
    marketSyncPromise=(async()=>{
      const marketSource=marketReader||marketContract, cardsSource=cardReader||cardContract;
      marketScanStatus='loading'; marketScanError=''; renderMarket();
      const nextTokenId=Number(await readSaleCall('Cards nextTokenId',()=>cardsSource.nextTokenId()));
      const tokenIds=Array.from({length:Math.max(0,nextTokenId-1)},(_,index)=>String(index+1));
      const ownedByMarket=[];
      for(let index=0;index<tokenIds.length;index+=32) {
        const batch=tokenIds.slice(index,index+32);
        const owners=await Promise.all(batch.map(tokenId=>readSaleCall(`Cards ownerOf(${tokenId})`,()=>cardsSource.ownerOf(tokenId))));
        owners.forEach((owner,offset)=>{if(owner.toLowerCase()===chainConfig.market.toLowerCase()) ownedByMarket.push(batch[offset]);});
      }
      const listings=await Promise.all(ownedByMarket.map(async tokenId=>{
        const [item,code]=await Promise.all([
          readSaleCall(`Marketplace listings(${tokenId})`,()=>marketSource.listings(tokenId)),
          readSaleCall(`Cards codeOfToken(${tokenId})`,()=>cardsSource.codeOfToken(tokenId))
        ]);
        if(!item.active) return null;
        const codeName=`GC-${String(Number(code)).padStart(3,'0')}`;
        if(!cardByCode.has(codeName)) return null;
        return {id:tokenId,tokenId,code:codeName,price:Number(window.ethers.formatUnits(item.price,quoteDecimals)),priceRaw:String(item.price),seller:item.seller,listed:language==='zh'?'链上挂单':'On-chain',onchain:true};
      }));
      state.market=listings.filter(Boolean);
      marketVolumeAvailable=false;
      marketScanStatus='ready'; marketScanError=''; save(); renderMarket();
    })().catch(error=>{marketScanStatus='error';marketScanError=error?.info?.error?.message||error?.error?.message||error?.cause?.message||error?.info?.payload?.error?.message||error?.shortMessage||error?.message||String(error);console.warn('Direct market scan failed',marketScanError);renderMarket();}).finally(()=>{marketSyncPromise=null;});
    return marketSyncPromise;
  }
  async function connectWallet() {
    if(productionChainUnavailable) return;
    try {
      const injectedWallet=getInjectedWallet();
      await ensureWalletNetwork(injectedWallet);
      const accounts=await injectedWallet.request({method:'eth_requestAccounts'});
      if(!accounts?.length) return;
      walletProvider=new window.ethers.BrowserProvider(injectedWallet);
      walletSigner=await walletProvider.getSigner(); walletAddress=await walletSigner.getAddress(); walletChainId=Number((await walletProvider.getNetwork()).chainId);
      setWalletButton();
      if(onchainEnabled()) await refreshOnchainState(); else toast(language==='zh'?'钱包已连接；当前仍是本地演示':'Wallet connected; this is still a local demo');
    } catch(error) { if(onchainEnabled()) { saleStateStatus='error'; saleStateError=error?.message||String(error); renderShop(); } toast(error?.shortMessage||error?.message||'Wallet connection failed.'); }
  }
  let marketContract = null;
  async function syncOwnedCardsFromChain() {
    if(!cardContract||!publicProvider||!walletAddress) return;
    const cardsSource=cardReader||cardContract;
    const ownerAddress=walletAddress.toLowerCase();
    onchainCardsLoading=true; onchainCardsError=false; renderProfile();
    try {
      const nextTokenId=Number(await readSaleCall('Cards nextTokenId',()=>cardsSource.nextTokenId()));
      const tokenIds=Array.from({length:Math.max(0,nextTokenId-1)},(_,index)=>String(index+1));
      const owned=[];
      for(let index=0;index<tokenIds.length;index+=32) {
        const batch=tokenIds.slice(index,index+32);
        const owners=await Promise.all(batch.map(tokenId=>readSaleCall(`Cards ownerOf(${tokenId})`,()=>cardsSource.ownerOf(tokenId))));
        owners.forEach((owner,offset)=>{if(owner.toLowerCase()===ownerAddress) owned.push(batch[offset]);});
      }
      const items=await Promise.all(owned.map(async tokenId=>{
        const [codeNumber,edition,owner]=await Promise.all([
          readSaleCall(`Cards codeOfToken(${tokenId})`,()=>cardsSource.codeOfToken(tokenId)),
          readSaleCall(`Cards editionOfToken(${tokenId})`,()=>cardsSource.editionOfToken(tokenId)),
          readSaleCall(`Cards ownerOf(${tokenId})`,()=>cardsSource.ownerOf(tokenId))
        ]);
        const cap=await readSaleCall(`Cards editionCapOfCode(${codeNumber})`,()=>cardsSource.editionCapOfCode(Number(codeNumber)));
        return {tokenId,codeNumber:Number(codeNumber),edition:Number(edition),cap:Number(cap),owner};
      }));
      const specialOwned=[];
      if(dividendCardContract) {
        const nextId=Number(await readSaleCall('DividendCard nextTokenId',()=>dividendCardContract.nextTokenId()));
        for(let tokenId=1;tokenId<nextId;tokenId++) {
          try { const owner=await readSaleCall(`DividendCard ownerOf(${tokenId})`,()=>dividendCardContract.ownerOf(tokenId)); if(owner.toLowerCase()===ownerAddress) specialOwned.push(createOwnedCard('DIVIDEND-001',{assetId:String(tokenId),editionNumber:tokenId,editionSupply:null})); } catch {}
        }
      }
      if(walletAddress.toLowerCase()===ownerAddress) state.inventory=[...items.filter(item=>item.owner.toLowerCase()===ownerAddress).map(item=>createOwnedCard(`GC-${String(item.codeNumber).padStart(3,'0')}`,{assetId:item.tokenId,editionNumber:item.edition,editionSupply:item.cap})).filter(item=>cardByCode.has(item.code)),...specialOwned];
    } catch(error) {
      if(walletAddress.toLowerCase()===ownerAddress) onchainCardsError=true;
      console.warn('Direct card ownership scan failed',error);
    } finally {
      if(walletAddress.toLowerCase()===ownerAddress) { onchainCardsLoading=false; save(); render(); }
    }
  }
  async function syncOnchainProfileActivity() {
    if(profileActivityPromise) return profileActivityPromise;
    if(!walletAddress||!packContract||!packNftContract||!publicProvider) return;
    const packsSource=packReader||packContract, packNftSource=packNftReader||packNftContract;
    const owner=walletAddress.toLowerCase();
    profileActivityStatus='loading'; profileActivityError=''; renderProfile();
    profileActivityPromise=(async()=>{
      const start=Number(chainConfig.packSaleDeploymentBlock||0), packStart=Number(chainConfig.packNFTDeploymentBlock||0);
      if(!start||!packStart) throw new Error('Pack deployment blocks are missing');
      const nextPackId=Number(await readSaleCall('PackNFT nextPackId',()=>packNftSource.nextPackId()));
      const packIds=Array.from({length:Math.max(0,nextPackId-1)},(_,index)=>String(index+1));
      const ownedPacks=[];
      for(let index=0;index<packIds.length;index+=32) {
        const batch=packIds.slice(index,index+32);
        const owners=await Promise.all(batch.map(async packId=>{try{return await readSaleCall(`PackNFT ownerOf(${packId})`,()=>packNftSource.ownerOf(packId));}catch{return null;}}));
        owners.forEach((packOwner,offset)=>{if(packOwner?.toLowerCase()===owner) ownedPacks.push(batch[offset]);});
      }
      const pending=await Promise.all(ownedPacks.map(async packId=>{
        const [requestId,tier,fulfilled,paid]=await Promise.all([
          readSaleCall(`PackNFT requestOfPack(${packId})`,()=>packNftSource.requestOfPack(packId)),
          readSaleCall(`PackNFT tierOfPack(${packId})`,()=>packNftSource.tierOfPack(packId)),
          readSaleCall(`PackSale requestFulfilled(${packId})`,()=>packsSource.requestFulfilled(packNftSource.requestOfPack(packId))),
          readSaleCall(`PackSale requestPaid(${packId})`,()=>packsSource.requestPaid(packNftSource.requestOfPack(packId)))
        ]);
        const pack=PACKS[Number(tier)]||PACKS[0];
        return {id:`chain-${requestId}`,requestId:String(requestId),packId:pack.id,price:Number(window.ethers.formatUnits(paid,quoteDecimals)),owner:walletAddress,onchain:true,fulfilled:Boolean(fulfilled),opened:false};
      }));
      state.sealedPacks=pending;
      save(); renderProfile();
      const end=await readBlockNumber();
      const packEvents=await queryFilterChunks(packsSource,[['PackPurchased','PackOpened','PackRefunded']],start,end);
      const purchases=packEvents.filter(event=>event.fragment.name==='PackPurchased'&&String(event.args.buyer).toLowerCase()===owner);
      const opens=packEvents.filter(event=>event.fragment.name==='PackOpened'&&String(event.args.buyer).toLowerCase()===owner);
      const refunds=packEvents.filter(event=>event.fragment.name==='PackRefunded'&&String(event.args.buyer).toLowerCase()===owner);
      const consumed=await queryFilterChunks(packNftSource,packNftSource.filters.PackConsumed(null,null,owner),packStart,end);
      const refunded=new Set(refunds.map(event=>String(event.args.requestId)));
      const purchasesById=new Map(purchases.map(event=>[String(event.args.requestId),event]));
      const opensById=new Map();
      for(const event of opens) opensById.set(String(event.args.requestId),(opensById.get(String(event.args.requestId))||0)+1);
      const consumedById=new Map(consumed.map(event=>[String(event.args.requestId),event]));
      const activity=[...consumedById.entries()].map(([requestId,event])=>{
        const purchase=purchasesById.get(requestId);
        if(!purchase||refunded.has(requestId)) return null;
        const tier=Number(purchase.args.tier), pack=PACKS[tier]||PACKS[0];
        const packs=opensById.get(requestId)||1;
        return {requestId,name:pack.en,packs,count:pack.count*packs,price:Number(window.ethers.formatUnits(purchase.args.totalPaid,quoteDecimals))*packs/Number(purchase.args.quantity||1),at:`Block ${event.blockNumber}`,blockNumber:event.blockNumber};
      }).filter(Boolean);
      state.packHistory=activity.sort((a,b)=>b.blockNumber-a.blockNumber);
      const consumedIds=new Set(consumed.map(event=>String(event.args.requestId)));
      // PackPurchased.inviter is not indexed, so the team view is derived from the same chain events.
      const allPurchases=packEvents.filter(event=>event.fragment.name==='PackPurchased');
      const allRefunds=packEvents.filter(event=>event.fragment.name==='PackRefunded');
      const allRefunded=new Set(allRefunds.map(event=>String(event.args.requestId)));
      const valid=allPurchases.filter(event=>!allRefunded.has(String(event.args.requestId)));
      const direct= new Set(valid.filter(event=>String(event.args.inviter).toLowerCase()===owner).map(event=>String(event.args.buyer).toLowerCase()));
      const level2= new Set(valid.filter(event=>direct.has(String(event.args.inviter).toLowerCase())).map(event=>String(event.args.buyer).toLowerCase()));
      const directRows=valid.filter(event=>String(event.args.inviter).toLowerCase()===owner);
      const level2Rows=valid.filter(event=>direct.has(String(event.args.inviter).toLowerCase()));
      referralStats={activeDirectMembers:direct.size,activeLevel2Members:level2.size,directInvitePurchases:directRows.length,level2InvitePurchases:level2Rows.length,directGrossRaw:directRows.reduce((sum,event)=>sum+BigInt(event.args.totalPaid),0n).toString(),level2GrossRaw:level2Rows.reduce((sum,event)=>sum+BigInt(event.args.totalPaid),0n).toString()};
      profileActivityStatus='ready'; profileActivityError=''; save(); renderProfile();
    })().catch(error=>{profileActivityStatus='error';profileActivityError=error?.shortMessage||error?.message||String(error);console.warn('On-chain profile activity scan failed',error);renderProfile();}).finally(()=>{profileActivityPromise=null;});
    return profileActivityPromise;
  }
  async function syncIndexedWallet() {
    const base=String(chainConfig.apiUrl||'').replace(/\/$/,'');
    if(!base || !walletAddress) return;
    try {
      const [cardsResponse,packsResponse,marketResponse,rewardsResponse,referralResponse]=await Promise.all([
        fetch(`${base}/v1/tcg/cards?address=${encodeURIComponent(walletAddress)}`),
        fetch(`${base}/v1/tcg/packs?address=${encodeURIComponent(walletAddress)}`),
        fetch(`${base}/v1/tcg/market`),
        fetch(`${base}/v1/tcg/rewards?address=${encodeURIComponent(walletAddress)}`),
        fetch(`${base}/v1/tcg/referrals?address=${encodeURIComponent(walletAddress)}`)
      ]);
      if(!cardsResponse.ok||!packsResponse.ok||!marketResponse.ok||!rewardsResponse.ok||!referralResponse.ok) throw new Error('Indexer API unavailable');
      const [cardsData,packsData,marketData,rewardsData,referralData]=await Promise.all([cardsResponse.json(),packsResponse.json(),marketResponse.json(),rewardsResponse.json(),referralResponse.json()]);
      const indexedCards=(cardsData.cards||[]).map(item=>{
        const code=`GC-${String(Number(item.code)).padStart(3,'0')}`;
        return createOwnedCard(code,{assetId:String(item.tokenId),editionNumber:Number(item.edition),editionSupply:Number(item.cap)});
      }).filter(item=>cardByCode.has(item.code));
      const indexedDividendCards=[];
      if(dividendCardContract) {
        const nextId=Number(await readSaleCall('DividendCard nextTokenId',()=>dividendCardContract.nextTokenId()));
        for(let tokenId=1;tokenId<nextId;tokenId++) {
          try { const owner=await readSaleCall(`DividendCard ownerOf(${tokenId})`,()=>dividendCardContract.ownerOf(tokenId)); if(owner.toLowerCase()===walletAddress.toLowerCase()) indexedDividendCards.push(createOwnedCard('DIVIDEND-001',{assetId:String(tokenId),editionNumber:tokenId,editionSupply:null})); } catch {}
        }
      }
      const indexedCardIds=new Set(indexedCards.map(item=>String(item.assetId)));
      state.hiddenInventoryTokenIds=state.hiddenInventoryTokenIds.filter(id=>indexedCardIds.has(String(id)));
      const hiddenCards=new Set(state.hiddenInventoryTokenIds.map(String));
      const cardMap=new Map(indexedCards.filter(item=>!hiddenCards.has(String(item.assetId))).map(item=>[String(item.assetId),item]));
      state.inventory.filter(item=>item.assetId&&!hiddenCards.has(String(item.assetId))).forEach(item=>cardMap.set(String(item.assetId),item));
      state.inventory=[...cardMap.values(),...indexedDividendCards];
      const indexedPacks=(packsData.packs||[]).filter(item=>!item.opened&&!item.refunded&&!state.openedPackRequests.includes(String(item.requestId))).map(item=>({
        id:`chain-${item.requestId}`,requestId:String(item.requestId),packId:PACKS[Number(item.tier)]?.id,
        price:Number(window.ethers.formatUnits(item.totalPaid,quoteDecimals)),owner:walletAddress,onchain:true,
        fulfilled:Boolean(item.fulfilled),opened:false
      })).filter(item=>item.packId);
      const indexedIds=new Set(indexedPacks.map(item=>String(item.requestId)));
      const refundedIds=new Set((packsData.packs||[]).filter(item=>item.refunded).map(item=>String(item.requestId)));
      const localPending=state.sealedPacks.filter(item=>item.onchain&&item.owner?.toLowerCase()===walletAddress.toLowerCase()&&!state.openedPackRequests.includes(String(item.requestId))&&!indexedIds.has(String(item.requestId))&&!refundedIds.has(String(item.requestId)));
      state.sealedPacks=[...indexedPacks,...localPending];
      state.packHistory=(packsData.packs||[]).filter(item=>item.opened&&!item.refunded).map(item=>{
        const pack=PACKS[Number(item.tier)]||PACKS[0];
        return {name:pack.en,packs:Number(item.quantity||1),count:pack.count,price:Number(window.ethers.formatUnits(item.totalPaid,quoteDecimals)),at:`Block ${item.blockNumber}`};
      });
      const rawListings=marketData.listings||[];
      const indexedMarketIds=new Set(rawListings.map(item=>String(item.tokenId)));
      state.inactiveMarketTokenIds=state.inactiveMarketTokenIds.filter(id=>indexedMarketIds.has(String(id)));
      const inactiveListings=new Set(state.inactiveMarketTokenIds.map(String));
      const indexedMarket=rawListings.filter(item=>!inactiveListings.has(String(item.tokenId))).map(item=>({
        id:String(item.tokenId),tokenId:String(item.tokenId),code:`GC-${String(Number(item.code)).padStart(3,'0')}`,
        price:Number(window.ethers.formatUnits(item.price,quoteDecimals)),priceRaw:String(item.price),seller:item.seller,
        listed:`Block ${item.blockNumber}`,onchain:true
      })).filter(item=>cardByCode.has(item.code));
      const indexedMarketSet=new Set(indexedMarket.map(item=>String(item.tokenId)));
      const localMarket=state.market.filter(item=>item.onchain&&!inactiveListings.has(String(item.tokenId))&&!indexedMarketSet.has(String(item.tokenId)));
      state.market=[...indexedMarket,...localMarket];
      await loadClaimableRewards(rewardsData.days||[]);
      referralStats=referralData;
      save(); render();
    } catch(error) { console.warn('TCG indexer sync failed',error); }
  }
  async function loadClaimableRewards(days) {
    if(!rewardContract||!walletAddress) { rewardRows=[]; renderRewards(); return; }
    const currentDay=Math.floor((Math.floor(Date.now()/1000)+8*60*60)/86400);
    const tokens=[chainConfig.token,chainConfig.quoteToken];
    const jobs=(days||[]).map(({dayId})=>Number(dayId)).filter((day,index,all)=>day<currentDay&&all.indexOf(day)===index).flatMap(day=>tokens.map(token=>({day,token})));
    const results=[];
    for(let offset=0;offset<jobs.length;offset+=20) {
      const chunk=jobs.slice(offset,offset+20);
      const amounts=await Promise.all(chunk.map(item=>rewardContract.claimable(item.day,item.token,walletAddress).then(value=>value.toString()).catch(()=> '0')));
      chunk.forEach((item,index)=>{if(BigInt(amounts[index])>0n)results.push({...item,amount:amounts[index]});});
    }
    rewardRows=results; renderRewards();
  }
  function renderRewards() {
    const summary=el('reward-summary'),claims=el('reward-claims');
    if(!summary||!claims) return;
    if(!walletAddress||!onchainEnabled()) { summary.innerHTML=`<div class="history-row"><span>${language==='zh'?'连接钱包查看可领取奖励':'Connect wallet to view claimable rewards'}</span></div>`; claims.innerHTML=''; renderReferral(); return; }
    const totals=new Map([[chainConfig.token,0n],[chainConfig.quoteToken,0n]]);
    rewardRows.forEach(row=>totals.set(row.token,(totals.get(row.token)||0n)+BigInt(row.amount)));
    const decimalsFor=token=>token.toLowerCase()===chainConfig.quoteToken.toLowerCase()?quoteDecimals:18;
    const tickerFor=token=>token.toLowerCase()===chainConfig.quoteToken.toLowerCase()?'USDT':'BAI';
    summary.innerHTML=[...totals.entries()].map(([token,raw])=>`<div class="history-row"><span>${tickerFor(token)} ${language==='zh'?'可领取':'claimable'}</span><b>${window.ethers.formatUnits(raw,decimalsFor(token))} ${tickerFor(token)}</b></div>`).join('');
    claims.innerHTML=rewardRows.length?rewardRows.map(row=>`<div class="history-row"><span>${tickerFor(row.token)} · ${language==='zh'?'第':'Day '}${row.day}</span><button class="button button-quiet" data-claim-reward="${row.token}:${row.day}">${language==='zh'?'领取':'Claim'} ${window.ethers.formatUnits(row.amount,decimalsFor(row.token))}</button></div>`).join(''):`<div class="history-row"><span>${language==='zh'?'暂无可领取奖励':'No claimable rewards'}</span></div>`;
    renderReferral();
  }
  function renderReferral() {
    const link=el('invite-link'),stats=el('invite-stats'); if(!link||!stats) return;
    if(!onchainEnabled()) { link.textContent=language==='zh'?'本地演示':'Local demo';stats.innerHTML=`<div class="team-unavailable">${language==='zh'?'演示模式不显示团队数据':'Team data is unavailable in demo mode'}</div>`;return; }
    if(!walletAddress) { link.textContent=language==='zh'?'连接钱包':'Connect wallet';stats.innerHTML=`<div class="team-unavailable">${language==='zh'?'连接钱包查看团队':'Connect wallet to view your team'}</div>`;return; }
    const url=new URL(location.href);url.searchParams.set('ref',walletAddress);link.innerHTML=`<input id="invite-url" readonly value="${escapeHtml(url.toString())}" aria-label="${language==='zh'?'邀请链接':'Invite link'}">`;
    if(!referralStats) {stats.innerHTML=`<div class="team-unavailable">${profileActivityStatus==='loading'?(language==='zh'?'正在读取团队数据…':'Loading team data…'):profileActivityStatus==='error'?(language==='zh'?'团队数据读取失败':'Could not load team data'):(language==='zh'?'正在读取团队数据…':'Loading team data…')} ${profileActivityStatus==='error'?'<button class="text-button" data-retry-profile-activity>'+(language==='zh'?'重试':'Retry')+'</button>':''}</div>`;return;}
    const directVolume=Number(window.ethers.formatUnits(String(referralStats.directGrossRaw||'0'),quoteDecimals));
    const level2Volume=Number(window.ethers.formatUnits(String(referralStats.level2GrossRaw||'0'),quoteDecimals));
    const directMembers=referralStats.activeDirectMembers==null?'—':Number(referralStats.activeDirectMembers);
    const level2Members=referralStats.activeLevel2Members==null?'—':Number(referralStats.activeLevel2Members);
    stats.innerHTML=`<div class="team-level-card"><small>${language==='zh'?'一级团队':'LEVEL 1'}</small><b>${directMembers} <i>${language==='zh'?'已购买成员':'buyers'}</i></b><span>${Number(referralStats.directInvitePurchases||0)} ${language==='zh'?'次购买':'purchases'} · ${formatMoney(directVolume)} ${quoteTokenSymbol()}</span></div><div class="team-level-card"><small>${language==='zh'?'二级团队':'LEVEL 2'}</small><b>${level2Members} <i>${language==='zh'?'已购买成员':'buyers'}</i></b><span>${Number(referralStats.level2InvitePurchases||0)} ${language==='zh'?'次购买':'purchases'} · ${formatMoney(level2Volume)} ${quoteTokenSymbol()}</span></div><div class="team-commission">${language==='zh'?'返佣规则':'COMMISSION'} <b>10%</b> ${language==='zh'?'一级':'L1'} <i>·</i> <b>3%</b> ${language==='zh'?'二级':'L2'}</div>`;
  }
  async function refreshClaimableRewards() {
    if(!walletAddress||!onchainEnabled()) { renderRewards(); return; }
    let days=[];
    if(chainConfig.apiUrl) {
      const response=await fetch(`${String(chainConfig.apiUrl).replace(/\/$/,'')}/v1/tcg/rewards?address=${encodeURIComponent(walletAddress)}`);
      if(!response.ok) throw new Error('Indexer API unavailable');
      const data=await response.json(); days=data.days||[];
    } else {
      const start=Number(chainConfig.vaultDeploymentBlock||0);
      if(!start) throw new Error('Vault deployment block is missing');
      const end=await readBlockNumber();
      const events=await queryFilterChunks(rewardContract,[['RewardNotified','DividendCardRewardNotified']],start,end);
      const unique=new Map();
      events.forEach(event=>{
        const dayId=String(event.args.dayId);
        const token=event.fragment.name==='DividendCardRewardNotified'?chainConfig.token:String(event.args.token);
        unique.set(`${token.toLowerCase()}:${dayId}`,{token,dayId});
      });
      days=[...unique.values()];
    }
    await loadClaimableRewards(days);
  }
  async function claimReward(token,day) {
    if(!rewardContract||!walletAddress) throw new Error('Connect wallet on the configured BSC network first');
    await (await rewardContract.claim(day,token)).wait(); await refreshClaimableRewards(); toast(language==='zh'?'奖励已领取':'Reward claimed');
  }
  function inviterFromUrl() {
    try {
      const candidate=new URL(location.href).searchParams.get('ref');
      return candidate&&window.ethers.isAddress(candidate)&&candidate.toLowerCase()!==walletAddress.toLowerCase()?window.ethers.getAddress(candidate):zeroAddress;
    } catch { return zeroAddress; }
  }
  async function buyOnchainPack(packId) {
    if(!walletAddress||!packContract||!quoteContract) { toast(language==='zh'?'请先连接钱包':'Connect a wallet first'); return; }
    if(saleControlEnabled&&!(await packContract.saleEnabled())) return;
    if(!(await packContract.purchaseRewardsFunded())) { toast(language==='zh'?'购卡代币奖励池尚未注入':'Purchase reward pool is not funded yet'); return; }
    const tier=PACKS.findIndex(item=>item.id===packId);
    if(tier<0) return;
    const price=await packContract.packPrice(tier);
    const allowance=await quoteContract.allowance(walletAddress,chainConfig.packSale);
    if(allowance<price) { const approved=await quoteContract.approve(chainConfig.packSale,price); await approved.wait(); }
    const bound=await packContract.inviterOf(walletAddress);
    const inviter=bound!==zeroAddress?bound:inviterFromUrl();
    const tx=await packContract.buyPacks(tier,1,inviter);
    toast(language==='zh'?'购买交易已提交，等待确认':'Purchase submitted; waiting for confirmation');
    const receipt=await tx.wait();
    const iface=new window.ethers.Interface(packAbi);
    const event=receipt.logs.map(log=>{try{return iface.parseLog(log);}catch{return null;}}).find(item=>item?.name==='PackPurchased');
    if(!event) throw new Error('PackPurchased event missing from confirmed receipt');
    state.sealedPacks.push({id:`chain-${String(event.args.requestId)}`,requestId:String(event.args.requestId),packId,
      price:Number(window.ethers.formatUnits(event.args.totalPaid,quoteDecimals)),owner:walletAddress,onchain:true,fulfilled:false,opened:false});
    save(); await refreshOnchainState(); toast(language==='zh'?'已购买，等待随机数并结算':'Purchased; waiting for verifiable randomness');
  }
  async function openOnchainPack(boxId) {
    const box=state.sealedPacks.find(item=>item.id===boxId);
    if(!box?.onchain||!packContract) return false;
    if(activePack) return false;
    if(typeof packContract.openPack!=='function') throw new Error(language==='zh'?'开包功能暂不可用':'Pack opening is unavailable.');
    const packTokenId=await packContract.requestPackTokenId(box.requestId);
    if(!packNftContract||(await packNftContract.ownerOf(packTokenId)).toLowerCase()!==walletAddress.toLowerCase()) { toast(language==='zh'?'当前钱包不是卡包持有人':'This wallet does not own the pack'); return true; }
    if(!(await packContract.requestFulfilled(box.requestId))) { toast(language==='zh'?'可验证随机数尚未返回':'Verifiable randomness is still pending'); return true; }
    const already=await packContract.packOpened(box.requestId,0);
    if(already) { await refreshOnchainState(); return true; }
    const pack=PACKS.find(item=>item.id===box.packId)||PACKS[0];
    activePack={...box,pack,onchain:true,openingOnchain:true};
    el('pack-results').hidden=true; el('pack-animation').hidden=false;
    el('pack-animation').classList.remove('is-opening'); el('pack-animation').classList.add('is-pending');
    el('pack-dialog').style.setProperty('--pack-accent',pack.color);
    el('pack-animation-tier').textContent=language==='zh'?`${pack.nameZh} · 链上卡包`:`${pack.en} · ON-CHAIN PACK`;
    el('pack-animation-label').textContent=language==='zh'?'请在钱包确认开包':'Confirm the opening in your wallet';
    el('pack-dialog').showModal();
    let receipt;
    try {
      const tx=await packContract.openPack(box.requestId,0);
      el('pack-animation-label').textContent=language==='zh'?'交易已提交，等待链上确认…':'Transaction submitted · waiting for confirmation…';
      toast(language==='zh'?'开包交易已提交':'Opening transaction submitted');
      receipt=await tx.wait();
      if(Number(receipt.status)!==1) throw new Error(language==='zh'?'链上开包失败，卡包仍保留':'On-chain opening failed; pack remains sealed');
      el('pack-animation-label').textContent=language==='zh'?'链上已确认，正在读取卡牌…':'Confirmed on-chain · loading cards…';
    } catch(error) {
      activePack=null;
      el('pack-animation').classList.remove('is-pending','is-opening');
      if(el('pack-dialog').open) el('pack-dialog').close();
      renderProfile();
      throw error;
    }
    el('pack-animation-label').textContent=language==='zh'?'链上已确认，正在揭晓卡牌…':'Confirmed on-chain · revealing cards…';
    const iface=new window.ethers.Interface(packAbi);
    const opened=receipt.logs.map(log=>{try{return iface.parseLog(log);}catch{return null;}}).find(item=>item?.name==='PackOpened');
    if(!opened) throw new Error('PackOpened event missing from confirmed receipt');
    const minted=[];
    for(const tokenId of opened.args.tokenIds) {
      const codeNumber=Number(await cardContract.codeOfToken(tokenId));
      const edition=Number(await cardContract.editionOfToken(tokenId));
      const cap=Number(await cardContract.editionCapOfCode(codeNumber));
      minted.push(createOwnedCard(`GC-${String(codeNumber).padStart(3,'0')}`,{assetId:String(tokenId),editionNumber:edition,editionSupply:cap}));
    }
    state.inventory.push(...minted);
    if(onchainEnabled() && onchainOwnedCount!==null) onchainOwnedCount+=minted.length;
    state.sealedPacks=state.sealedPacks.filter(item=>item.id!==box.id);
    if(!state.openedPackRequests.includes(String(box.requestId))) state.openedPackRequests.push(String(box.requestId));
    state.packHistory.unshift({name:box.packId,packs:1,count:minted.length,price:box.price,at:new Date().toLocaleString()});
    save(); render(); showChainPackReveal(box,minted); await syncIndexedWallet(); return true;
  }
  async function refundOnchainPack(boxId) {
    const box=state.sealedPacks.find(item=>item.id===boxId);
    if(!box?.onchain||!packContract||!walletAddress) return;
    const buyer=await packContract.requestBuyer(box.requestId);
    if(buyer===zeroAddress) { await refreshOnchainState(); toast(language==='zh'?'此卡包已退款':'This pack was already refunded'); return; }
    if(buyer.toLowerCase()!==walletAddress.toLowerCase()) { toast(language==='zh'?'当前钱包不是购买者':'This wallet did not buy this pack'); return; }
    if(await packContract.requestFulfilled(box.requestId)) { toast(language==='zh'?'随机数已返回，可以开包':'Randomness is ready; open the pack'); return; }
    const requestedAt=Number(await packContract.requestTime(box.requestId));
    const refundAt=requestedAt+7*24*60*60;
    if(Math.floor(Date.now()/1000)<refundAt) {
      const date=new Date(refundAt*1000).toLocaleString(language==='zh'?'zh-CN':'en-US');
      toast(language==='zh'?`退款时间：${date}`:`Refund available: ${date}`); return;
    }
    const tx=await packContract.refundExpired(box.requestId);
    toast(language==='zh'?'退款交易已提交':'Refund transaction submitted');
    const receipt=await tx.wait();
    if(receipt.status!==1) throw new Error('Pack refund transaction failed');
    state.sealedPacks=state.sealedPacks.filter(item=>String(item.requestId)!==String(box.requestId));
    state.openedPackRequests=state.openedPackRequests.filter(id=>String(id)!==String(box.requestId));
    save(); render(); await refreshOnchainState();
    toast(language==='zh'?`${quoteTokenSymbol()} 已退回`:`${quoteTokenSymbol()} refunded`);
  }
  function showChainPackReveal(box,cards) {
    const pack=PACKS.find(item=>item.id===box.packId)||PACKS[0];
    activePack=null;
    el('pack-results').hidden=true; el('pack-animation').hidden=false;
    el('pack-animation').classList.remove('is-pending','is-opening'); el('pack-dialog').style.setProperty('--pack-accent',pack.color);
    el('pack-animation-tier').textContent=language==='zh'?`${pack.nameZh} · 链上卡包`:`${pack.en} · ON-CHAIN PACK`;
    el('pack-animation-label').textContent=language==='zh'?'链上确认完成 · 正在翻卡…':'Confirmed on-chain · revealing…';
    el('pack-dialog').showModal(); requestAnimationFrame(()=>el('pack-animation').classList.add('is-opening'));
    packRevealTimer=setTimeout(()=>{
      packRevealTimer=null;if(!el('pack-dialog').open)return;
      el('pack-animation').hidden=true;el('result-title').textContent=language==='zh'?`${cards.length} 张链上NFT卡牌`:`${cards.length} on-chain NFT cards`;
      el('result-cards').innerHTML=cards.map((card,index)=>`<div class="result-card-item" style="--reveal-order:${index}">${cardPreviewButtonMarkup(card)}</div>`).join('');
      el('pack-results').hidden=false;
    },2050);
  }
  let toastTimer;
  let packRevealTimer = null;
  let activePack = null;
  let selectedPackId = 'gold';
  let packQuantity = 1;
  let selectedFusion = new Set();
  let catalogRarity = 'all';
  let profileRarity = 'all';
  let marketRarity = 'all';
  let catalogQuery = '';
  let marketSort = 'featured';
  let catalogCoin = 'all';
  let catalogElement = 'all';
  let catalogSeries = 'all';
  let catalogOwnership = 'all';
  let catalogSort = 'number';
  let catalogLayout = 'grid';
  let catalogDensity = (() => { try { const saved=localStorage.getItem('bai-tcg-catalog-density'); return ['compact','standard','hd'].includes(saved)?saved:'standard'; } catch { return 'standard'; } })();
  let catalogFilterOptionsLanguage = '';

  function freshState() {
    return { cardSetVersion:CARD_SET_VERSION, usdt:120, inventory:[], sealedPacks:[], openedPackRequests:[], hiddenInventoryTokenIds:[], inactiveMarketTokenIds:[], packHistory:[], activity:[], market:MARKET_SEED.map(item => ({...item})), deck:[], marketVolume:1284.5, marketplaceFeePool:0, batchPools:createBatchPools() };
  }
  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (raw && typeof raw.usdt === 'number' && Array.isArray(raw.inventory) && Array.isArray(raw.market)) {
        const validPools = raw.batchPools && PACKS.every(pack=>Array.isArray(raw.batchPools[pack.id]));
        const batchPools = validPools ? raw.batchPools : createBatchPools();
        if (validPools && raw.cardSetVersion !== CARD_SET_VERSION) {
          for (const pool of Object.values(batchPools)) for (const rarity of RARITIES) {
            const templates = CARDS.filter(card=>card.rarity===rarity.id);
            const slots = pool.filter(asset=>asset.rarity===rarity.id);
            slots.forEach((asset,index)=>{ asset.code=templates[index % templates.length].code; });
          }
        }
        return {...raw, cardSetVersion:CARD_SET_VERSION, sealedPacks:Array.isArray(raw.sealedPacks)?raw.sealedPacks:[], openedPackRequests:Array.isArray(raw.openedPackRequests)?raw.openedPackRequests:[], hiddenInventoryTokenIds:Array.isArray(raw.hiddenInventoryTokenIds)?raw.hiddenInventoryTokenIds:[], inactiveMarketTokenIds:Array.isArray(raw.inactiveMarketTokenIds)?raw.inactiveMarketTokenIds:[], batchPools};
      }
    } catch {}
    return freshState();
  }
  let state = loadState();
  function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {} }
  function formatMoney(value) { return Number(value).toFixed(2); }
  function toCents(value) {
    const cents = Math.round(Number(value) * 100);
    return Number.isSafeInteger(cents) ? cents : null;
  }
  function packPrice(pack) {
    const tier=PACKS.indexOf(pack);
    return onchainEnabled() && onchainPrices?.[tier] !== undefined ? onchainPrices[tier] : pack.price;
  }
  function toast(message) {
    el('toast').textContent = language==='zh' ? translateText(message) : message;
    el('toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el('toast').classList.remove('show'), 2400);
  }
  function randomInt(max) {
    if (max <= 1) return 0;
    const range = 0x100000000;
    const limit = range - (range % max);
    const values = new Uint32Array(1);
    do { crypto.getRandomValues(values); } while (values[0] >= limit);
    return values[0] % max;
  }
  function createBatchPools() {
    const pools = {};
    const rarityCursor = Object.fromEntries(RARITIES.map(rarity => [rarity.id, 0]));
    const editionCursor = Object.fromEntries(CARDS.map(card => [card.code, 0]));
    for (const pack of PACKS) {
      let serial = 0;
      const assets = [];
      for (const rarity of RARITIES) {
        const templates = CARDS.filter(card => card.rarity === rarity.id);
        for (let i=0; i<pack.rarityCounts[rarity.id]; i++) {
          const template = templates[rarityCursor[rarity.id]++ % templates.length];
          const editionNumber = ++editionCursor[template.code];
          assets.push({ assetId:`${BATCH_ID}-${pack.id.toUpperCase()}-${String(++serial).padStart(4,'0')}`, code:template.code, rarity:rarity.id, editionNumber, editionSupply:EDITION_SUPPLY_BY_CODE[template.code] });
        }
      }
      for (let i=assets.length-1; i>0; i--) { const j=randomInt(i+1); [assets[i],assets[j]]=[assets[j],assets[i]]; }
      pools[pack.id] = assets;
    }
    return pools;
  }
  function createOwnedCard(code, asset = null) {
    const assetInfo = asset && typeof asset === 'object' ? asset : null;
    const assetId = assetInfo?.assetId || (typeof asset === 'string' ? asset : null);
    return { id:assetId || `demo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`, code, assetId, editionNumber:assetInfo?.editionNumber ?? null, editionSupply:assetInfo?.editionSupply ?? (code==='DIVIDEND-001'?null:EDITION_SUPPLY_BY_CODE[code]) ?? null, acquiredAt:new Date().toISOString(), assetState:assetId?(onchainEnabled()?'On-chain NFT':'Season 01 · numbered demo edition'):'Demo collectible' };
  }
  function availablePacks(pack) {
    const tier=PACKS.indexOf(pack);
    if(onchainEnabled()) return onchainRemaining ? (onchainRemaining[tier]||0) : 0;
    return Math.floor((state.batchPools?.[pack.id]?.length || 0) / pack.count);
  }
  function reserveBatchAssets(pack, count) {
    const pool = state.batchPools?.[pack.id];
    if (!Array.isArray(pool) || pool.length < count) return null;
    const reserved = [];
    for (let i=0; i<count; i++) reserved.push(pool.splice(randomInt(pool.length),1)[0]);
    return reserved;
  }
  function currentOdds(pack) {
    const tier=PACKS.indexOf(pack);
    if(onchainEnabled() && onchainRarityRemaining?.[tier]) {
      const counts=onchainRarityRemaining[tier], total=counts.reduce((sum,value)=>sum+value,0);
      return RARITIES.map((rarity,index)=>({...rarity,odds:total?counts[index]/total*100:0}));
    }
    if(onchainEnabled()) return RARITIES.map(rarity=>({...rarity,odds:0}));
    const pool = state.batchPools?.[pack.id] || [];
    const total = pool.length;
    return RARITIES.map(rarity => ({...rarity, odds:total ? pool.filter(asset=>asset.rarity===rarity.id).length/total*100 : 0}));
  }
  function probabilityAtLeastOne(pack, rarityIds) {
    const tier=PACKS.indexOf(pack), onchainCounts=onchainRarityRemaining?.[tier];
    if(onchainEnabled() && onchainCounts) {
      const total=onchainCounts.reduce((sum,value)=>sum+value,0), matches=onchainCounts.reduce((sum,value,index)=>sum+(rarityIds.includes(RARITIES[index].id)?value:0),0);
      const draws=Math.min(pack.count,total); if(!draws||!matches) return 0;
      let none=1; for(let i=0;i<draws;i++) { if(total-matches-i<=0) return 100; none*=((total-matches-i)/(total-i)); }
      return (1-none)*100;
    }
    if(onchainEnabled()) return 0;
    const pool = state.batchPools?.[pack.id] || [];
    const draws = Math.min(pack.count, pool.length);
    const matches = pool.filter(asset => rarityIds.includes(asset.rarity)).length;
    if (!draws || !matches) return 0;
    let probabilityNone = 1;
    for (let index = 0; index < draws; index++) {
      if (pool.length - matches - index <= 0) return 100;
      probabilityNone *= (pool.length - matches - index) / (pool.length - index);
    }
    return (1 - probabilityNone) * 100;
  }
  function probabilityAllOf(pack, rarityId) {
    const tier=PACKS.indexOf(pack), onchainCounts=onchainRarityRemaining?.[tier];
    if(onchainEnabled() && onchainCounts) {
      const index=RARITIES.findIndex(item=>item.id===rarityId), total=onchainCounts.reduce((sum,value)=>sum+value,0), matches=onchainCounts[index]||0, draws=Math.min(pack.count,total);
      if(!draws||matches<draws) return 0; let probability=1;
      for(let i=0;i<draws;i++) probability*=(matches-i)/(total-i);
      return probability*100;
    }
    if(onchainEnabled()) return 0;
    const pool = state.batchPools?.[pack.id] || [];
    const draws = Math.min(pack.count, pool.length);
    const matches = pool.filter(asset => asset.rarity === rarityId).length;
    if (!draws || matches < draws) return 0;
    let probability = 1;
    for (let index = 0; index < draws; index++) probability *= (matches - index) / (pool.length - index);
    return probability * 100;
  }
  function formatOdds(value) { return value > 0 && value < 0.01 ? '<0.01%' : `${value.toFixed(2)}%`; }
  function rarityClass(rarity) { return `r-${rarity}`; }
  function rarityGrade(rarity) { return rarityById.get(rarity)?.grade || rarity; }
  function escapeHtml(input) { return String(input).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])); }
  const CARD_ART_POSITION = Object.freeze({
    'GC-018':'50% 34%','GC-030':'50% 30%','GC-031':'50% 31%','GC-032':'50% 33%',
    'GC-074':'50% 29%','GC-075':'50% 32%'
  });
  const cardArtReview = new URLSearchParams(window.location.search).get('artReview');
  if (cardArtReview === 'v5') document.body.classList.add('art-review-preview');
  const V6_CARD_ART_PREVIEW = Object.freeze({
    'GC-041':'GC-041-v6.jpg','GC-044':'GC-044-v6.jpg','GC-047':'GC-047-v6.jpg',
    'GC-053':'GC-053-v6.jpg','GC-057':'GC-057-v6.jpg','GC-058':'GC-058-v6.jpg',
    'GC-059':'GC-059-v6.jpg','GC-064':'GC-064-v6.jpg','GC-066':'GC-066-v6.jpg',
    'GC-068':'GC-068-v6.jpg','GC-070':'GC-070-v6.jpg','GC-071':'GC-071-v6.jpg'
  });
  const ELEMENT_ICON_PATHS = Object.freeze({
    '火':'<path d="M12 2c1.2 3.5 5.4 5.6 5.4 10.2A5.4 5.4 0 1 1 6.6 12C6.6 8.6 9 5.7 12 2Z"/><path d="M12 11c1.2 1.4 2.1 2.5 2.1 4a2.1 2.1 0 1 1-4.2 0c0-1.6.9-2.8 2.1-4Z"/>',
    '水':'<path d="M12 2.5S5.5 9.2 5.5 14a6.5 6.5 0 0 0 13 0c0-4.8-6.5-11.5-6.5-11.5Z"/><path d="M9 15.2a3.2 3.2 0 0 0 3.2 3.2"/>',
    '土':'<path d="m12 2.8 8 4.5v8.1l-8 4.6-8-4.6V7.3l8-4.5Z"/><path d="m4.3 7.5 7.7 4.4 7.7-4.4M12 12v8"/>',
    '风':'<path d="M3 8h11.5a2.3 2.3 0 1 0-2.2-2.9M2 12h16a2.5 2.5 0 1 1-2.4 3.2M4 16h7.5"/>',
    '光':'<circle cx="12" cy="12" r="3.5"/><path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6m11 11 1.6 1.6M2 12h2.2m15.6 0H22M4.9 19.1l1.6-1.6m11-11 1.6-1.6"/>',
    '暗':'<path d="M19.5 15.2A8.4 8.4 0 0 1 8.8 4.5 8.5 8.5 0 1 0 19.5 15.2Z"/><path d="m15.5 4 .5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5.5-1.5Z"/>',
    '冰':'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2M9 20l3-2 3 2M5 10l.2-3.6L8.4 5M16 19l3.2-1.4L19 14M5 14l.2 3.6L8.4 19M16 5l3.2 1.4L19 10"/>',
    '木':'<path d="M12 21v-9M12 12C6 12 4 8 4 4c4 0 8 2 8 8ZM12 15c0-5 3-8 8-8 0 5-2 9-8 9"/>'
  });
  function ElementIcon(element, className = '') {
    const glyph = ELEMENT_ICON_PATHS[element] || '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>';
    return `<svg class="element-icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${escapeHtml(elementTitle(element))}"><title>${escapeHtml(elementTitle(element))}</title>${glyph}</svg>`;
  }
  function EditionBadge(card) {
    const supply = card.code==='DIVIDEND-001' ? (language==='zh'?'不限量':'NO FIXED CAP') : (EDITION_SUPPLY_BY_CODE[card.code] || '—');
    const text = card.assetId && card.editionNumber
      ? `ED. ${String(card.editionNumber).padStart(3,'0')} / ${String(card.editionSupply || supply).padStart(3,'0')}`
      : card.code==='DIVIDEND-001' ? supply
      : card.id ? (language === 'zh' ? '演示卡' : 'DEMO') : `${language === 'zh' ? '限量' : 'MAX'} ${supply}`;
    return `<span class="edition-badge" title="${escapeHtml(language === 'zh' ? `发行限量 ${supply}` : `Edition limit ${supply}`)}">${escapeHtml(text)}</span>`;
  }
  function RarityEffect(rarity) {
    return `<span class="rarity-effect rarity-effect-${escapeHtml(rarity)}" aria-hidden="true"></span>`;
  }
  function CardStats(card, variant = 'card') {
    if (card.code === 'DIVIDEND-001') return '';
    if (variant === 'detail') {
      const rows = [
        { key:'atk', label:language === 'zh' ? '攻击力' : 'Attack', value:card.atk, icon:'<path d="m14.5 4.5 5 5-9.8 9.8-5-5 9.8-9.8Z"/><path d="m12.5 6.5 5 5M4 20l3.2-.7L4.7 16 4 20Z"/>' },
        { key:'def', label:language === 'zh' ? '防御力' : 'Defense', value:card.def, icon:'<path d="M12 2.8 19 5v6c0 4.4-2.7 7.6-7 10.2C7.7 18.6 5 15.4 5 11V5l7-2.2Z"/><path d="m9 12 2 2 4-4"/>' },
        { key:'edition', label:language === 'zh' ? '发行数量' : 'Supply', value:card.code==='DIVIDEND-001'?(language==='zh'?'不限量':'No fixed cap'):(EDITION_SUPPLY_BY_CODE[card.code] || '—'), icon:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h8M8 12h8M8 16h4"/>' }
      ];
      return `<div class="card-detail-stats">${rows.map(row => `<div class="card-detail-stat card-detail-stat-${row.key}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${row.icon}</svg><strong>${escapeHtml(row.value)}</strong><span>${escapeHtml(row.label)}</span></div>`).join('')}</div>`;
    }
    const atkIcon = '<path d="m14.5 4.5 5 5-9.8 9.8-5-5 9.8-9.8Z"/><path d="m12.5 6.5 5 5M4 20l3.2-.7L4.7 16 4 20Z"/>';
    const defIcon = '<path d="M12 2.8 19 5v6c0 4.4-2.7 7.6-7 10.2C7.7 18.6 5 15.4 5 11V5l7-2.2Z"/><path d="m9 12 2 2 4-4"/>';
    return `<div class="tcg-card-stats"><span class="tcg-stat atk-stat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${atkIcon}</svg><small>ATK</small><b>${escapeHtml(card.atk)}</b></span><span class="tcg-stat def-stat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${defIcon}</svg><small>DEF</small><b>${escapeHtml(card.def)}</b></span></div>`;
  }
  function CardSkill(card) {
    const [name, description] = skillCopy(card);
    return `<section class="card-skill card-skill-${escapeHtml(card.element)}" aria-label="${language === 'zh' ? '卡牌技能' : 'Card skill'}"><div class="card-skill-icon">${ElementIcon(card.element)}</div><div class="card-skill-copy"><span class="card-skill-kicker">${language === 'zh' ? '专属技能' : 'SIGNATURE SKILL'}</span><h3>${escapeHtml(name)}</h3><p>${escapeHtml(description)}</p></div></section>`;
  }
  function CardFrame(card, body, displayName) {
    const specialClass = card.code === 'DIVIDEND-001' ? ' special-rights-card' : '';
    return `<div class="tcg-card ${rarityClass(card.rarity)} card-renderer${specialClass}" role="group" aria-label="${escapeHtml(displayName)} · ${escapeHtml(card.code)}" data-card-code="${escapeHtml(card.code)}" title="${escapeHtml(displayName)} · ${escapeHtml(rarityName(rarityById.get(card.rarity)) || card.rarity)} · ${escapeHtml(elementTitle(card.element))}">${RarityEffect(card.rarity)}${body}</div>`;
  }
  function cardImageMarkup(code, displayName, options = {}, position = '50% 35%') {
    const asset = window.CardAssetManifest?.[code];
    const original = asset ? `./${asset.assetPath}?v=${asset.version}` : `./assets/tcg/nft-ready/${encodeURIComponent(code)}.jpg?v=card-art-v7`;
    const srcset = asset?.variants?.map(item => `./${item.path}?v=${asset.version} ${item.width}w`).concat(asset && options.detail ? [`./${asset.assetPath}?v=${asset.version} ${asset.width}w`] : []).join(', ') || '';
    const sizes = options.detail ? '(max-width: 767px) 82vw, 420px' : '(max-width: 767px) 48vw, (max-width: 1440px) 20vw, 260px';
    const priority = options.priority ? 'eager' : 'lazy';
    const detailRetryA11y = options.detail ? ' role="button" tabindex="0"' : '';
    return `<img class="tcg-artwork" src="${original}"${srcset ? ` srcset="${srcset}" sizes="${sizes}"` : ''} data-fallback-src="${original}"${srcset ? ` data-responsive-srcset="${srcset}"` : ''} alt="${escapeHtml(displayName)}" loading="${priority}" fetchpriority="${options.priority ? 'high' : 'auto'}" decoding="async" style="--art-position:${position}"><span class="tcg-image-retry"${detailRetryA11y} hidden>${language === 'zh' ? '图片加载失败 · 点击重试' : 'Image failed · Tap to retry'}</span>`;
  }
  function retryCardImage(image) {
    if (!image?.dataset.fallbackSrc) return;
    image.dataset.retryCount = '0';
    const art = image.closest('.tcg-card-art');
    art?.classList.remove('image-load-failed');
    if (art?.querySelector('.tcg-image-retry')) art.querySelector('.tcg-image-retry').hidden = true;
    if (image.dataset.responsiveSrcset) {
      const retryKey = String(Date.now());
      const busted = image.dataset.responsiveSrcset.split(',').map(candidate => {
        const [path, descriptor] = candidate.trim().split(/\s+/);
        const url = new URL(path, window.location.href); url.searchParams.set('retry', retryKey);
        return `${url.href} ${descriptor}`;
      }).join(', ');
      image.setAttribute('srcset', busted);
    }
    const retryUrl = new URL(image.dataset.fallbackSrc, window.location.href);
    retryUrl.searchParams.set('retry', String(Date.now()));
    image.src = retryUrl.href;
  }
  function responsiveImageFallback(image, retryCount) {
    const candidates = (image?.dataset.responsiveSrcset || '')
      .split(',')
      .map(candidate => {
        const [path, descriptor] = candidate.trim().split(/\s+/);
        const width = Number(descriptor?.replace(/w$/, ''));
        return path && Number.isFinite(width) ? { path, width } : null;
      })
      .filter(Boolean)
      .sort((a, b) => a.width - b.width);
    if (!candidates.length) return image?.dataset.fallbackSrc || '';

    const currentSource = image.currentSrc || image.src || '';
    const currentWidth = Number(currentSource.match(/-(\d+)\.jpe?g(?:[?#]|$)/i)?.[1] || 0);
    const smaller = candidates.filter(candidate => candidate.width < currentWidth);
    const next = smaller[smaller.length - 1] || candidates[0];
    const retryUrl = new URL(next.path, window.location.href);
    retryUrl.searchParams.set('retry', String(retryCount));
    return retryUrl.href;
  }
  function CardRenderer(card, options = {}) {
    const ownedCount = options.count ?? null;
    const base = cardByCode.get(card.code) || card;
    if (!base) return '';
    if (base.code === 'DIVIDEND-001') return SpecialCardRenderer(card, base, ownedCount, options);
    const rarity = rarityById.get(base.rarity);
    const crypto = CRYPTO_MOTIFS.find(item => item.ticker === CARD_CRYPTO_MOTIF[base.code]);
    const [skillName, skillDescription] = skillCopy(base);
    const displayName = cardTitle(base);
    const isReviewArt = cardArtReview === 'v6' && V6_CARD_ART_PREVIEW[base.code] || cardArtReview === 'v5' && ['GC-031','GC-032'].includes(base.code);
    const art = isReviewArt
      ? `<img class="tcg-artwork" src="${cardArtReview === 'v6' ? `./assets/tcg/rework-preview/v6/${encodeURIComponent(V6_CARD_ART_PREVIEW[base.code])}` : `./assets/tcg/rework-preview/${encodeURIComponent(base.code)}-v5.jpg`}" alt="${escapeHtml(displayName)}" loading="lazy" decoding="async" style="--art-position:${CARD_ART_POSITION[base.code] || '50% 35%'}">`
      : cardImageMarkup(base.code, displayName, options, CARD_ART_POSITION[base.code] || '50% 35%');
    const inner = `<header class="tcg-card-head"><span class="rarity-badge">${escapeHtml(rarityGrade(base.rarity))}${base.rarity==='SSS'?'<i class="genesis-seal" aria-label="Genesis">✦</i>':''}</span><span class="tcg-card-number">${escapeHtml(base.code)}</span></header>
      <div class="tcg-card-art">${art}<div class="tcg-art-labels"><span class="tcg-card-element">${ElementIcon(base.element)}<span>${escapeHtml(elementTitle(base.element))}</span></span>${EditionBadge(card)}</div></div>
      <div class="tcg-card-info"><div class="tcg-card-series">${crypto ? `<span>${escapeHtml(crypto.ticker)}</span><i>·</i>` : ''}<span>${escapeHtml(factionTitle(base.faction))}</span></div><h3 class="tcg-card-name">${escapeHtml(cardNickname(base))}</h3>${CardStats(base)}</div>
      ${ownedCount ? `<span class="owned-count">×${escapeHtml(ownedCount)}</span>` : ''}<span class="sr-only">${escapeHtml(rarityGrade(base.rarity))} · ${escapeHtml(base.code)} · ${escapeHtml(factionTitle(base.faction))} · ${escapeHtml(skillName)}: ${escapeHtml(skillDescription)}</span>`;
    return CardFrame(base, inner, displayName);
  }
  function SpecialCardRenderer(card, base = DIVIDEND_CARD, ownedCount = null, options = {}) {
    const displayName = cardTitle(base);
    const inner = `<header class="tcg-card-head"><span class="rarity-badge">SSS<i class="genesis-seal" aria-label="Genesis">✦</i></span><span class="tcg-card-number">${escapeHtml(base.code)}</span></header>
      <div class="tcg-card-art">${cardImageMarkup(base.code, displayName, options, '50% 35%')}<div class="tcg-art-labels"><span class="special-rights-stamp">${language==='zh'?'创世密藏权益 · 不限量':'GENESIS RIGHTS · NO FIXED CAP'}</span></div></div>
      <div class="tcg-card-info special-card-info"><div class="tcg-card-series">${language==='zh'?'特殊合成权益卡':'SPECIAL FUSION RELIC'}</div><h3 class="tcg-card-name">${escapeHtml(cardNickname(base))}</h3></div>
      ${ownedCount ? `<span class="owned-count">×${escapeHtml(ownedCount)}</span>` : ''}`;
    return CardFrame(base, inner, displayName);
  }
  function CardDetail(card, owned, ownedAssets) {
    if (card.code === 'DIVIDEND-001') return SpecialCardDetail(card, owned, ownedAssets);
    const rarity = rarityById.get(card.rarity);
    const crypto = CRYPTO_MOTIFS.find(item => item.ticker === CARD_CRYPTO_MOTIF[card.code]);
    const onchainAssets = ownedAssets.filter(item => item.assetState === 'On-chain NFT');
    const ids = ownedAssets.length ? ownedAssets.map(item => `<span class="card-preview-token" ${item.assetState === 'On-chain NFT' ? `data-card-allocation-token="${escapeHtml(item.assetId)}"` : ''}>${item.assetState === 'On-chain NFT' ? '#' : (language === 'zh' ? '演示编号 ' : 'Demo #')}${escapeHtml(item.assetId)} ${item.editionNumber ? `<small>ED. ${String(item.editionNumber).padStart(3,'0')} / ${String(item.editionSupply || EDITION_SUPPLY_BY_CODE[card.code] || 0).padStart(3,'0')}</small>` : ''}</span>`).join('') : (language === 'zh' ? '未持有链上 NFT' : 'No on-chain NFT owned');
    return `<div class="card-detail-view"><div class="card-detail-topbar"><span>${language === 'zh' ? '卡牌详情' : 'Card detail'}</span><button class="card-detail-fullscreen" type="button" aria-pressed="false">${language === 'zh' ? '全屏查看' : 'Full screen'}</button></div><div class="card-preview-layout"><div class="card-detail-artwork">${CardRenderer(owned || card, {count:inventoryCounts().get(card.code),detail:true,priority:true})}</div><section class="card-preview-details"><p class="card-detail-series">${crypto ? `${escapeHtml(crypto.ticker)} · ` : ''}${escapeHtml(factionTitle(card.faction))}</p><h2>${escapeHtml(cardTitle(card))}</h2><p class="card-detail-code">${escapeHtml(card.code)}</p>${CardStats(card, 'detail')}${CardSkill(card)}<dl class="card-detail-facts"><div><dt>${language === 'zh' ? '系列' : 'Series'}</dt><dd>${escapeHtml(factionTitle(card.faction))}</dd></div><div><dt>${language === 'zh' ? '稀有度' : 'Rarity'}</dt><dd>${escapeHtml(rarityGrade(card.rarity))} · ${escapeHtml(rarityName(rarity) || card.rarity)}</dd></div><div><dt>${language === 'zh' ? '元素属性' : 'Element'}</dt><dd class="card-detail-element">${ElementIcon(card.element)}<span>${escapeHtml(elementTitle(card.element))}</span></dd></div><div><dt>${language === 'zh' ? 'NFT 持有状态' : 'NFT ownership'}</dt><dd>${onchainAssets.length ? (language === 'zh' ? '链上持有' : 'Owned on-chain') : (language === 'zh' ? '未持有链上 NFT' : 'Not held on-chain')}</dd></div><div><dt>${language === 'zh' ? 'NFT Token ID · 版次' : 'NFT Token ID · Edition'}</dt><dd class="card-preview-token-list">${ids}</dd></div></dl></section></div></div>`;
  }
  function SpecialCardDetail(card, owned, ownedAssets) {
    const chainOwned = ownedAssets.filter(item => item.assetState === 'On-chain NFT');
    const ownership = !onchainEnabled() ? (language==='zh'?'当前演示模式不代表链上持有':'Demo mode does not represent on-chain ownership') : !walletAddress ? (language==='zh'?'连接钱包后读取持有状态':'Connect a wallet to check ownership') : chainOwned.length ? (language==='zh'?`链上持有 ${chainOwned.length} 张`:`${chainOwned.length} held on-chain`) : (language==='zh'?'当前钱包未持有':'Not held by this wallet');
    const ownedIds = chainOwned.map(item=>`#${escapeHtml(item.assetId)} · ED. ${String(item.editionNumber||item.assetId).padStart(3,'0')}`).join('、');
    const ruleLabel = language==='zh' ? '合约规则' : 'Contract rules';
    const detail = language==='zh'
      ? `<div class="special-rule-row"><b>发行数量</b><span>不设固定上限；仅在合成成功时铸造。</span></div><div class="special-rule-row"><b>每日快照</b><span>北京时间每日 00:00 快照；快照时每持有 1 张计 1 份权重。</span></div><div class="special-rule-row"><b>分红池</b><span>每笔 BAI 买卖税总额的 10% 进入本卡专属池，按快照权重分配；未分配金额顺延。</span></div><div class="special-rule-row"><b>领取状态</b><span>领取数据按卡牌类型合并，暂不单独显示分红卡金额。</span></div>`
      : `<div class="special-rule-row"><b>Supply</b><span>No fixed cap; relics are minted only after successful fusion.</span></div><div class="special-rule-row"><b>Daily snapshot</b><span>At 00:00 Beijing time, each relic held counts as one share.</span></div><div class="special-rule-row"><b>Dividend pool</b><span>10% of actual BAI buy and sell tax goes to this pool and is shared by snapshot weight. Unallocated funds carry forward.</span></div><div class="special-rule-row"><b>Claim status</b><span>Claim data is combined across card types, so separate relic amounts are not shown.</span></div>`;
    return `<div class="card-detail-view special-card-detail"><div class="card-detail-topbar"><span>${language==='zh'?'权益卡详情':'Rights card detail'}</span><button class="card-detail-fullscreen" type="button" aria-pressed="false">${language==='zh'?'全屏查看':'Full screen'}</button></div><div class="card-preview-layout"><div class="card-detail-artwork">${SpecialCardRenderer(owned||card,card,chainOwned.length,{detail:true,priority:true})}</div><section class="card-preview-details"><p class="card-detail-series">${language==='zh'?'创世密藏 · 特殊合成权益卡':'GENESIS VAULT · FUSION RIGHTS CARD'}</p><h2>${escapeHtml(cardTitle(card))}</h2><p class="card-detail-code">${escapeHtml(card.code)}</p><div class="special-detail-stats"><div><small>${language==='zh'?'权益类型':'RIGHT TYPE'}</small><b>${language==='zh'?'交易税分红':'TRADE-TAX DIVIDEND'}</b></div><div><small>${language==='zh'?'产出方式':'MINTING'}</small><b>${language==='zh'?'合成成功时铸造':'ON SUCCESS'}</b></div><div><small>${language==='zh'?'实际持有状态':'WALLET STATUS'}</small><b>${escapeHtml(ownership)}</b></div></div>${ownedIds?`<p class="special-owned-ids">${language==='zh'?'持有Token ID':'Held Token IDs'}：${ownedIds}</p>`:''}<section class="special-rules"><h3>${ruleLabel}</h3>${detail}</section><p class="special-fusion-note">${language==='zh'?'任意3张战斗卡均可尝试合成，成功率随稀有度提高；每次支付等值10美元的BAI。':'Any 3 battle cards can attempt fusion; rarity increases the chance. Each attempt costs $10 worth of BAI.'}</p></section></div></div>`;
  }
  function cardMarkup(card, options = {}) { return CardRenderer(card, options); }
  function cardNickname(card) {
    const copy = CARD_COPY[card?.code];
    return language === 'zh' ? (copy?.[0] || card?.name || card?.code || '') : (copy?.[1] || card?.en || card?.code || '');
  }
  function cardPreviewButtonMarkup(card, options = {}) {
    const title=cardTitle(cardByCode.get(card.code) || card);
    return `<button type="button" class="catalog-preview-button" data-preview-card="${escapeHtml(card.code)}" aria-label="${escapeHtml(language==='zh'?`放大查看${title}详情`:`Preview ${title}`)}">${cardMarkup(card,options)}</button>`;
  }
  const cardMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.addEventListener('pointermove', event => {
    if (cardMotionQuery.matches) return;
    const card = event.target.closest?.('.tcg-card.card-renderer');
    if (!card) return;
    const touchDetail=event.pointerType==='touch'&&card.closest('.card-detail-view');
    if(event.pointerType!=='mouse'&&!touchDetail) return;
    const rect = card.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    card.style.setProperty('--tilt-x', `${((.5 - y) * (touchDetail?4:10)).toFixed(2)}deg`);
    card.style.setProperty('--tilt-y', `${((x - .5) * (touchDetail?5:14)).toFixed(2)}deg`);
    card.style.setProperty('--pointer-x', `${(x * 100).toFixed(1)}%`);
    card.style.setProperty('--pointer-y', `${(y * 100).toFixed(1)}%`);
    card.classList.add('is-tilting');
  });
  document.addEventListener('pointerout', event => {
    const card = event.target.closest?.('.tcg-card.card-renderer');
    if (!card || card.contains(event.relatedTarget)) return;
    card.classList.remove('is-tilting');
    card.style.removeProperty('--tilt-x');
    card.style.removeProperty('--tilt-y');
    card.style.removeProperty('--pointer-x');
    card.style.removeProperty('--pointer-y');
  });
  document.addEventListener('pointerup', event => {
    if(event.pointerType!=='touch') return;
    const card=event.target.closest?.('.card-detail-view .tcg-card.card-renderer');
    if(!card) return;
    card.classList.remove('is-tilting');
    ['--tilt-x','--tilt-y','--pointer-x','--pointer-y'].forEach(property=>card.style.removeProperty(property));
  });
  function showCardPreview(code) {
    const card=cardByCode.get(code);
    if(!card) return;
    const ownedAssets=state.inventory.filter(item=>item.code===code&&item.assetId).sort((a,b)=>/^\d+$/.test(a.assetId)&&/^\d+$/.test(b.assetId)?(BigInt(a.assetId)<BigInt(b.assetId)?-1:1):String(a.assetId).localeCompare(String(b.assetId)));
    const owned=ownedAssets[0];
    el('card-preview-content').innerHTML = CardDetail(card, owned, ownedAssets);
    const dialog=el('card-preview-dialog');
    dialog.classList.remove('is-fullscreen');
    dialog.showModal();
    dialog.querySelector('.card-detail-fullscreen')?.addEventListener('click', event=>{
      const active=dialog.classList.toggle('is-fullscreen');
      event.currentTarget.setAttribute('aria-pressed',String(active));
    });
  }
  function inventoryCounts() {
    const counts = new Map();
    for (const owned of state.inventory) counts.set(owned.code, (counts.get(owned.code) || 0) + 1);
    return counts;
  }
  function addActivity(text, type = 'System') {
    state.activity.unshift({text, type, at:new Date().toLocaleString('en-US',{hour:'2-digit',minute:'2-digit'})});
    state.activity = state.activity.slice(0, 25);
  }
  function switchView(view) {
    if (!el(`view-${view}`)) return;
    closeOpenDialogs();
    document.querySelectorAll('[data-view-panel]').forEach(panel => panel.classList.toggle('active', panel.dataset.viewPanel === view));
    document.querySelectorAll('.nav-item[data-view]').forEach(button => button.classList.toggle('active', button.dataset.view === view));
    document.querySelector('.main-nav').classList.remove('open');
    window.scrollTo({top:0,behavior:'smooth'});
    render();
    if(view==='swap') { refreshSwapBalances().catch(()=>{}); requestSwapQuote(); }
    if(view==='market'&&(marketScanStatus==='idle'||marketScanStatus==='error')) syncOnchainMarketFromChain();
  }
  function closeOpenDialogs() {
    document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
    if (packRevealTimer) { clearTimeout(packRevealTimer); packRevealTimer = null; }
    activePack = null;
  }
  function packMarkup(pack) {
    let rewardEstimate='';
    if(onchainEnabled()&&onchainMaxGrossPackRevenue) {
      const paid=window.ethers.parseUnits(String(packPrice(pack)),quoteDecimals);
      const estimate=Number(window.ethers.formatUnits(paid*500_000_000n*10n**18n/BigInt(onchainMaxGrossPackRevenue),18));
      rewardEstimate=`≈${formatMoney(estimate)} BAI`;
    }
    const rewardNote=onchainEnabled()?`${language==='zh'?'购包 BAI 奖励':'BAI purchase allocation'}${rewardEstimate?` · ${rewardEstimate}`:''} · ${language==='zh'?'VRF确认后发放':'after VRF confirmation'}`:'';
    return `<button class="pack-tier ${pack.id===selectedPackId?'selected':''}" style="--pack-accent:${pack.color}" data-select-pack="${pack.id}" aria-pressed="${pack.id===selectedPackId}"><span class="tier-swatch"><i></i></span><span class="tier-name"><b>${escapeHtml(packName(pack))}</b><small>${pack.count} ${language==='zh'?'张卡牌':pack.count===1?'CARD':'CARDS'}${rewardNote?` · ${rewardNote}`:''}</small></span><span class="tier-price">${formatMoney(packPrice(pack))}<small>${quoteTokenSymbol()}</small></span></button>`;
  }
  function packStageMarkup(pack) {
    return `<div class="pack-stage-inner" style="--pack-accent:${pack.color}"><div class="pack-scene" aria-label="${escapeHtml(packName(pack))} ${language==='zh'?'卡包':'sealed pack'}"><div class="pack-halo"></div><div class="pack-object"><div class="pack-crimp pack-crimp-top"></div><div class="pack-crimp pack-crimp-bottom"></div><div class="pack-seal"><small>BAI TCG · BNB CHAIN</small><b>${language==='zh'?'创世':'GENESIS'}</b><span>${language==='zh'?'第 01 赛季':'SEASON 01'} · ${String(pack.count).padStart(2,'0')} ${language==='zh'?'张卡':'CARDS'}</span></div><div class="pack-foil-mark">✧</div></div><div class="pack-reflection"></div></div><div class="pack-stage-copy"><h2>${escapeHtml(packName(pack))}</h2></div></div>`;
  }
  function packOrderbarMarkup(pack) {
    const onchainMode=onchainEnabled();
    const total = Math.round(packPrice(pack) * packQuantity * 100) / 100;
    const maxQuantity = Math.min(onchainMode?1:10,availablePacks(pack));
    if (packQuantity > maxQuantity && maxQuantity > 0) packQuantity = maxQuantity;
    const stockAvailable = maxQuantity > 0 && packQuantity <= maxQuantity;
    const affordable = state.usdt >= total;
    const connected=!productionChainUnavailable&&(!onchainMode||Boolean(walletAddress&&walletProvider&&walletChainId===Number(chainConfig.chainId)));
    const stateUnavailable=productionChainUnavailable||(onchainMode&&saleStateStatus!=='ready');
    const errorLabel=saleStateError.split(':')[0];
    const saleClosed=onchainMode&&saleControlEnabled&&saleStateStatus==='ready'&&!onchainSaleEnabled;
    const note = stateUnavailable ? (saleStateStatus==='wrong-network'?(language==='zh'?'请切换网络后重试':'Switch networks and try again'):(language==='zh'?`链上读取失败${errorLabel?`：${errorLabel}`:''}`:`On-chain read failed${errorLabel?`: ${errorLabel}`:''}`)) : !saleClosed&&!stockAvailable ? (language==='zh'?'已售罄':'Sold out') : !saleClosed&&!connected ? (language==='zh'?'请连接目标网络的钱包':'Connect a wallet on the target network') : !saleClosed&&!affordable ? (language==='zh'?'余额不足':'Insufficient balance') : '';
    const balanceLabel=productionChainUnavailable?(language==='zh'?'余额':'BALANCE'):onchainMode?(language==='zh'?'钱包余额':'WALLET BALANCE'):(language==='zh'?'演示余额':'DEMO BALANCE');
    const paymentToken=quoteTokenSymbol();
    const isController=Boolean(saleControlEnabled&&walletAddress&&saleControllerAddress&&walletAddress.toLowerCase()===saleControllerAddress.toLowerCase());
    return `<div class="pack-order-controls"><div class="pack-balance-box"><small>${balanceLabel}</small><b>${productionChainUnavailable?'—':formatMoney(state.usdt)} <i>${productionChainUnavailable?'':paymentToken}</i></b></div><div class="pack-quantity-box"><span>${language==='zh'?'数量':'QUANTITY'}</span><div class="quantity-stepper"><button data-pack-step="-1" aria-label="${language==='zh'?'减少卡包数量':'Decrease pack quantity'}" ${packQuantity<=1||onchainMode?'disabled':''}>−</button><b id="pack-quantity">${packQuantity}</b><button data-pack-step="1" aria-label="${language==='zh'?'增加卡包数量':'Increase pack quantity'}" ${packQuantity>=maxQuantity||onchainMode?'disabled':''}>＋</button></div></div></div><button class="pack-open-button" data-mint-selected-pack ${!stateUnavailable&&!saleClosed&&affordable&&stockAvailable&&connected?'':'disabled'}><span class="pack-open-icon">◆</span><span>${language==='zh'?'购买卡包':'Buy pack'}</span><b>${formatMoney(total)} <small>${paymentToken}</small></b></button>${isController?`<button class="button button-quiet sale-control" data-sale-toggle="${onchainSaleEnabled?'false':'true'}">${onchainSaleEnabled?(language==='zh'?'关闭销售':'Close sales'):(language==='zh'?'开放销售':'Open sales')}</button>`:''}${note?`<p class="pack-order-note">${note}${stateUnavailable&&!productionChainUnavailable?` <button type="button" class="inline-retry" data-refresh-sale-state>${language==='zh'?'重试':'Retry'}</button>`:''}</p>`:''}`;
  }
  function renderOdds() {
    const pack = PACKS.find(item=>item.id===selectedPackId) || PACKS[0];
    if(onchainEnabled()&&saleStateStatus!=='ready') {
      const label=saleStateStatus==='wrong-network'?(language==='zh'?'请切换网络后查看概率':'Switch networks to view odds'):saleStateStatus==='error'?(language==='zh'?`读取失败${saleStateError?`：${saleStateError}`:''}`:`Read failed${saleStateError?`: ${saleStateError}`:''}`):(language==='zh'?'正在读取链上卡池与概率':'Reading on-chain card pool and odds');
      el('rarity-odds').innerHTML=`<div class="rarity-odds-heading"><b>${escapeHtml(packName(pack))}</b><span>${escapeHtml(label)}</span>${saleStateStatus==='error'?`<button type="button" class="inline-retry" data-refresh-sale-state>${language==='zh'?'重试':'Retry'}</button>`:''}</div>`;
      return;
    }
    const odds = currentOdds(pack);
    const poolCount = onchainEnabled() ? (onchainRemaining?(onchainRemaining[PACKS.indexOf(pack)]||0)*pack.count:0) : (state.batchPools?.[pack.id]?.length || 0);
    const worstChance = probabilityAllOf(pack, 'R');
    const topChance = probabilityAtLeastOne(pack, ['SSS']);
    el('rarity-odds').innerHTML = `<div class="rarity-odds-heading"><b>${escapeHtml(packName(pack))}</b><span>${language==='zh'?'剩余卡位':'CARDS LEFT'} ${poolCount} · ${pack.count} ${language==='zh'?'张/包':'cards/pack'}</span></div><div class="rarity-odds-summary"><span>${language==='zh'?'全普通':'All common'} <b>${formatOdds(worstChance)}</b></span><span>${language==='zh'?'至少一张SSS':'At least one SSS'} <b>${formatOdds(topChance)}</b></span></div>${odds.map(item => { const packChance=probabilityAtLeastOne(pack,[item.id]); return `<div style="--rarity:${item.color}"><i class="rarity-dot"></i><span><b>${item.grade} · ${escapeHtml(language==='zh'?item.labelZh:item.label)}</b><small>${language==='zh'?'单张':'Card'} ${formatOdds(item.odds)} · ${language==='zh'?'整包≥1':'Pack ≥1'} ${formatOdds(packChance)}</small></span></div>`; }).join('')}`;
  }
  function renderCollection() {
    const counts = inventoryCounts();
    const ownedCodes = [...counts.keys()];
    const archiveCards = [...CARDS, DIVIDEND_CARD];
    const total = archiveCards.length;
    const pct = Math.round(ownedCodes.length / total * 100);
    el('completion-count').textContent = `${ownedCodes.length} / ${total}`;
    el('completion-percent').textContent = `${pct}%`;
    el('completion-ring').style.setProperty('--progress', `${pct}%`);
    populateCatalogFilterOptions();
    let cards = archiveCards.filter(card => catalogRarity === 'all' || card.rarity === catalogRarity);
    if (catalogCoin !== 'all') cards = cards.filter(card => CARD_CRYPTO_MOTIF[card.code] === catalogCoin);
    if (catalogElement !== 'all') cards = cards.filter(card => card.element === catalogElement);
    if (catalogSeries !== 'all') cards = cards.filter(card => card.faction === catalogSeries);
    if (catalogOwnership === 'owned') cards = cards.filter(card => (counts.get(card.code) || 0) > 0);
    if (catalogOwnership === 'unowned') cards = cards.filter(card => !(counts.get(card.code) || 0));
    if (catalogQuery) cards = cards.filter(card => `${card.name} ${card.en} ${card.code} ${elementTitle(card.element)} ${factionTitle(card.faction)} ${cardTitle(card)} ${(CARD_COPY[card.code] || []).join(' ')} ${CARD_CRYPTO_MOTIF[card.code] || ''}`.toLowerCase().includes(catalogQuery.toLowerCase()));
    const rarityOrder = {SSS:0,SS:1,S:2,SR:3,R:4};
    cards.sort((a,b)=>{
      if(catalogSort==='rarity') return rarityOrder[a.rarity]-rarityOrder[b.rarity] || a.code.localeCompare(b.code);
      if(catalogSort==='atk') return (Number(b.atk)||0)-(Number(a.atk)||0) || a.code.localeCompare(b.code);
      if(catalogSort==='def') return (Number(b.def)||0)-(Number(a.def)||0) || a.code.localeCompare(b.code);
      if(catalogSort==='edition') return (a.code==='DIVIDEND-001'?Number.POSITIVE_INFINITY:EDITION_SUPPLY_BY_CODE[a.code]||0)-(b.code==='DIVIDEND-001'?Number.POSITIVE_INFINITY:EDITION_SUPPLY_BY_CODE[b.code]||0) || a.code.localeCompare(b.code);
      return a.code.localeCompare(b.code);
    });
    const grid = el('catalog-grid');
    grid.classList.toggle('is-list-view',catalogLayout==='list');
    grid.dataset.density = catalogDensity;
    const densityGroup=document.querySelector('.catalog-density-toggle');
    if(densityGroup){densityGroup.setAttribute('aria-label',language==='zh'?'卡牌尺寸':'Card size');const label=densityGroup.querySelector('span');if(label)label.textContent=language==='zh'?'尺寸':'Size';}
    document.querySelectorAll('[data-card-density]').forEach(button=>{
      const active=button.dataset.cardDensity===catalogDensity;
      button.setAttribute('aria-pressed',String(active));
      button.textContent=language==='zh'?({compact:'紧凑',standard:'标准',hd:'高清'}[button.dataset.cardDensity]):({compact:'Compact',standard:'Standard',hd:'HD'}[button.dataset.cardDensity]);
    });
    document.querySelectorAll('[data-catalog-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.catalogView===catalogLayout)));
    document.querySelectorAll('#catalog-filters [data-rarity]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.rarity===catalogRarity)));
    const active = [catalogRarity!=='all'?catalogRarity:null,catalogCoin!=='all'?catalogCoin:null,catalogElement!=='all'?elementTitle(catalogElement):null,catalogSeries!=='all'?factionTitle(catalogSeries):null,catalogOwnership!=='all'?(catalogOwnership==='owned'?(language==='zh'?'已拥有':'Owned'):(language==='zh'?'未拥有':'Not owned')):null,catalogQuery||null].filter(Boolean);
    el('catalog-active-filters').textContent = `${cards.length} ${language==='zh'?'张卡牌':'cards'}${active.length?` · ${language==='zh'?'筛选':'Filtered'}: ${active.join(' · ')}`:''}`;
    grid.innerHTML = cards.length ? cards.map((card,index) => cardPreviewButtonMarkup(card,{count:counts.get(card.code),priority:index<2})).join('') : `<div class="empty-state">${language==='zh'?'没有符合条件的卡牌':'No cards match these filters.'}</div>`;
    const featured = ['GC-018','GC-030','GC-031','GC-032','GC-074','GC-075'].map(code => cardByCode.get(code)).filter(Boolean);
    el('featured-cards').innerHTML = featured.map((card,index) => cardPreviewButtonMarkup(card,{count:counts.get(card.code),priority:index<2})).join('');
  }
  function populateCatalogFilterOptions() {
    if(catalogFilterOptionsLanguage===language) return;
    const setOptions=(id,values,label,display=value=>value,selectedValue='all')=>{const select=el(id);const selected=selectedValue||select.value||'all';select.innerHTML=`<option value="all">${label}</option>`+values.map(value=>`<option value="${escapeHtml(value)}">${escapeHtml(display(value))}</option>`).join('');select.value=values.includes(selected)?selected:'all';};
    const tickers=[...new Set(CARDS.map(card=>CARD_CRYPTO_MOTIF[card.code]).filter(Boolean))].sort();
    const elements=[...new Set(CARDS.map(card=>card.element))].sort((a,b)=>a.localeCompare(b));
    const series=[...new Set(CARDS.map(card=>card.faction))].sort((a,b)=>a.localeCompare(b));
    setOptions('catalog-coin',tickers,language==='zh'?'全部币种':'All coins',value=>value,catalogCoin);
    setOptions('catalog-element',elements,language==='zh'?'全部属性':'All elements',elementTitle,catalogElement);
    setOptions('catalog-series',series,language==='zh'?'全部系列':'All series',factionTitle,catalogSeries);
    catalogFilterOptionsLanguage=language;
  }
  function renderShop() {
    const selected = PACKS.find(pack => pack.id === selectedPackId) || PACKS[0];
    el('pack-grid').innerHTML = PACKS.map(packMarkup).join('');
    el('pack-stage').style.setProperty('--pack-accent',selected.color);
    el('pack-stage').innerHTML = packStageMarkup(selected);
    el('pack-orderbar').innerHTML = packOrderbarMarkup(selected);
    renderOdds();
  }
  function renderFusion() {
    const pendingIds=new Set((readPendingFusion()?.ids||[]).map(String));
    const selectable = onchainEnabled() && fusionV2Enabled()
      ? state.inventory.filter(item => cardByCode.get(item.code)?.rarity && item.assetId && !pendingIds.has(String(item.assetId)))
      : [];
    const selectedValid = [...selectedFusion].map(id => selectable.find(card => card.id === id)).filter(Boolean);
    selectedFusion = new Set(selectedValid.map(card => card.id));
    el('fusion-selected-count').textContent = `Selected ${selectedValid.length} / 3`;
    const compatible = selectedValid.length === 3 && new Set(selectedValid.map(item=>String(item.assetId))).size===3;
    const fuseButton=el('fuse-button');
    fuseButton.disabled=true;
    fuseButton.textContent = language==='zh'?'开始合成':'Start fusion';
    el('fusion-inventory').innerHTML = selectable.length ? selectable.map(item => `<button class="select-card ${selectedFusion.has(item.id)?'selected':''}" data-fusion-card="${item.id}">${cardMarkup(item)}</button>`).join('') : `<div class="empty-state">${language==='zh'?'没有可用于合成的战斗卡':'No eligible battle cards are available'}</div>`;
    const stage=el('fusion-stage');
    const rarityIndex={R:0,SR:1,S:2,SS:3,SSS:4};
    const selectedChance=selectedValid.length===3?(100+Math.floor(selectedValid.reduce((sum,item)=>sum+rarityIndex[cardByCode.get(item.code)?.rarity]*100,0)/3))/100:null;
    stage.innerHTML=`<div class="forge-rune">✧</div><h2>${language==='zh'?'任意 3 张战斗卡均可尝试合成分红卡':'Any 3 battle cards can attempt fusion'}</h2><p>R 1% · SR 2% · S 3% · SS 4% · SSS 5%</p>${selectedChance===null?'':`<p>${language==='zh'?'当前组合成功率':'Selected odds'} ${selectedChance.toFixed(2)}%</p>`}<p>${language==='zh'?'费用：等值 10 美元的 BAI；混合稀有度按平均成功率计算，失败时三张材料卡会被消耗。':'Fee: $10 worth of BAI. Mixed rarity uses average odds; all three cards are consumed on failure.'}</p><p id="fusion-fee-quote"></p>`;
    if(fusionV2Enabled()&&fusionContract) {
      const quote=el('fusion-fee-quote');
      fusionContract.baiPriceUsdE18().then(async price=>{
        if(!quote?.isConnected)return;
        if(BigInt(price)===0n) { quote.textContent=language==='zh'?'管理员尚未设置 BAI 美元价格':'BAI/USD price has not been set'; return; }
        const fee=await fusionContract.fusionFeeBai();
        if(!quote.isConnected)return;
        quote.textContent=`${language==='zh'?'当前费用':'Current fee'}: ${window.ethers.formatUnits(fee,18)} BAI`;
        fuseButton.disabled=!compatible;
      }).catch(()=>{if(quote?.isConnected)quote.textContent=language==='zh'?'无法读取合成费用，请检查网络':'Could not read fusion fee; check the network';});
    }
    const admin=el('fusion-admin-price');
    if(admin) {
      admin.hidden=true;
      if(fusionV2Enabled()&&walletAddress&&fusionContract) fusionContract.owner().then(async owner=>{
        if(owner.toLowerCase()!==walletAddress.toLowerCase())return;
        admin.hidden=false;
        const price=await fusionContract.baiPriceUsdE18();
        if(el('fusion-bai-price')&&!el('fusion-bai-price').value&&BigInt(price)>0n)el('fusion-bai-price').value=window.ethers.formatUnits(price,18);
        el('fusion-price-status').textContent=BigInt(price)>0n?`Current BAI price: $${window.ethers.formatUnits(price,18)}`:'Set the BAI/USD price before users can fuse.';
      }).catch(()=>{});
    }
    if(pendingIds.size&&walletProvider) renderPendingFusion().catch(error=>console.warn('Could not read pending fusion',error));
  }
  function marketRarityOf(item) { return cardByCode.get(item.code)?.rarity || 'R'; }
  function renderMarket() {
    let listings = state.market.filter(item => marketRarity === 'all' || marketRarityOf(item) === marketRarity);
    if (marketSort === 'low') listings = listings.sort((a,b) => a.price-b.price);
    if (marketSort === 'high') listings = listings.sort((a,b) => b.price-a.price);
    el('market-grid').innerHTML = marketScanStatus==='loading'&&!listings.length ? `<div class="empty-state">${language==='zh'?'正在读取链上挂单…':'Loading on-chain listings…'}</div>` : marketScanStatus==='error'&&!listings.length ? `<div class="empty-state market-error">${language==='zh'?'市场读取失败，请重试':'Could not load the market. Retry.'} <button class="text-button" data-retry-market>${language==='zh'?'重试':'Retry'}</button></div>` : listings.length ? listings.map(item => {
      const card = cardByCode.get(item.code);
      const ownListing = item.seller === 'You · Local demo listing' || Boolean(walletAddress&&item.seller?.toLowerCase()===walletAddress.toLowerCase());
      const action = ownListing
        ? `<button data-market-cancel="${escapeHtml(item.id)}">${language==='zh'?'撤下挂单':'Cancel listing'}</button>`
        : `<button data-market-buy="${escapeHtml(item.id)}">${language==='zh'?'购买':'Buy'}</button>`;
      return `<article class="market-item">${cardMarkup(card)}<div class="market-item-info"><div><span>${escapeHtml(item.seller)}</span><small>${escapeHtml(language==='zh'&&item.listed==='Just now'?'刚刚':item.listed || 'Just now')}</small></div><div class="market-item-tag">${escapeHtml(rarityGrade(card.rarity))} · ${escapeHtml(elementTitle(card.element))}</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px"><b>${formatMoney(item.price)} <small>${quoteTokenSymbol()}</small></b></div>${action}</div></article>`;
    }).join('') : `<div class="empty-state">${language==='zh'?'暂无挂单':'No listings'}</div>`;
    el('market-volume').innerHTML = marketVolumeAvailable ? `${formatMoney(state.marketVolume)} <i>${quoteTokenSymbol()}</i>` : '—';
  }
  function deckPower() {
    return state.deck.reduce((sum,id) => {
      const owned = state.inventory.find(item => item.id === id);
      const card = owned && cardByCode.get(owned.code);
      return sum + (card ? card.atk + Math.round(card.def*.55) : 0);
    },0);
  }
  function formatSwapAmount(value,decimals) {
    if(value===null||value===undefined) return '—';
    const number=Number(window.ethers.formatUnits(value,decimals));
    return Number.isFinite(number)?number.toLocaleString(language==='zh'?'zh-CN':'en-US',{maximumFractionDigits:6}):'—';
  }
  function swapContracts(provider=publicProvider) {
    if(!provider||!configuredAddress(chainConfig.swapRouter)||!configuredAddress(chainConfig.swapFactory)) throw new Error(language==='zh'?'Swap 合约配置缺失':'Swap contracts are not configured');
    return {
      router:new window.ethers.Contract(chainConfig.swapRouter,swapRouterAbi,provider),
      factory:new window.ethers.Contract(chainConfig.swapFactory,swapFactoryAbi,provider),
      bai:new window.ethers.Contract(chainConfig.token,swapTokenAbi,provider),
      quote:new window.ethers.Contract(chainConfig.quoteToken,quoteAbi,provider)
    };
  }
  async function loadSwapPool() {
    if(!onchainEnabled()||!publicProvider) { swapPoolState='unavailable'; renderSwap(); return; }
    swapPoolState='loading'; renderSwap();
    try {
      const {router,factory,bai}=swapContracts();
      const [routerFactory,tokenFactory,tokenQuote,buyTax,sellTax]=await Promise.all([
        router.factory(),bai.dexFactory(),bai.quoteToken(),bai.buyTaxBps(),bai.sellTaxBps()
      ]);
      if(routerFactory.toLowerCase()!==chainConfig.swapFactory.toLowerCase()||tokenFactory.toLowerCase()!==chainConfig.swapFactory.toLowerCase()||tokenQuote.toLowerCase()!==chainConfig.quoteToken.toLowerCase()) throw new Error(language==='zh'?'Router、Factory 与 BAI 代币配置不匹配':'Router, factory, and BAI token configuration mismatch');
      swapBuyTaxBps=Number(buyTax); swapSellTaxBps=Number(sellTax);
      swapPoolAddress=await factory.getPair(chainConfig.token,chainConfig.quoteToken);
      if(swapPoolAddress===zeroAddress||await publicProvider.getCode(swapPoolAddress)==='0x') swapPoolState='missing';
      else swapPoolState='ready';
    } catch(error) { swapPoolState='error'; swapPoolAddress=''; console.warn('Swap pool lookup failed',error); }
    renderSwap();
    await refreshSwapBalances();
    requestSwapQuote();
  }
  async function refreshSwapBalances() {
    if(!walletAddress||!publicProvider||!onchainEnabled()||Number(walletChainId)!==Number(chainConfig.chainId)) { swapBalances={bai:null,quote:null}; renderSwap(); renderProfile(); return; }
    try {
      const {bai,quote}=swapContracts();
      const [baiBalance,quoteBalance]=await Promise.all([bai.balanceOf(walletAddress),quote.balanceOf(walletAddress)]);
      swapBalances={bai:baiBalance,quote:quoteBalance};
    } catch { swapBalances={bai:null,quote:null}; }
    renderSwap(); renderProfile();
  }
  function renderSwap() {
    const inputSymbol=el('swap-input-symbol'),outputSymbol=el('swap-output-symbol'),inputBalance=el('swap-input-balance'),outputBalance=el('swap-output-balance'),output=el('swap-output'),minimum=el('swap-minimum'),tax=el('swap-tax'),button=el('swap-submit');
    if(!button) return;
    const buying=swapDirection==='buy',inputToken=buying?'quote':'bai',outputToken=buying?'bai':'quote';
    if(inputSymbol) inputSymbol.textContent=buying?quoteTokenSymbol():'BAI';
    if(outputSymbol) outputSymbol.textContent=buying?'BAI':quoteTokenSymbol();
    if(inputBalance) inputBalance.textContent=`${language==='zh'?'余额':'Balance'} ${formatSwapAmount(swapBalances[inputToken],buying?quoteDecimals:18)}`;
    if(outputBalance) outputBalance.textContent=`${language==='zh'?'余额':'Balance'} ${formatSwapAmount(swapBalances[outputToken],buying?18:quoteDecimals)}`;
    const quoteReady=Boolean(swapQuoteRaw&&swapQuoteInput===el('swap-amount')?.value);
    if(output) output.textContent=quoteReady?formatSwapAmount(swapQuoteRaw.amountOut,buying?18:quoteDecimals):'—';
    if(minimum) minimum.textContent=quoteReady?`${formatSwapAmount(swapQuoteRaw.minOut,buying?18:quoteDecimals)} ${buying?'BAI':quoteTokenSymbol()}`:'—';
    if(tax) tax.textContent=`${((buying?swapBuyTaxBps:swapSellTaxBps)/100).toFixed(2)}% BAI`;
    if(swapLastTx && chainConfig.explorerUrl) { const link=el('swap-transaction'); if(link) { link.hidden=false; link.innerHTML=`${language==='zh'?'最近交易':'Recent transaction'}: <a href="${escapeHtml(chainConfig.explorerUrl+'/tx/'+swapLastTx)}" target="_blank" rel="noopener noreferrer">${escapeHtml(swapLastTx.slice(0,10)+'…'+swapLastTx.slice(-8))}</a>`; } }
    button.disabled=false;
    button.textContent=language==='zh'?(walletAddress?(walletChainId!==Number(chainConfig.chainId)?'切换网络':buying?'买入 BAI':'卖出 BAI'):'连接钱包'):(walletAddress?(walletChainId!==Number(chainConfig.chainId)?'Switch network':buying?'Buy BAI':'Sell BAI'):'Connect wallet');
    if(swapPending) { button.disabled=true; button.textContent=language==='zh'?'交易处理中…':'Transaction pending…'; }
    if(walletAddress&&walletChainId===Number(chainConfig.chainId)) {
      if(swapPoolState!=='ready'||!quoteReady) button.disabled=true;
      else if(swapBalances[inputToken]!==null&&swapQuoteRaw.amountIn>swapBalances[inputToken]) { button.disabled=true; button.textContent=language==='zh'?'余额不足':'Insufficient balance'; }
    }
  }
  async function requestSwapQuote() {
    const sequence=++swapQuoteSeq,amountField=el('swap-amount'),amount=amountField?.value?.trim()||'';
    swapQuoteRaw=null; swapQuoteInput=amount; renderSwap();
    if(!amount||!publicProvider||swapPoolState!=='ready') return;
    try {
      const buying=swapDirection==='buy',amountIn=window.ethers.parseUnits(amount,buying?quoteDecimals:18);
      if(amountIn<=0n) return;
      const {router}=swapContracts(),taxBps=buying?swapBuyTaxBps:swapSellTaxBps;
      const routerInput=buying?amountIn:amountIn*BigInt(10_000-taxBps)/10_000n;
      const path=buying?[chainConfig.quoteToken,chainConfig.token]:[chainConfig.token,chainConfig.quoteToken];
      const amounts=await router.getAmountsOut(routerInput,path);
      if(sequence!==swapQuoteSeq) return;
      const grossOut=amounts[amounts.length-1],netOut=buying?grossOut*BigInt(10_000-swapBuyTaxBps)/10_000n:grossOut;
      const slippage=BigInt(el('swap-slippage')?.value||100),minOut=netOut*(10_000n-slippage)/10_000n;
      swapQuoteRaw={amountIn,amountOut:netOut,minOut}; swapQuoteInput=amount;
    } catch(error) {
      if(sequence!==swapQuoteSeq) return;
      swapQuoteRaw=null; console.warn('Swap quote unavailable',error);
    }
    renderSwap();
  }
  async function submitSwap() {
    if(!walletAddress) { await connectWallet(); return; }
    if(!walletProvider||!walletSigner) throw new Error(language==='zh'?'请先连接钱包':'Connect your wallet first');
    if(walletChainId!==Number(chainConfig.chainId)) {
      const injected=getInjectedWallet(); await ensureWalletNetwork(injected);
      walletProvider=new window.ethers.BrowserProvider(injected); walletSigner=await walletProvider.getSigner(); walletChainId=Number((await walletProvider.getNetwork()).chainId);
      await refreshSwapBalances(); renderSwap(); return;
    }
    if(swapPoolState!=='ready') throw new Error(language==='zh'?'交易暂不可用':'Swap unavailable');
    await requestSwapQuote();
    if(!swapQuoteRaw||swapQuoteInput!==el('swap-amount')?.value) throw new Error(language==='zh'?'无法取得有效报价':'Could not obtain a valid quote');
    const {router,bai,quote}=swapContracts(walletSigner),buying=swapDirection==='buy',inputToken=buying?quote:bai;
    const {amountIn,minOut}=swapQuoteRaw,path=buying?[chainConfig.quoteToken,chainConfig.token]:[chainConfig.token,chainConfig.quoteToken],button=el('swap-submit');
    swapPending=true; button.disabled=true; button.textContent=language==='zh'?'请在钱包确认…':'Confirm in wallet…';
    try {
      const allowance=await inputToken.allowance(walletAddress,chainConfig.swapRouter);
      if(allowance<amountIn) {
        button.textContent=language==='zh'?'等待代币授权…':'Approve token…';
        await (await inputToken.approve(chainConfig.swapRouter,amountIn)).wait();
      }
      button.textContent=language==='zh'?'等待兑换确认…':'Confirm swap…';
      const tx=await router.swapExactTokensForTokensSupportingFeeOnTransferTokens(amountIn,minOut,path,walletAddress,Math.floor(Date.now()/1000)+600);
      const receipt=await tx.wait(); swapLastTx=receipt.hash||tx.hash;
      await refreshSwapBalances(); await requestSwapQuote();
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
    const ownedTotal=onchainEnabled()&&walletAddress&&onchainOwnedCount!==null?onchainOwnedCount:state.inventory.length;
    const baiBalance=onchainEnabled()&&walletAddress&&Number(walletChainId)===Number(chainConfig.chainId)?formatSwapAmount(swapBalances.bai,18):'—';
    const balanceLabel=onchainEnabled()?(language==='zh'?'钱包余额':'Wallet balance'):(language==='zh'?'演示余额':'Demo balance');
    const metrics = language==='zh' ? [['卡牌',ownedTotal],['不同卡牌',`${unique} / ${CARDS.length+1}`],[balanceLabel,`${formatMoney(state.usdt)} ${quoteTokenSymbol()}`],['BAI 代币余额',baiBalance]] : [['Cards',ownedTotal],['Unique',`${unique} / ${CARDS.length+1}`],[balanceLabel,`${formatMoney(state.usdt)} ${quoteTokenSymbol()}`],['BAI balance',baiBalance]];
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
    el('pack-history').innerHTML = state.packHistory.length ? state.packHistory.slice(0,10).map(item => { const pack=PACKS.find(value=>value.en.toLowerCase()===String(item.name).toLowerCase()); return `<div class="history-row"><span>${escapeHtml(pack?packName(pack):item.name)} ×${item.packs || 1} · ${item.count} ${language==='zh'?'张卡牌':item.count===1?'card':'cards'} · ${item.at}</span><b>-${formatMoney(item.price)} ${quoteTokenSymbol()}</b></div>`; }).join('') : profileActivityStatus==='loading'?`<div class="empty-state">${language==='zh'?'正在读取开包记录…':'Loading opening history…'}</div>`:profileActivityStatus==='error'?`<div class="empty-state">${language==='zh'?'开包记录读取失败':'Could not load opening history'} <button class="text-button" data-retry-profile-activity>${language==='zh'?'重试':'Retry'}</button></div>`:`<div class="empty-state">${language==='zh'?'暂无开包记录':'No openings'}</div>`;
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
    if(onchainEnabled() || productionChainUnavailable) return;
    const supplies = ['GC-001','GC-001','GC-001','GC-003','GC-003','GC-004','GC-007','GC-007','GC-009','GC-012','GC-015','GC-015','GC-018'];
    supplies.forEach(code => state.inventory.push(createOwnedCard(code)));
    state.usdt += 50;
    addActivity('Loaded 13 demo cards and 50 Demo USDT', 'Demo collection');
    save(); render(); toast('Demo loaded.');
  }
  function mintSealedPacks(packId, quantity = packQuantity) {
    if(onchainEnabled()) { buyOnchainPack(packId).catch(error=>toast(error?.shortMessage||error?.message||'On-chain purchase failed')); return; }
    if(productionChainUnavailable) return;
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
    if(productionChainUnavailable) return;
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
  function showFusionBalanceDialog(fee, balance) {
    el('fusion-required-bai').textContent = window.ethers.formatUnits(fee, 18);
    el('fusion-current-bai').textContent = window.ethers.formatUnits(balance, 18);
    el('bai-shortfall-dialog').showModal();
  }
  function fuseCards() {
    if(productionChainUnavailable) return;
    const chosen = [...selectedFusion].map(id => state.inventory.find(card => card.id === id)).filter(Boolean);
    if (chosen.length !== 3) { toast(language==='zh'?'请选择3张卡牌':'Select 3 cards.'); return; }
    if(!onchainEnabled()||!fusionV2Enabled()||!fusionContract||!baiContract||!walletSigner) { toast(language==='zh'?'当前合成合约尚未更新':'Fusion contract is not updated'); return; }
    if(chosen.some(item=>!item.assetId)) { toast(language==='zh'?'请选择钱包中真实持有的链上卡牌':'Select cards owned on this chain'); return; }
    (async()=>{
      const ids=chosen.map(item=>BigInt(item.assetId));
      const chanceBps=Number(await fusionContract.fusionChanceBps(ids));
      const fee=await fusionContract.fusionFeeBai();
      const balance=await baiContract.balanceOf(walletAddress);
      if(balance<fee) { showFusionBalanceDialog(fee,balance); return; }
      let allowance=await baiContract.allowance(walletAddress,chainConfig.fusion);
      if(allowance<fee) { await (await baiContract.approve(chainConfig.fusion,fee)).wait(); }
      const receipt=await (await fusionContract.requestFusion(ids)).wait();
      const iface=new window.ethers.Interface(fusionAbi);
      const requested=receipt.logs.map(log=>{try{return iface.parseLog(log)}catch{return null}}).find(item=>item?.name==='FusionRequested');
      if(!requested) throw new Error('Fusion request event missing');
      const requestId=String(requested.args.requestId);
      savePendingFusion({requestId,ids:ids.map(String),startBlock:Number(receipt.blockNumber)});
      selectedFusion.clear(); save(); renderFusion();
      el('fusion-stage').innerHTML=`<div class="forge-rune">✧</div><h2>${language==='zh'?'等待随机数':'Waiting for VRF'}</h2><p>${language==='zh'?'成功率':'Success chance'} ${(chanceBps/100).toFixed(2)}%</p><p>Request #${escapeHtml(requestId)}</p>`;
      watchFusionResult(requestId,ids,Number(receipt.blockNumber)).catch(error=>console.warn('Fusion result watch failed',error));
    })().catch(error=>toast(error?.shortMessage||error?.message||'Fusion failed'));
  }
  async function watchFusionResult(requestId,ids,startBlock) {
    for(let attempt=0;attempt<120;attempt++) {
      const request=await fusionContract.fusionRequests(requestId);
      if(request.fulfilled) {
        await completeFusionRequest(requestId,ids,startBlock); return;
      }
      await new Promise(resolve=>setTimeout(resolve,5000));
    }
    await renderPendingFusion();
  }
  function pendingFusionStorageKey(){return walletAddress?`bai-tcg-pending-fusion:${walletAddress.toLowerCase()}`:'';}
  function savePendingFusion(pending){try{const key=pendingFusionStorageKey();if(key)localStorage.setItem(key,JSON.stringify(pending));}catch{}}
  function readPendingFusion(){try{const key=pendingFusionStorageKey();return key?JSON.parse(localStorage.getItem(key)||'null'):null;}catch{return null;}}
  function clearPendingFusion(){try{const key=pendingFusionStorageKey();if(key)localStorage.removeItem(key);}catch{}}
  async function completeFusionRequest(requestId,ids,startBlock=0){
    const resolved=await fusionContract.queryFilter(fusionContract.filters.FusionResolved(null,requestId),startBlock||0,'latest');
    const event=resolved[resolved.length-1];if(!event)return false;
    const success=Boolean(event.args.success),relicId=String(event.args.relicTokenId),consumed=new Set(ids.map(String));
    state.inventory=state.inventory.filter(item=>!consumed.has(String(item.assetId)));
    if(success)state.inventory.push(createOwnedCard('DIVIDEND-001',{assetId:relicId,editionNumber:Number(relicId),editionSupply:null}));
    clearPendingFusion();addActivity(success?'Fused 3 cards → Mystery Dividend Relic':'Fusion failed · cards consumed','Card forge');selectedFusion.clear();save();render();
    el('fusion-stage').innerHTML=success?`<div class="forge-rune">✦</div><h2>${language==='zh'?'合成成功':'Fusion succeeded'}</h2>${cardMarkup({...DIVIDEND_CARD,assetId:relicId,editionNumber:Number(relicId),editionSupply:null})}`:`<div class="forge-rune">◇</div><h2>${language==='zh'?'本次未成功':'Fusion failed'}</h2><p>${language==='zh'?'三张材料卡已消耗':'The three cards were consumed'}</p>`;
    return true;
  }
  async function recoverPendingFusion(){
    if(!walletAddress||!fusionContract)return;
    const pending=readPendingFusion();if(!pending?.requestId)return;
    const request=await fusionContract.fusionRequests(pending.requestId);
    if(String(request.requester).toLowerCase()!==walletAddress.toLowerCase()){clearPendingFusion();return;}
    if(request.fulfilled){await completeFusionRequest(pending.requestId,pending.ids||[],pending.startBlock||0);return;}
    await renderPendingFusion();
  }
  async function renderPendingFusion(){
    const pending=readPendingFusion(),stage=el('fusion-stage');if(!pending?.requestId||!stage||!fusionContract||!walletProvider)return;
    const request=await fusionContract.fusionRequests(pending.requestId),latest=await walletProvider.getBlock('latest');
    const refundable=Number(latest.timestamp)>=Number(request.requestedAt)+7*24*60*60;
    stage.innerHTML=`<div class="forge-rune">✧</div><h2>${language==='zh'?'等待随机数':'Waiting for VRF'}</h2><p>Request #${escapeHtml(pending.requestId)}</p><p>${language==='zh'?(refundable?'随机数超时，可退回费用并解锁卡牌':'随机数仍在处理中；超过7天可退款并解锁卡牌'):(refundable?'VRF timed out; refund the fee and unlock the cards':'VRF is pending; the fee can be refunded and cards unlocked after 7 days')}</p><button class="button button-quiet" type="button" data-fusion-check>${language==='zh'?'刷新状态':'Refresh status'}</button><button class="button button-quiet" type="button" data-fusion-refund ${refundable?'':'disabled'}>${language==='zh'?'申请退款并解锁卡牌':'Refund and unlock cards'}</button>`;
  }
  async function refundPendingFusion(){
    const pending=readPendingFusion();if(!pending?.requestId||!fusionContract)return;
    await (await fusionContract.refundExpired(pending.requestId)).wait();clearPendingFusion();await refreshOnchainState();
    el('fusion-stage').innerHTML=`<div class="forge-rune">◇</div><h2>${language==='zh'?'费用已退回':'Fee refunded'}</h2><p>${language==='zh'?'三张卡牌已解锁并保留在你的卡册':'The three cards are unlocked and remain in your collection'}</p>`;
  }
  async function updateFusionPrice() {
    if(!fusionContract||!walletSigner)return;
    const value=el('fusion-bai-price').value.trim();
    if(!value||Number(value)<=0) { toast('Enter a positive BAI/USD price'); return; }
    const price=window.ethers.parseUnits(value,18);
    await (await fusionContract.setBaiPriceUsdE18(price)).wait();
    el('fusion-price-status').textContent=`Current BAI price: $${window.ethers.formatUnits(price,18)}`;
    renderFusion();
  }
  function buyListing(listingId) {
    if(productionChainUnavailable) return;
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
    if(productionChainUnavailable) return;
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
    if(productionChainUnavailable) return;
    if (!state.inventory.length) { toast('No cards to sell.'); return; }
    el('sell-card-select').innerHTML = state.inventory.map(item => `<option value="${item.id}">${escapeHtml(cardTitle(cardByCode.get(item.code)))} · ${escapeHtml(rarityGrade(cardByCode.get(item.code).rarity))} · ${item.id.slice(-5)}</option>`).join('');
    el('sell-dialog').showModal();
  }
  function createListing() {
    if(productionChainUnavailable) return;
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
    if(productionChainUnavailable) return;
    if (state.deck.length < 3) { toast('Select 3 cards.'); return; }
    const cards = state.deck.map(id => cardByCode.get(state.inventory.find(item=>item.id===id).code));
    const power = deckPower();
    const elements = new Set(cards.map(card => card.element)).size;
    const factionBonus = new Set(cards.map(card => card.faction)).size === 3 ? 8 : 0;
    const score = power + elements*8 + factionBonus;
    const victory = score >= 245;
    const result = el('battle-result');
    result.className = `battle-result ${victory?'success':'fail'}`;
    result.textContent = `${victory?(language==='zh'?'胜利':'CLEARED'):(language==='zh'?'未通过':'DEFEATED')} · Power ${score} · Elements ${elements}/3${factionBonus?' · Faction +8':''}`;
    addActivity(`${victory?'Cleared':'Completed'} Void Echo · ${score} power`, 'Arena'); save(); renderProfile();
  }
  function resetDemo() {
    if(productionChainUnavailable) return;
    if (!window.confirm('Reset demo?')) return;
    state = freshState(); selectedFusion.clear(); save(); render(); toast('Reset.');
  }

  document.addEventListener('error', event => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || !image.classList.contains('tcg-artwork')) return;
    const attempts = Number(image.dataset.retryCount || 0);
    const art = image.closest('.tcg-card-art');
    if (attempts < 2 && image.dataset.fallbackSrc) {
      const retryCount = attempts + 1;
      image.dataset.retryCount = String(retryCount);
      image.removeAttribute('srcset');
      const retryUrl = responsiveImageFallback(image, retryCount);
      window.setTimeout(() => { image.src = retryUrl; }, 500 * retryCount);
      return;
    }
    art?.classList.add('image-load-failed');
    if (art?.querySelector('.tcg-image-retry')) art.querySelector('.tcg-image-retry').hidden = false;
    const preview = image.closest('.catalog-preview-button');
    if (preview) {
      preview.dataset.imageRetry = 'true';
      if (!preview.dataset.originalAriaLabel) preview.dataset.originalAriaLabel = preview.getAttribute('aria-label') || '';
      preview.setAttribute('aria-label', language === 'zh' ? '图片加载失败，点击重试' : 'Image failed to load, click to retry');
    }
  }, true);
  document.addEventListener('load', event => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || !image.classList.contains('tcg-artwork')) return;
    image.dataset.retryCount = '0';
    const art = image.closest('.tcg-card-art');
    art?.classList.remove('image-load-failed');
    if (art?.querySelector('.tcg-image-retry')) art.querySelector('.tcg-image-retry').hidden = true;
    const preview = image.closest('.catalog-preview-button');
    if (preview) {
      delete preview.dataset.imageRetry;
      if (preview.dataset.originalAriaLabel) preview.setAttribute('aria-label', preview.dataset.originalAriaLabel);
    }
  }, true);
  document.addEventListener('click', event => {
    const retryButton = event.target.closest('.tcg-image-retry');
    if (retryButton) {
      event.preventDefault();
      event.stopPropagation();
      const image = retryButton.closest('.tcg-card-art')?.querySelector('.tcg-artwork');
      retryCardImage(image);
      return;
    }
    if (event.target.closest('#lang-zh')) { setLanguage('zh'); return; }
    if (event.target.closest('#lang-en')) { setLanguage('en'); return; }
    if (event.target.closest('#swap-direction')) { toggleSwapDirection(); return; }
    if (event.target.closest('#swap-submit')) { submitSwap().catch(error=>{toast(error?.shortMessage||error?.message||'Swap failed');renderSwap();}); return; }
    if (event.target.closest('#physical-claim-open')) { openPhysicalClaim(); return; }
    const previewCard=event.target.closest('[data-preview-card]');
    if(previewCard) {
      if (previewCard.dataset.imageRetry === 'true') { retryCardImage(previewCard.querySelector('.tcg-artwork')); return; }
      showCardPreview(previewCard.dataset.previewCard); return;
    }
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
    if (event.target.closest('#buy-bai-from-fusion')) { event.preventDefault(); swapDirection='buy'; switchView('swap'); return; }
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
    const layoutButton = event.target.closest('[data-catalog-view]');
    if (layoutButton) { catalogLayout=layoutButton.dataset.catalogView==='list'?'list':'grid'; renderCollection(); }
    const mfilter = event.target.closest('#market-rarity [data-rarity]');
    if (mfilter) { marketRarity=mfilter.dataset.rarity; document.querySelectorAll('#market-rarity button').forEach(button=>button.classList.toggle('selected',button===mfilter)); renderMarket(); }
    const profileFilter = event.target.closest('#profile-rarity-filters [data-profile-rarity]');
    if (profileFilter) { profileRarity=profileFilter.dataset.profileRarity; renderProfile(); }
    if (event.target.closest('#grant-demo, #footer-grant')) addDemoResources();
    if (event.target.closest('[data-fusion-check]')) { renderPendingFusion().catch(error=>toast(error?.shortMessage||error?.message||'Could not read fusion status')); return; }
    if (event.target.closest('[data-fusion-refund]')) { refundPendingFusion().catch(error=>toast(error?.shortMessage||error?.message||'Fusion refund is not available yet')); return; }
    if (event.target.closest('#fuse-button')) fuseCards();
    if (event.target.closest('#fusion-price-update')) updateFusionPrice().catch(error=>toast(error?.shortMessage||error?.message||'Could not update BAI/USD price'));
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
  document.querySelectorAll('[data-card-density]').forEach(button=>button.addEventListener('click',()=>{
    catalogDensity=button.dataset.cardDensity;
    try { localStorage.setItem('bai-tcg-catalog-density',catalogDensity); } catch {}
    renderCollection();
  }));
  for(const [id,key] of [['catalog-coin','catalogCoin'],['catalog-element','catalogElement'],['catalog-series','catalogSeries'],['catalog-owned','catalogOwnership'],['catalog-sort','catalogSort']]) {
    el(id).addEventListener('change',event=>{ if(key==='catalogCoin') catalogCoin=event.target.value; else if(key==='catalogElement') catalogElement=event.target.value; else if(key==='catalogSeries') catalogSeries=event.target.value; else if(key==='catalogOwnership') catalogOwnership=event.target.value; else catalogSort=event.target.value; renderCollection(); });
  }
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
  if(onchainEnabled() || !localDemoHost) {
    document.querySelectorAll('#grant-demo,#footer-grant,#reset-demo').forEach(button=>button.hidden=true);
  }
  document.addEventListener('keydown', event => { if (event.key === 'Escape') document.querySelector('.main-nav').classList.remove('open'); });
  document.addEventListener('keydown', event => {
    if ((event.key === 'Enter' || event.key === ' ') && event.target.closest?.('.tcg-image-retry')) {
      event.preventDefault();
      event.target.click();
    }
  });

  if(onchainEnabled() || productionChainUnavailable) { state.usdt=0; state.inventory=[]; state.market=[]; state.marketVolume=0; state.packHistory=[]; state.activity=[]; state.deck=[]; state.sealedPacks=(state.sealedPacks||[]).filter(item=>item.onchain); }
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
  languageObserver.observe(document.documentElement,{subtree:true,childList:true,characterData:true});
})();
