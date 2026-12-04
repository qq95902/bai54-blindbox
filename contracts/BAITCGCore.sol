// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {IERC721Receiver} from "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {ImmutableVRFConsumer} from "./ImmutableVRFConsumer.sol";
import {VRFV2PlusClient} from "./vendor/VRFV2PlusClient.sol";

interface IBAITCGCardView {
    function getPastEligibleWeight(address account, uint64 timestamp, uint8 minimumRarity) external view returns (uint64);
    function getPastTotalWeight(uint64 timestamp, uint8 minimumRarity) external view returns (uint64);
    function ownerOf(uint256 tokenId) external view returns (address);
}

interface IBAITCGRewardVault {
    function notifyTokenReward(uint256 amount) external;
    function notifyMarketReward(uint256 amount) external;
    function baiToken() external view returns (address);
}

interface IBAITCGTokenAllocation {
    function nftHolderAllocation() external view returns (uint256);
}

interface IBAITCGFactory {
    function getPair(address tokenA, address tokenB) external view returns (address);
}

/// @notice BAI TCG card NFTs. Rarity and edition caps are immutable after deployment.
contract BAITCGCards is ERC721, Ownable {

    uint8 public constant CARD_COUNT = 75;
    uint8 public constant COMMON = 0;
    uint8 public constant RARE = 1;
    uint8 public constant SUPER_RARE = 2;
    uint8 public constant EPIC = 3;
    uint8 public constant LEGENDARY = 4;
    uint8 public constant TOKEN_REWARD_MIN_RARITY = RARE;
    uint8 public constant MARKET_REWARD_MIN_RARITY = LEGENDARY;

    struct Checkpoint { uint64 timestamp; uint64 weight; }
    struct CardDefinition {
        string nameZh;
        string nameEn;
        string faction;
        string skill;
        string element;
        uint8 rarity;
        uint8 attack;
        uint8 defense;
        uint16 cap;
    }
    mapping(uint8 => uint8) public rarityOfCode;
    mapping(uint8 => uint16) public editionCapOfCode;
    mapping(uint8 => uint16) public mintedOfCode;
    mapping(uint256 => uint8) public codeOfToken;
    mapping(address => Checkpoint[]) private _tokenWeights;
    mapping(address => Checkpoint[]) private _marketWeights;
    Checkpoint[] private _totalTokenWeights;
    Checkpoint[] private _totalMarketWeights;
    string[] private _cardNamesZh;
    string[] private _cardNamesEn;
    string[] private _cardFactions;
    string[] private _cardSkills;
    string[] private _cardElements;
    uint8[] private _cardAttack;
    uint8[] private _cardDefense;
    uint8[5] private _rarityDesignsLoaded;
    uint256[5] private _raritySupplyLoaded;
    string public imageBaseURI;
    address public minter;
    uint8 public catalogCursor;
    bool public catalogFinalized;
    uint256 public nextTokenId = 1;

    error InvalidCatalog();
    error MinterAlreadySet();
    error OnlyMinter();
    error EditionSoldOut(uint8 code);
    event MinterSet(address indexed minter);
    event CardMinted(address indexed to, uint256 indexed tokenId, uint8 indexed code, uint8 rarity, uint16 edition, uint16 cap);

    constructor(address initialOwner, string memory imageBaseURI_) ERC721("BAI TCG Crypto Genesis", "BAICARD") Ownable(initialOwner) {
        if (bytes(imageBaseURI_).length == 0 || bytes(imageBaseURI_)[bytes(imageBaseURI_).length - 1] != bytes1("/")) revert InvalidCatalog();
        imageBaseURI = imageBaseURI_;
    }

    /// @notice Add sequential records in small transactions, then seal the catalog permanently.
    function setCardCatalogBatch(uint8 start, CardDefinition[] calldata batch) external onlyOwner {
        uint256 length = batch.length;
        if (catalogFinalized || start != catalogCursor || length == 0 || length > 15 || uint256(start) + length > CARD_COUNT) revert InvalidCatalog();
        uint16[5] memory raritySupply = [uint16(43_525),4_875,1_275,288,37];
        uint8[5] memory rarityDesignCount = [uint8(23),20,15,11,6];
        for (uint256 i; i < length; ++i) {
            CardDefinition calldata item = batch[i];
            uint8 rarity = item.rarity;
            if (rarity > LEGENDARY || item.cap == 0 || bytes(item.nameZh).length == 0 || bytes(item.nameEn).length == 0 ||
                bytes(item.faction).length == 0 || bytes(item.skill).length == 0 || bytes(item.element).length == 0) revert InvalidCatalog();
            uint8 loaded = _rarityDesignsLoaded[rarity];
            uint16 expectedCap = raritySupply[rarity] / rarityDesignCount[rarity] +
                (loaded < raritySupply[rarity] % rarityDesignCount[rarity] ? 1 : 0);
            if (loaded >= rarityDesignCount[rarity] || item.cap != expectedCap) revert InvalidCatalog();
            _rarityDesignsLoaded[rarity] = loaded + 1;
            _raritySupplyLoaded[rarity] += item.cap;
            uint8 code = start + uint8(i) + 1;
            rarityOfCode[code] = rarity;
            editionCapOfCode[code] = item.cap;
            _cardNamesZh.push(item.nameZh);
            _cardNamesEn.push(item.nameEn);
            _cardFactions.push(item.faction);
            _cardSkills.push(item.skill);
            _cardElements.push(item.element);
            _cardAttack.push(item.attack);
            _cardDefense.push(item.defense);
        }
        catalogCursor += uint8(length);
    }

    function finalizeCatalog() external onlyOwner {
        if (catalogFinalized || catalogCursor != CARD_COUNT ||
            _rarityDesignsLoaded[0] != 23 || _rarityDesignsLoaded[1] != 20 || _rarityDesignsLoaded[2] != 15 || _rarityDesignsLoaded[3] != 11 || _rarityDesignsLoaded[4] != 6 ||
            _raritySupplyLoaded[0] != 43_525 || _raritySupplyLoaded[1] != 4_875 || _raritySupplyLoaded[2] != 1_275 || _raritySupplyLoaded[3] != 288 || _raritySupplyLoaded[4] != 37) revert InvalidCatalog();
        catalogFinalized = true;
    }

    /// @notice One-time wire-up; prevents changing the mint authority after configuration.
    function setMinter(address minter_) external onlyOwner {
        if (!catalogFinalized || minter != address(0)) revert MinterAlreadySet();
        if (minter_ == address(0) || minter_.code.length == 0) revert InvalidCatalog();
        minter = minter_;
        emit MinterSet(minter_);
    }

    function mintCard(address to, uint8 code) external returns (uint256 tokenId) {
        if (msg.sender != minter) revert OnlyMinter();
        uint16 minted = mintedOfCode[code];
        uint16 cap = editionCapOfCode[code];
        if (cap == 0 || minted >= cap) revert EditionSoldOut(code);
        uint8 rarity = rarityOfCode[code];
        mintedOfCode[code] = minted + 1;
        tokenId = nextTokenId++;
        codeOfToken[tokenId] = code;
        editionOfToken[tokenId] = minted + 1;
        _safeMint(to, tokenId);
        emit CardMinted(to, tokenId, code, rarity, minted + 1, cap);
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        uint8 code = codeOfToken[tokenId];
        uint8 rarity = rarityOfCode[code];
        string memory name = string.concat("BAI TCG - ", _jsonEscape(_cardNamesEn[code - 1]));
        uint8 index = code - 1;
        string memory image = string.concat(imageBaseURI, "GC-", code < 10 ? "00" : code < 100 ? "0" : "", _toString(code), ".jpg");
        string memory json = string.concat(
            '{"name":"', name, ' #', _toString(editionOfToken[tokenId]), '","description":"BAI TCG Crypto Genesis Season 01 collectible card.","image":"', image,
            '","attributes":[{"trait_type":"Card Code","value":"GC-', code < 10 ? "00" : code < 100 ? "0" : "", _toString(code),
            '"},{"trait_type":"Local Name","value":"', _jsonEscape(_cardNamesZh[index]), '"},{"trait_type":"Rarity","value":"', _rarityName(rarity),
            '"},{"trait_type":"Season","value":"Crypto Genesis S01"},{"trait_type":"Element","value":"', _jsonEscape(_cardElements[index]),
            '"},{"trait_type":"Faction","value":"', _jsonEscape(_cardFactions[index]), '"},{"trait_type":"Skill","value":"', _jsonEscape(_cardSkills[index]),
            '"},{"trait_type":"ATK","value":', _toString(_cardAttack[index]), '},{"trait_type":"DEF","value":', _toString(_cardDefense[index]),
            '},{"trait_type":"Edition","value":"', _toString(_editionNumber(tokenId)), '/', _toString(editionCapOfCode[code]), '"}]}'
        );
        return string.concat("data:application/json;base64,", Base64.encode(bytes(json)));
    }

    function _editionNumber(uint256 tokenId) private view returns (uint256) { return editionOfToken[tokenId]; }

    function _toString(uint256 value) private pure returns (string memory) {
        if (value == 0) return "0";
        uint256 digits;
        uint256 temp = value;
        while (temp != 0) { ++digits; temp /= 10; }
        bytes memory buffer = new bytes(digits);
        while (value != 0) {
            --digits;
            buffer[digits] = bytes1(uint8(48 + value % 10));
            value /= 10;
        }
        return string(buffer);
    }

    mapping(uint256 => uint16) public editionOfToken;

    function _update(address to, uint256 tokenId, address auth) internal override returns (address from) {
        from = _ownerOf(tokenId);
        uint8 rarity = tokenId == 0 ? 0 : rarityOfCode[codeOfToken[tokenId]];
        if (rarity >= TOKEN_REWARD_MIN_RARITY && from != address(0)) _changeWeight(_tokenWeights[from], _totalTokenWeights, false);
        if (rarity >= MARKET_REWARD_MIN_RARITY && from != address(0)) _changeWeight(_marketWeights[from], _totalMarketWeights, false);
        from = super._update(to, tokenId, auth);
        if (rarity >= TOKEN_REWARD_MIN_RARITY && to != address(0)) _changeWeight(_tokenWeights[to], _totalTokenWeights, true);
        if (rarity >= MARKET_REWARD_MIN_RARITY && to != address(0)) _changeWeight(_marketWeights[to], _totalMarketWeights, true);
    }

    function _changeWeight(Checkpoint[] storage account, Checkpoint[] storage total, bool add) private {
        _write(account, add);
        _write(total, add);
    }

    function _write(Checkpoint[] storage checkpoints, bool add) private {
        uint64 time = uint64(block.timestamp);
        uint64 previous = checkpoints.length == 0 ? 0 : checkpoints[checkpoints.length - 1].weight;
        uint64 next = add ? previous + 1 : previous - 1;
        if (checkpoints.length != 0 && checkpoints[checkpoints.length - 1].timestamp == time) checkpoints[checkpoints.length - 1].weight = next;
        else checkpoints.push(Checkpoint(time, next));
    }

    function getPastEligibleWeight(address account, uint64 timestamp, uint8 minimumRarity) external view returns (uint64) {
        if (minimumRarity == TOKEN_REWARD_MIN_RARITY) return _lookup(_tokenWeights[account], timestamp);
        if (minimumRarity == MARKET_REWARD_MIN_RARITY) return _lookup(_marketWeights[account], timestamp);
        revert InvalidCatalog();
    }

    function getPastTotalWeight(uint64 timestamp, uint8 minimumRarity) external view returns (uint64) {
        if (minimumRarity == TOKEN_REWARD_MIN_RARITY) return _lookup(_totalTokenWeights, timestamp);
        if (minimumRarity == MARKET_REWARD_MIN_RARITY) return _lookup(_totalMarketWeights, timestamp);
        revert InvalidCatalog();
    }

    function _lookup(Checkpoint[] storage checkpoints, uint64 timestamp) private view returns (uint64) {
        uint256 low;
        uint256 high = checkpoints.length;
        while (low < high) {
            uint256 mid = (low + high) >> 1;
            if (checkpoints[mid].timestamp > timestamp) high = mid;
            else low = mid + 1;
        }
        return high == 0 ? 0 : checkpoints[high - 1].weight;
    }

    function cardName(uint8 code) external view returns (string memory) { return _cardNamesEn[code - 1]; }

    function _jsonEscape(string memory value) private pure returns (string memory) {
        bytes memory input = bytes(value);
        bytes memory output = new bytes(input.length * 2);
        uint256 length;
        for (uint256 i; i < input.length; ++i) {
            bytes1 char = input[i];
            if (char == bytes1('"') || char == bytes1('\\')) output[length++] = bytes1('\\');
            if (uint8(char) >= 0x20) output[length++] = char;
        }
        assembly { mstore(output, length) }
        return string(output);
    }

    function _rarityName(uint8 rarity) private pure returns (string memory) {
        if (rarity == COMMON) return "R";
        if (rarity == RARE) return "SR";
        if (rarity == SUPER_RARE) return "S";
        if (rarity == EPIC) return "SS";
        return "SSS";
    }
}

