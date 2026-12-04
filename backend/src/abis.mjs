export const tcgEventAbis = {
  cards: [
    'event Transfer(address indexed from,address indexed to,uint256 indexed tokenId)',
    'event CardMinted(address indexed to,uint256 indexed tokenId,uint8 indexed code,uint8 rarity,uint16 edition,uint16 cap)'
  ],
  token: ['event TradeTaxCollected(address indexed from,address indexed to,uint256 operationsAmount,uint256 dividendAmount)'],
  market: [
    'event Listed(uint256 indexed tokenId,address indexed seller,uint256 price)',
    'event ListingCancelled(uint256 indexed tokenId)',
    'event Sold(uint256 indexed tokenId,address indexed seller,address indexed buyer,uint256 price,uint256 fee)'
  ],
  packSale: [
    'event PackPurchased(address indexed buyer,uint256 indexed requestId,uint8 tier,uint8 quantity,uint256 totalPaid,address inviter)',
    'event PackRandomnessReady(uint256 indexed requestId)',
    'event PackOpened(address indexed buyer,uint256 indexed requestId,uint8 packIndex,uint256[5] tokenIds)',
    'event PackRefunded(address indexed buyer,uint256 indexed requestId,uint8 tier,uint8 quantity,uint256 amount)',
    'event PackRewardPaid(address indexed recipient,uint256 indexed requestId,uint8 tier,uint256 amount)'
  ],
  packNft: [
    'event Transfer(address indexed from,address indexed to,uint256 indexed tokenId)',
    'event PackMinted(address indexed buyer,uint256 indexed requestId,uint256 indexed packId,uint8 tier)',
    'event PackUnlocked(uint256 indexed requestId,uint256 indexed packId)',
    'event PackConsumed(uint256 indexed requestId,uint256 indexed packId,address indexed opener)'
  ],
  vault: [
    'event RewardNotified(address indexed token,uint64 indexed dayId,uint256 amount)',
    'event RewardClaimed(address indexed token,uint64 indexed dayId,address indexed account,uint256 amount)'
  ]
};

// Legacy ABI retained for the original BAI blind-box contracts.
export const eventAbis = {
  game: [
    'event Transfer(address indexed from,address indexed to,uint256 indexed tokenId)',
    'event BoxesPurchased(uint64 indexed dayId,address indexed buyer,uint256 firstTokenId,uint8 amount,uint256 usdtPaid)',
    'event ReferralUSDTAccrued(uint64 indexed dayId,address indexed referrer,address indexed buyer,uint256 amount)',
    'event ReferralUSDTClaimed(address indexed referrer,uint256 amount)',
    'event DrawRequested(uint64 indexed dayId,uint256 indexed requestId)',
    'event WinningFacesDrawn(uint64 indexed dayId,uint256 winningMask)',
    'event BoxRevealed(uint64 indexed dayId,uint256 indexed tokenId,uint8 face,bool winning)',
    'event DrawFinalized(uint64 indexed dayId,uint256 boxes,uint256 rolloverUSDT)',
    'event SynthesisRequested(uint256 indexed synthesisId,address indexed owner,uint8 outputTier,uint256 baiFee)',
    'event SynthesisCompleted(uint256 indexed synthesisId,bool success,uint256 outputTokenId,uint8 outputTier)',
    'event SynthesisCancelled(uint256 indexed synthesisId,address indexed owner)'
  ],
  freeDrop: [
    'event FreeBoxClaimRegistered(uint64 indexed dayId,address indexed account,uint32 indexed queueIndex)',
    'event FreeDropDrawRequested(uint64 indexed dayId,uint256 indexed requestId)',
    'event FreeRewardAssigned(uint64 indexed dayId,address indexed account,uint8 amount,bool special,bool unlocked)'
  ],
  liquidityManager: [
    'event LiquidityProcessed(uint64 indexed dayId,uint256 newlyReleasedBudget,uint256 budgetChunk,uint256 usdtSwapped,uint256 usdtPaired,uint256 baiDesired,uint256 lpMinted,uint256 lockId,uint256 residualUSDT,uint256 residualBAI)',
    'event ObservationRecorded(uint64 indexed timestamp,uint256 priceCumulative)'
  ]
};

export const gameAbi = [
  'function vrfSubscriptionId() view returns (uint256)',
  'function rounds(uint64) view returns (uint64 salesClose,uint64 drawRequestedAt,uint32 boxCount,uint32 settledCount,uint256 totalUSDT,uint256 liquidityBudget,uint256 winningMask,uint256 desiredBaiPerLoser,uint256 baiRewardPerLoser,bool drawRequested,bool randomnessLoaded,bool finalized,bool liquidityBudgetReleased,uint256 rolloverUSDT,uint32 loserCount)',
  'function roundRandomnessFulfilled(uint64) view returns (bool)',
  'function requestForDay(uint64) view returns (uint256)',
  'function requestDraw(uint64)',
  'function loadRandomness(uint64)',
  'function settleBatch(uint64,uint32,uint32)',
  'function finalizeDraw(uint64)',
  'function releaseLiquidityBudget(uint64) returns (uint256)',
  'function forgeRandomnessFulfilled(uint256) view returns (bool)',
  'function syntheses(uint256) view returns (address owner,uint64 requestedAt,uint128 fee,uint8 outputTier,bool completed,bool cancelled)',
  'function completeSynthesis(uint256)',
  'function cancelExpiredSynthesis(uint256)'
];

export const freeDropAbi = [
  'function vrfSubscriptionId() view returns (uint256)',
  'function totalClaims() view returns (uint32)',
  'function totalSettled() view returns (uint32)',
  'function currentDayId() view returns (uint64)',
  'function drawRequested(uint64) view returns (bool)',
  'function drawRequestedAt(uint64) view returns (uint64)',
  'function drawFulfilled(uint64) view returns (bool)',
  'function requestDailyDraw(uint64)',
  'function settleBatch(uint32,uint32)'
];

export const managerAbi = [
  'function roundFunded(uint64) view returns (bool)',
  'function pendingBudget(uint64) view returns (uint256)',
  'function processLiquidity(uint64) returns (uint256)'
];

export const oracleAbi = ['function update()', 'function observationInterval() view returns (uint64)'];