/// @notice Daily pull-claim rewards. Token rewards go to S/SR/SS/SSS holders; market fees go to SSS holders.
contract BAITCGRewardsVault is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;
    uint8 public constant TOKEN_MIN_RARITY = 1;
    uint8 public constant MARKET_MIN_RARITY = 4;
    uint64 public constant DAY = 1 days;
    IBAITCGCardView public immutable cards;
    IERC20 public immutable quoteToken;
    address public baiToken;
    address public marketplace;
    uint64 public constant UTC_OFFSET = 8 hours;
    uint256 public constant CARD_NFT_SUPPLY = 50_000;
    uint256 public cardRewardPerNFT;
    uint256 public remainingCardRewardPool;
    mapping(uint256 tokenId => bool claimed) public cardRewardClaimedForToken;
    mapping(address token => mapping(uint64 dayId => uint256)) public rewardPool;
    mapping(address token => mapping(uint64 dayId => uint256)) public rewardClaimed;
    mapping(address token => mapping(uint64 dayId => uint64)) public claimedWeight;
    mapping(address token => mapping(uint64 dayId => mapping(address account => bool))) public claimed;
    mapping(address token => uint256) public unallocated;
    error UnauthorizedSource();
    error InvalidConfiguration();
    error NotClaimable();
    event RewardNotified(address indexed token, uint64 indexed dayId, uint256 amount);
    event RewardClaimed(address indexed token, uint64 indexed dayId, address indexed account, uint256 amount);
    event CardAllocationClaimed(uint256 indexed tokenId, address indexed owner, uint256 amount);

    constructor(address owner_, address cards_, address quoteToken_) Ownable(owner_) {
        if (cards_.code.length == 0 || quoteToken_.code.length == 0) revert InvalidConfiguration();
        cards = IBAITCGCardView(cards_);
        quoteToken = IERC20(quoteToken_);
    }

    function setSources(address baiToken_, address marketplace_) external onlyOwner {
        if (baiToken != address(0) || marketplace != address(0) || baiToken_.code.length == 0 || marketplace_.code.length == 0) revert InvalidConfiguration();
        uint256 holderAllocation = IBAITCGTokenAllocation(baiToken_).nftHolderAllocation();
        if (holderAllocation == 0 || IERC20(baiToken_).balanceOf(address(this)) < holderAllocation) revert InvalidConfiguration();
        uint256 cardPool = holderAllocation;
        if (cardPool % CARD_NFT_SUPPLY != 0) revert InvalidConfiguration();
        baiToken = baiToken_;
        marketplace = marketplace_;
        remainingCardRewardPool = cardPool;
        cardRewardPerNFT = cardPool / CARD_NFT_SUPPLY;
    }

    /// @notice Each season card NFT can claim once; the entitlement belongs to its current owner.
    function claimCardAllocation(uint256 tokenId) external nonReentrant returns (uint256 amount) {
        if (baiToken == address(0) || cardRewardClaimedForToken[tokenId] || cards.ownerOf(tokenId) != msg.sender) revert NotClaimable();
        amount = cardRewardPerNFT;
        if (amount == 0 || remainingCardRewardPool < amount) revert NotClaimable();
        cardRewardClaimedForToken[tokenId] = true;
        remainingCardRewardPool -= amount;
        IERC20(baiToken).safeTransfer(msg.sender, amount);
        emit CardAllocationClaimed(tokenId, msg.sender, amount);
    }

    function notifyTokenReward(uint256 amount) external {
        if (msg.sender != baiToken) revert UnauthorizedSource();
        _notify(baiToken, amount, TOKEN_MIN_RARITY);
    }

    function notifyMarketReward(uint256 amount) external {
        if (msg.sender != marketplace) revert UnauthorizedSource();
        _notify(address(quoteToken), amount, MARKET_MIN_RARITY);
    }

    function _notify(address token, uint256 amount, uint8 minRarity) private {
        if (amount == 0) return;
        uint64 dayId = _dayId(block.timestamp);
        if (cards.getPastTotalWeight(_dayStart(dayId), minRarity) == 0) {
            unallocated[token] += amount;
            emit RewardNotified(token, dayId, amount);
            return;
        }
        uint256 total = amount + unallocated[token];
        unallocated[token] = 0;
        rewardPool[token][dayId] += total;
        emit RewardNotified(token, dayId, total);
    }

    function claim(uint64 dayId, address rewardToken) external nonReentrant returns (uint256 amount) {
        if (rewardToken != baiToken && rewardToken != address(quoteToken)) revert NotClaimable();
        if (dayId >= _dayId(block.timestamp) || claimed[rewardToken][dayId][msg.sender]) revert NotClaimable();
        uint8 minRarity = rewardToken == baiToken ? TOKEN_MIN_RARITY : MARKET_MIN_RARITY;
        uint64 snapshot = _dayStart(dayId);
        uint64 totalWeight = cards.getPastTotalWeight(snapshot, minRarity);
        uint64 accountWeight = cards.getPastEligibleWeight(msg.sender, snapshot, minRarity);
        uint256 pool = rewardPool[rewardToken][dayId];
        if (totalWeight == 0 || accountWeight == 0 || pool <= rewardClaimed[rewardToken][dayId]) revert NotClaimable();
        amount = pool * accountWeight / totalWeight;
        uint64 nextClaimedWeight = claimedWeight[rewardToken][dayId] + accountWeight;
        if (nextClaimedWeight >= totalWeight) amount = pool - rewardClaimed[rewardToken][dayId];
        if (amount == 0) revert NotClaimable();
        claimed[rewardToken][dayId][msg.sender] = true;
        claimedWeight[rewardToken][dayId] = nextClaimedWeight;
        rewardClaimed[rewardToken][dayId] += amount;
        IERC20(rewardToken).safeTransfer(msg.sender, amount);
        emit RewardClaimed(rewardToken, dayId, msg.sender, amount);
    }

    function claimable(uint64 dayId, address rewardToken, address account) external view returns (uint256) {
        if ((rewardToken != baiToken && rewardToken != address(quoteToken)) || dayId >= _dayId(block.timestamp) || claimed[rewardToken][dayId][account]) return 0;
        uint8 minRarity = rewardToken == baiToken ? TOKEN_MIN_RARITY : MARKET_MIN_RARITY;
        uint64 snapshot = _dayStart(dayId);
        uint64 totalWeight = cards.getPastTotalWeight(snapshot, minRarity);
        uint64 accountWeight = cards.getPastEligibleWeight(account, snapshot, minRarity);
        if (totalWeight == 0 || accountWeight == 0) return 0;
        uint256 pool = rewardPool[rewardToken][dayId];
        if (claimedWeight[rewardToken][dayId] + accountWeight >= totalWeight) return pool - rewardClaimed[rewardToken][dayId];
        return pool * accountWeight / totalWeight;
    }

    function _dayId(uint256 timestamp) private pure returns (uint64) { return uint64((timestamp + UTC_OFFSET) / DAY); }
    function _dayStart(uint64 dayId) private pure returns (uint64) { return uint64(uint256(dayId) * DAY - UTC_OFFSET); }
}

/// @notice Fixed supply BAI token. Only BAI/quote-pair trades are taxed; wallet transfers remain untaxed.
contract BAITCGToken is ERC20 {
    uint256 public constant PACK_REWARD_RESERVE = 92_500 ether;
    uint16 public constant LIQUIDITY_ALLOCATION_BPS = 4_000;
    uint16 public constant PRIVATE_MARKETING_ALLOCATION_BPS = 1_000;
    uint16 public constant NFT_HOLDER_ALLOCATION_BPS = 5_000;
    uint256 public immutable totalSupplyCap;
    uint256 public immutable nftHolderAllocation;
    uint16 public immutable buyTaxBps;
    uint16 public immutable sellTaxBps;
    uint16 public immutable buyDividendTaxBps;
    uint16 public immutable sellDividendTaxBps;
    address public immutable privateSaleWallet;
    address public immutable ecosystemWallet;
    address public immutable liquidityWallet;
    address public immutable operationsWallet;
    IBAITCGFactory public immutable dexFactory;
    address public immutable quoteToken;
    IBAITCGRewardVault public immutable rewardsVault;
    mapping(address sale => bool fundedPackRewards) public packRewardsFunded;
    event TradeTaxCollected(address indexed from, address indexed to, uint256 operationsAmount, uint256 dividendAmount);
    event PackRewardsFunded(address indexed sale, uint256 amount);
    error InvalidTokenConfig();

    constructor(
        uint256 supply_, uint16 buyTaxBps_, uint16 sellTaxBps_, uint16 buyDividendTaxBps_, uint16 sellDividendTaxBps_,
        address privateSaleWallet_, address ecosystemWallet_, address liquidityWallet_, address operationsWallet_,
        address factory_, address quoteToken_, address rewardsVault_
    ) ERC20("BAI", "BAI") {
        if (supply_ == 0 || supply_ % 10 != 0 || buyTaxBps_ > 500 || sellTaxBps_ > 500 ||
            buyDividendTaxBps_ > buyTaxBps_ || sellDividendTaxBps_ > sellTaxBps_ ||
            privateSaleWallet_ == address(0) || ecosystemWallet_ == address(0) || liquidityWallet_ == address(0) || operationsWallet_ == address(0) ||
            factory_.code.length == 0 || quoteToken_.code.length == 0 || rewardsVault_.code.length == 0) revert InvalidTokenConfig();
        totalSupplyCap = supply_;
        buyTaxBps = buyTaxBps_;
        sellTaxBps = sellTaxBps_;
        buyDividendTaxBps = buyDividendTaxBps_;
        sellDividendTaxBps = sellDividendTaxBps_;
        privateSaleWallet = privateSaleWallet_;
        ecosystemWallet = ecosystemWallet_;
        liquidityWallet = liquidityWallet_;
        operationsWallet = operationsWallet_;
        dexFactory = IBAITCGFactory(factory_);
        quoteToken = quoteToken_;
        rewardsVault = IBAITCGRewardVault(rewardsVault_);
        uint256 liquidityAllocation = supply_ * LIQUIDITY_ALLOCATION_BPS / 10_000;
        uint256 privateAmount = supply_ * PRIVATE_MARKETING_ALLOCATION_BPS / 10_000;
        uint256 holderAmount = supply_ * NFT_HOLDER_ALLOCATION_BPS / 10_000;
        if (liquidityAllocation <= PACK_REWARD_RESERVE || (holderAmount % 50_000) != 0 ||
            liquidityAllocation + privateAmount + holderAmount != supply_) revert InvalidTokenConfig();
        uint256 liquidityAmount = liquidityAllocation - PACK_REWARD_RESERVE;
        nftHolderAllocation = holderAmount;
        _mint(liquidityWallet_, liquidityAmount);
        _mint(privateSaleWallet_, privateAmount);
        _mint(address(rewardsVault_), holderAmount);
        _mint(address(this), PACK_REWARD_RESERVE);
    }

    function _update(address from, address to, uint256 value) internal override {
        if (from == address(0) || to == address(0)) {
            super._update(from, to, value);
            return;
        }
        address pair = dexFactory.getPair(address(this), quoteToken);
        if (pair == address(0)) {
            super._update(from, to, value);
            return;
        }
        bool buy = from == pair;
        bool sell = to == pair;
        if (!buy && !sell) {
            super._update(from, to, value);
            return;
        }
        uint16 taxBps = buy ? buyTaxBps : sellTaxBps;
        uint16 dividendBps = buy ? buyDividendTaxBps : sellDividendTaxBps;
        if (taxBps == 0) {
            super._update(from, to, value);
            return;
        }
        uint256 dividendAmount = value * dividendBps / 10_000;
        uint256 operationsAmount = value * (taxBps - dividendBps) / 10_000;
        super._update(from, operationsWallet, operationsAmount);
        super._update(from, address(rewardsVault), dividendAmount);
        super._update(from, to, value - operationsAmount - dividendAmount);
        if (dividendAmount != 0) rewardsVault.notifyTokenReward(dividendAmount);
        emit TradeTaxCollected(from, to, operationsAmount, dividendAmount);
    }

    function fundPackRewards(address sale) external {
        if (msg.sender != ecosystemWallet || sale.code.length == 0 || packRewardsFunded[sale] || rewardsVault.baiToken() != address(this)) revert InvalidTokenConfig();
        packRewardsFunded[sale] = true;
        _transfer(address(this), sale, PACK_REWARD_RESERVE);
        emit PackRewardsFunded(sale, PACK_REWARD_RESERVE);
    }
}

/// @notice Transferable unopened pack NFTs. Transfers stay disabled until its VRF request is fulfilled.
contract BAITCGPackNFT is ERC721, Ownable {
    address public minter;
    uint256 public nextPackId = 1;
    string public imageBaseURI;
    mapping(uint256 => uint256) public requestOfPack;
    mapping(uint256 => uint256) public packOfRequest;
    mapping(uint256 => uint8) public tierOfPack;
    mapping(uint256 => bool) public transferable;

    error InvalidPack();
    error MinterAlreadySet();
    error OnlyMinter();
    error PackLocked();
    event MinterSet(address indexed minter);
    event PackMinted(address indexed buyer, uint256 indexed requestId, uint256 indexed packId, uint8 tier);
    event PackUnlocked(uint256 indexed requestId, uint256 indexed packId);
    event PackConsumed(uint256 indexed requestId, uint256 indexed packId, address indexed opener);

    constructor(address initialOwner, string memory imageBaseURI_) ERC721("BAI TCG Sealed Pack", "BAIPACK") Ownable(initialOwner) {
        if (bytes(imageBaseURI_).length == 0 || bytes(imageBaseURI_)[bytes(imageBaseURI_).length - 1] != bytes1("/")) revert InvalidPack();
        imageBaseURI = imageBaseURI_;
    }

    function setMinter(address minter_) external onlyOwner {
        if (minter != address(0) || minter_.code.length == 0) revert MinterAlreadySet();
        minter = minter_;
        emit MinterSet(minter_);
    }

    function mintPending(address buyer, uint256 requestId, uint8 tier) external returns (uint256 packId) {
        if (msg.sender != minter) revert OnlyMinter();
        if (buyer == address(0) || packOfRequest[requestId] != 0 || tier > 3) revert InvalidPack();
        packId = nextPackId++;
        requestOfPack[packId] = requestId;
        packOfRequest[requestId] = packId;
        tierOfPack[packId] = tier;
        _safeMint(buyer, packId);
        emit PackMinted(buyer, requestId, packId, tier);
    }

    function unlockByRequest(uint256 requestId) external {
        if (msg.sender != minter) revert OnlyMinter();
        uint256 packId = packOfRequest[requestId];
        if (packId == 0 || transferable[packId]) revert InvalidPack();
        transferable[packId] = true;
        emit PackUnlocked(requestId, packId);
    }

    function burnByRequest(uint256 requestId, address opener) external {
        if (msg.sender != minter) revert OnlyMinter();
        uint256 packId = packOfRequest[requestId];
        if (packId == 0 || ownerOf(packId) != opener || !transferable[packId]) revert InvalidPack();
        _burnRequest(requestId, packId, opener);
    }

    function burnPendingByRequest(uint256 requestId, address buyer) external {
        if (msg.sender != minter) revert OnlyMinter();
        uint256 packId = packOfRequest[requestId];
        if (packId == 0 || ownerOf(packId) != buyer || transferable[packId]) revert InvalidPack();
        _burnRequest(requestId, packId, buyer);
    }

    function _burnRequest(uint256 requestId, uint256 packId, address holder) private {
        delete packOfRequest[requestId];
        delete requestOfPack[packId];
        delete tierOfPack[packId];
        delete transferable[packId];
        _burn(packId);
        emit PackConsumed(requestId, packId, holder);
    }

    function tokenURI(uint256 packId) public view override returns (string memory) {
        ownerOf(packId);
        string memory status = transferable[packId] ? "VRF verified - unopened" : "VRF pending";
        string memory json = string.concat(
            '{"name":"BAI TCG Sealed Pack #', _toString(packId),
            '","description":"A sealed BAI TCG Season 01 pack. It is transferable after verifiable randomness is fulfilled and is burned when opened.","image":"',
            imageBaseURI, 'PACK-SEALED.svg","attributes":[{"trait_type":"Tier","value":"', _tierName(tierOfPack[packId]),
            '"},{"trait_type":"Status","value":"', status, '"}]}'
        );
        return string.concat("data:application/json;base64,", Base64.encode(bytes(json)));
    }

    function _update(address to, uint256 packId, address auth) internal override returns (address) {
        address from = _ownerOf(packId);
        if (from != address(0) && to != address(0) && !transferable[packId]) revert PackLocked();
        return super._update(to, packId, auth);
    }

    function _tierName(uint8 tier) private pure returns (string memory) {
        if (tier == 0) return "First Spark";
        if (tier == 1) return "Frontier Kit";
        if (tier == 2) return "Star Forge";
        return "Genesis Vault";
    }

    function _toString(uint256 value) private pure returns (string memory) {
        if (value == 0) return "0";
        uint256 temp = value;
        uint256 digits;
        while (temp != 0) { ++digits; temp /= 10; }
        bytes memory buffer = new bytes(digits);
        while (value != 0) { buffer[--digits] = bytes1(uint8(48 + value % 10)); value /= 10; }
        return string(buffer);
    }
}

/// @notice Fixed 10,000-pack season. Each pack contains five fixed-rarity NFT cards, revealed with Chainlink VRF.
contract BAITCGPackSale is ImmutableVRFConsumer, ReentrancyGuard {
    using SafeERC20 for IERC20;
    uint8 public constant PACK_COUNT = 4;
    uint8 public constant CARDS_PER_PACK = 5;
    uint8 public constant CARD_COUNT = 75;
    // One pack per VRF request keeps assignment inside Chainlink's callback gas ceiling.
    uint8 public constant MAX_PACKS_PER_TX = 1;
    uint256 public constant TOTAL_PACKS = 10_000;
    uint16 public constant LIQUIDITY_BPS = 5_000;
    uint16 public constant LEVEL1_BPS = 1_000;
    uint16 public constant LEVEL2_BPS = 300;
    uint256 public constant MAX_PACK_REWARDS = 92_500 ether;
    bytes32 public immutable vrfKeyHash;
    uint256 public immutable vrfSubscriptionId;
    uint16 public immutable requestConfirmations;
    uint32 public immutable callbackGasLimit;
    bool public immutable nativePayment;
    IERC20 public immutable usdt;
    BAITCGCards public immutable cards;
    BAITCGPackNFT public immutable packNFT;
    IERC20 public immutable baiToken;
    address public immutable liquidityWallet;
    address public immutable operationsWallet;
    address public immutable saleController;
    bool public saleEnabled;
    uint256[4] public packPrice;
    uint16[4] public packsRemaining;
    uint16[5][4] private _rarityRemaining;
    mapping(address => address) public inviterOf;
    mapping(uint256 => address) public requestBuyer;
    mapping(uint256 => uint8) public requestTier;
    mapping(uint256 => uint8) public requestQuantity;
    mapping(uint256 => bool) public requestFulfilled;
    mapping(uint256 => uint8[5]) private _assignedCodes;
    mapping(uint256 => uint256) public requestPackTokenId;
    mapping(uint256 => uint256) public requestPaid;
    mapping(uint256 => address) public requestInviter;
    mapping(uint256 => bool) public requestAddedInviter;
    mapping(uint256 => uint64) public requestTime;
    mapping(uint256 => bool) public purchaseSettled;
    mapping(uint256 => mapping(uint8 => bool)) public packOpened;
    uint16[75] public cardSupplyRemaining;
    uint256 public totalPacksSold;

    error InvalidSaleConfig();
    error SaleClosed();
    error InvalidQuantity();
    error TierSoldOut();
    error InvalidReferral();
    error RandomnessPending();
    error OnlyPackBuyer();
    error PackAlreadyOpened();
    error NoCardSupply();
    error RandomnessMappingFailed();
    error RefundNotAvailable();
    event PackPurchased(address indexed buyer, uint256 indexed requestId, uint8 tier, uint8 quantity, uint256 totalPaid, address inviter);
    event PackRandomnessReady(uint256 indexed requestId);
    event PackOpened(address indexed buyer, uint256 indexed requestId, uint8 packIndex, uint256[5] tokenIds);
    event PackRefunded(address indexed buyer, uint256 indexed requestId, uint8 tier, uint8 quantity, uint256 amount);
    event PackRewardPaid(address indexed recipient, uint256 indexed requestId, uint8 tier, uint256 amount);
    event SaleStatusChanged(bool enabled);

    constructor(
        address coordinator_, bytes32 keyHash_, uint256 subscriptionId_, uint16 confirmations_, uint32 callbackGasLimit_, bool nativePayment_,
        address usdt_, address cards_, address packNFT_, address baiToken_, address liquidityWallet_, address operationsWallet_, uint256[4] memory prices_
    ) ImmutableVRFConsumer(coordinator_) {
        if (keyHash_ == bytes32(0) || subscriptionId_ == 0 || confirmations_ < 3 || callbackGasLimit_ < 100_000 || callbackGasLimit_ > 2_500_000 ||
            usdt_.code.length == 0 || cards_.code.length == 0 || packNFT_.code.length == 0 || baiToken_.code.length == 0 || liquidityWallet_ == address(0) || operationsWallet_ == address(0)) revert InvalidSaleConfig();
        uint256[5][4] memory counts;
        counts[0] = [uint256(23_500),1_250,213,35,2];
        counts[1] = [uint256(12_900),1_650,375,68,7];
        counts[2] = [uint256(5_625),1_350,412,98,15];
        counts[3] = [uint256(1_500),625,275,87,13];
        uint16[4] memory initialPacks = [uint16(5_000),uint16(3_000),uint16(1_500),uint16(500)];
        uint256[5] memory rarityTotals;
        for (uint8 tier; tier < PACK_COUNT; ++tier) {
            if (prices_[tier] == 0) revert InvalidSaleConfig();
            packPrice[tier] = prices_[tier];
            packsRemaining[tier] = initialPacks[tier];
            uint256 sum;
            for (uint8 rarity; rarity < 5; ++rarity) {
                if (counts[tier][rarity] > type(uint16).max) revert InvalidSaleConfig();
                _rarityRemaining[tier][rarity] = uint16(counts[tier][rarity]);
                sum += counts[tier][rarity];
                rarityTotals[rarity] += counts[tier][rarity];
            }
            if (sum != uint256(initialPacks[tier]) * CARDS_PER_PACK) revert InvalidSaleConfig();
        }
        uint256[5] memory expected = [uint256(43_525),4_875,1_275,288,37];
        for (uint8 rarity; rarity < 5; ++rarity) if (rarityTotals[rarity] != expected[rarity]) revert InvalidSaleConfig();

        vrfKeyHash = keyHash_;
        saleController = msg.sender;
        vrfSubscriptionId = subscriptionId_;
        requestConfirmations = confirmations_;
        callbackGasLimit = callbackGasLimit_;
        nativePayment = nativePayment_;
        usdt = IERC20(usdt_);
        cards = BAITCGCards(cards_);
        packNFT = BAITCGPackNFT(packNFT_);
        baiToken = IERC20(baiToken_);
        liquidityWallet = liquidityWallet_;
        operationsWallet = operationsWallet_;
        for (uint8 code = 1; code <= CARD_COUNT; ++code) cardSupplyRemaining[code - 1] = cards.editionCapOfCode(code);
        _validateCardCaps();
    }

    function buyPacks(uint8 tier, uint8 quantity, address inviter) external nonReentrant returns (uint256 requestId) {
        if (!saleEnabled || !_packRewardsFunded()) revert SaleClosed();
        if (tier >= PACK_COUNT) revert InvalidSaleConfig();
        if (quantity == 0 || quantity > MAX_PACKS_PER_TX) revert InvalidQuantity();
        if (packsRemaining[tier] < quantity) revert TierSoldOut();
        address bound = inviterOf[msg.sender];
        bool addedInviter;
        if (bound == address(0) && inviter != address(0)) {
            if (inviter == msg.sender) revert InvalidReferral();
            inviterOf[msg.sender] = inviter;
            bound = inviter;
            addedInviter = true;
        } else if (bound != address(0) && inviter != address(0) && inviter != bound) revert InvalidReferral();

        uint256 total = packPrice[tier] * quantity;
        packsRemaining[tier] -= quantity;
        totalPacksSold += quantity;
        usdt.safeTransferFrom(msg.sender, address(this), total);
        requestId = s_vrfCoordinator.requestRandomWords(VRFV2PlusClient.RandomWordsRequest({
            keyHash: vrfKeyHash, subId: vrfSubscriptionId, requestConfirmations: requestConfirmations,
            callbackGasLimit: callbackGasLimit, numWords: 1,
            extraArgs: VRFV2PlusClient._argsToBytes(VRFV2PlusClient.ExtraArgsV1({nativePayment: nativePayment}))
        }));
        requestBuyer[requestId] = msg.sender;
        requestTier[requestId] = tier;
        requestQuantity[requestId] = quantity;
        requestPaid[requestId] = total;
        requestInviter[requestId] = bound;
        requestAddedInviter[requestId] = addedInviter;
        requestTime[requestId] = uint64(block.timestamp);
        requestPackTokenId[requestId] = packNFT.mintPending(msg.sender, requestId, tier);
        emit PackPurchased(msg.sender, requestId, tier, quantity, total, bound);
    }

    /// @notice The deployer controls the public launch switch. Sales stay closed until the reserve and site are ready.
    function setSaleEnabled(bool enabled) external {
        if (msg.sender != saleController) revert SaleClosed();
        if (enabled && !_packRewardsFunded()) revert SaleClosed();
        saleEnabled = enabled;
        emit SaleStatusChanged(enabled);
    }

    /// @notice Settle the USDT split after randomness arrives; funds remain refundable while VRF is pending.
    function settlePurchase(uint256 requestId) public nonReentrant {
        _settlePurchase(requestId);
    }

    function _settlePurchase(uint256 requestId) private {
        address buyer = requestBuyer[requestId];
        if (buyer == address(0) || !requestFulfilled[requestId]) revert RandomnessPending();
        if (purchaseSettled[requestId]) return;
        purchaseSettled[requestId] = true;
        uint256 total = requestPaid[requestId];
        uint256 liquidityAmount = total * LIQUIDITY_BPS / 10_000;
        usdt.safeTransfer(liquidityWallet, liquidityAmount);
        uint256 referralPaid;
        address level1Wallet = requestInviter[requestId];
        if (level1Wallet != address(0)) {
            uint256 level1 = total * LEVEL1_BPS / 10_000;
            usdt.safeTransfer(level1Wallet, level1);
            referralPaid += level1;
            address level2Wallet = inviterOf[level1Wallet];
            if (level2Wallet != address(0) && level2Wallet != buyer) {
                uint256 level2 = total * LEVEL2_BPS / 10_000;
                usdt.safeTransfer(level2Wallet, level2);
                referralPaid += level2;
            }
        }
        usdt.safeTransfer(operationsWallet, total - liquidityAmount - referralPaid);
    }

    /// @notice Return the full payment and restore pack capacity if VRF fails to fulfill within seven days.
    function refundExpired(uint256 requestId) external nonReentrant {
        address buyer = requestBuyer[requestId];
        if (buyer == address(0) || requestFulfilled[requestId] || purchaseSettled[requestId] || block.timestamp < uint256(requestTime[requestId]) + 7 days) revert RefundNotAvailable();
        purchaseSettled[requestId] = true;
        uint256 refund = requestPaid[requestId];
        requestPaid[requestId] = 0;
        uint8 quantity = requestQuantity[requestId];
        uint8 tier = requestTier[requestId];
        packsRemaining[tier] += quantity;
        totalPacksSold -= quantity;
        requestBuyer[requestId] = address(0);
        packNFT.burnPendingByRequest(requestId, buyer);
        if (requestAddedInviter[requestId]) inviterOf[buyer] = address(0);
        usdt.safeTransfer(buyer, refund);
        emit PackRefunded(buyer, requestId, tier, quantity, refund);
    }

    function fulfillRandomWords(uint256 requestId, uint256[] calldata randomWords) internal override {
        if (requestBuyer[requestId] == address(0) || requestFulfilled[requestId] || randomWords.length != 1) return;
        uint8 tier = requestTier[requestId];
        uint256 seed = randomWords[0];
        for (uint8 i; i < CARDS_PER_PACK; ++i) {
            uint8 rarity = _drawRarity(tier, uint256(keccak256(abi.encode(seed, i, "BAI_TCG_RARITY"))));
            _assignedCodes[requestId][i] = _drawCode(rarity, uint256(keccak256(abi.encode(seed, i, "BAI_TCG_CARD"))));
        }
        requestFulfilled[requestId] = true;
        packNFT.unlockByRequest(requestId);
        emit PackRandomnessReady(requestId);
    }

    function openPack(uint256 requestId, uint8 packIndex) external nonReentrant returns (uint256[5] memory tokenIds) {
        address buyer = requestBuyer[requestId];
        if (buyer == address(0)) revert OnlyPackBuyer();
        if (!requestFulfilled[requestId]) revert RandomnessPending();
        if (packIndex >= requestQuantity[requestId]) revert InvalidQuantity();
        if (packOpened[requestId][packIndex]) revert PackAlreadyOpened();
        if (packNFT.ownerOf(requestPackTokenId[requestId]) != msg.sender) revert OnlyPackBuyer();
        if (!purchaseSettled[requestId]) _settlePurchase(requestId);
        packOpened[requestId][packIndex] = true;
        packNFT.burnByRequest(requestId, msg.sender);
        for (uint8 i; i < CARDS_PER_PACK; ++i) {
            tokenIds[i] = cards.mintCard(msg.sender, _assignedCodes[requestId][i]);
        }
        uint256 reward = _packReward(requestTier[requestId]);
        baiToken.safeTransfer(msg.sender, reward);
        emit PackRewardPaid(msg.sender, requestId, requestTier[requestId], reward);
        emit PackOpened(msg.sender, requestId, packIndex, tokenIds);
    }

    function remainingRarity(uint8 tier, uint8 rarity) external view returns (uint16) {
        if (tier >= PACK_COUNT || rarity >= 5) revert InvalidSaleConfig();
        return _rarityRemaining[tier][rarity];
    }

    function packReward(uint8 tier) external pure returns (uint256) {
        return _packReward(tier);
    }

    function packRewardsFunded() external view returns (bool) {
        return _packRewardsFunded();
    }

    function _packRewardsFunded() private view returns (bool) {
        (bool ok, bytes memory result) = address(baiToken).staticcall(
            abi.encodeWithSignature("packRewardsFunded(address)", address(this))
        );
        return ok && result.length >= 32 && abi.decode(result, (bool));
    }

    function currentCardOdds(uint8 tier) external view returns (uint256[5] memory bps) {
        if (tier >= PACK_COUNT) revert InvalidSaleConfig();
        uint256 total;
        for (uint8 rarity; rarity < 5; ++rarity) total += _rarityRemaining[tier][rarity];
        if (total == 0) return bps;
        for (uint8 rarity; rarity < 5; ++rarity) bps[rarity] = uint256(_rarityRemaining[tier][rarity]) * 10_000 / total;
    }

    function _drawRarity(uint8 tier, uint256 randomValue) private returns (uint8) {
        uint256 total;
        for (uint8 rarity; rarity < 5; ++rarity) total += _rarityRemaining[tier][rarity];
        if (total == 0) revert NoCardSupply();
        uint256 pick = _uniformBelow(randomValue, total);
        for (uint8 rarity; rarity < 5; ++rarity) {
            uint16 available = _rarityRemaining[tier][rarity];
            if (pick < available) {
                _rarityRemaining[tier][rarity] = available - 1;
                return rarity;
            }
            pick -= available;
        }
        revert NoCardSupply();
    }

    function _drawCode(uint8 rarity, uint256 randomValue) private returns (uint8) {
        uint256 total;
        for (uint8 code = 1; code <= CARD_COUNT; ++code) if (cards.rarityOfCode(code) == rarity) total += cardSupplyRemaining[code - 1];
        if (total == 0) revert NoCardSupply();
        uint256 pick = _uniformBelow(randomValue, total);
        for (uint8 code = 1; code <= CARD_COUNT; ++code) {
            if (cards.rarityOfCode(code) != rarity) continue;
            uint16 available = cardSupplyRemaining[code - 1];
            if (pick < available) {
                cardSupplyRemaining[code - 1] = available - 1;
                return code;
            }
            pick -= available;
        }
        revert NoCardSupply();
    }

    /// @dev Rejection sampling maps a 256-bit VRF-derived value uniformly into [0, upperBound).
    /// Four bounded attempts avoid modulo bias without risking an unbounded VRF callback loop.
    function _uniformBelow(uint256 entropy, uint256 upperBound) private pure returns (uint256) {
        if (upperBound == 0) revert NoCardSupply();
        uint256 threshold;
        unchecked { threshold = (0 - upperBound) % upperBound; }

        uint256 candidate = entropy;
        for (uint8 attempt; attempt < 4; ++attempt) {
            if (candidate >= threshold) return candidate % upperBound;
            candidate = uint256(keccak256(abi.encode(entropy, attempt, "BAI_TCG_UNBIASED")));
        }
        revert RandomnessMappingFailed();
    }

    function _validateCardCaps() private view {
        uint256[5] memory totals;
        for (uint8 code = 1; code <= CARD_COUNT; ++code) totals[cards.rarityOfCode(code)] += cards.editionCapOfCode(code);
        if (totals[0] != 43_525 || totals[1] != 4_875 || totals[2] != 1_275 || totals[3] != 288 || totals[4] != 37) revert InvalidSaleConfig();
    }

    function _packReward(uint8 tier) private pure returns (uint256) {
        if (tier == 0) return 1 ether;
        if (tier == 1) return 5 ether;
        if (tier == 2) return 15 ether;
        if (tier == 3) return 100 ether;
        revert InvalidSaleConfig();
    }
}

/// @notice BAI/USDT marketplace with a fixed fee paid to the SSS-card reward vault.
contract BAITCGMarketplace is ReentrancyGuard, IERC721Receiver {
    using SafeERC20 for IERC20;
    struct Listing { address seller; uint128 price; bool active; }
    BAITCGCards public immutable cards;
    IERC20 public immutable usdt;
    IBAITCGRewardVault public immutable rewardsVault;
    uint16 public immutable feeBps;
    mapping(uint256 => Listing) public listings;
    uint256 private _expectedDepositTokenId;
    error InvalidListing();
    error NotSeller();
    error SelfPurchase();
    event Listed(uint256 indexed tokenId, address indexed seller, uint256 price);
    event ListingCancelled(uint256 indexed tokenId);
    event Sold(uint256 indexed tokenId, address indexed seller, address indexed buyer, uint256 price, uint256 fee);

    constructor(address cards_, address usdt_, address rewardsVault_, uint16 feeBps_) {
        if (cards_.code.length == 0 || usdt_.code.length == 0 || rewardsVault_.code.length == 0 || feeBps_ > 1_000) revert InvalidListing();
        cards = BAITCGCards(cards_);
        usdt = IERC20(usdt_);
        rewardsVault = IBAITCGRewardVault(rewardsVault_);
        feeBps = feeBps_;
    }

    function onERC721Received(address, address, uint256 tokenId, bytes calldata) external view returns (bytes4) {
        if (msg.sender != address(cards) || tokenId != _expectedDepositTokenId || tokenId == 0) revert InvalidListing();
        return IERC721Receiver.onERC721Received.selector;
    }

    function list(uint256 tokenId, uint128 price) external nonReentrant {
        if (price == 0 || cards.ownerOf(tokenId) != msg.sender || listings[tokenId].active) revert InvalidListing();
        listings[tokenId] = Listing(msg.sender, price, true);
        _expectedDepositTokenId = tokenId;
        cards.safeTransferFrom(msg.sender, address(this), tokenId);
        _expectedDepositTokenId = 0;
        emit Listed(tokenId, msg.sender, price);
    }

    function cancel(uint256 tokenId) external nonReentrant {
        Listing memory item = listings[tokenId];
        if (!item.active || item.seller != msg.sender) revert NotSeller();
        delete listings[tokenId];
        cards.safeTransferFrom(address(this), msg.sender, tokenId);
        emit ListingCancelled(tokenId);
    }

    function buy(uint256 tokenId) external nonReentrant {
        Listing memory item = listings[tokenId];
        if (!item.active) revert InvalidListing();
        if (item.seller == msg.sender) revert SelfPurchase();
        delete listings[tokenId];
        uint256 fee = uint256(item.price) * feeBps / 10_000;
        usdt.safeTransferFrom(msg.sender, address(this), item.price);
        usdt.safeTransfer(item.seller, uint256(item.price) - fee);
        if (fee != 0) {
            usdt.safeTransfer(address(rewardsVault), fee);
            rewardsVault.notifyMarketReward(fee);
        }
        cards.safeTransferFrom(address(this), msg.sender, tokenId);
        emit Sold(tokenId, item.seller, msg.sender, item.price, fee);
    }
}
