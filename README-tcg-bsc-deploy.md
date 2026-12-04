# BAI TCG · BSC release guide

This is the single current deployment guide for the TCG contracts and site. The package deployment commands target `scripts/deploy-tcg-bsc.mjs`. The blind-box deployment path is archived and is not part of this release.

## Network and external services

- BSC Mainnet: Chain ID `56`; Testnet: Chain ID `97`.
- Mainnet RPC: configure a production RPC in `.env.tcg-mainnet`. [BNB Chain's RPC list](https://docs.bnbchain.org/bnb-smart-chain/developers/json_rpc/json-rpc-endpoint/) includes `https://bsc-dataseed.bnbchain.org`, but its public mainnet endpoints disable `eth_getLogs`; use an archival/indexing provider for the backend and verify its log-query support.
- The deploy script supplies the PancakeSwap V2 router and Chainlink VRF v2.5 coordinator/key hash defaults for each network. Confirm the current [Chainlink supported-network settings](https://docs.chain.link/vrf/v2-5/supported-networks), billing mode, subscription funding, and callback limits before signing. VRF v1/v2 shut down in November 2026; the contracts use v2.5.
- Verify the configured [PancakeSwap V2 router](https://docs.pancakeswap.finance/welcome-to-pancakeswap/contact-us/faq/troubleshooting) against PancakeSwap's current official guidance before deploying.
- Each network needs its own VRF v2.5 subscription, funded in the selected asset and owned by the deployment signer. Deployment registers the pack-sale contract as a consumer.
- Keep RPC credentials, private-key files, database credentials, and production API secrets outside Git. Key files must be absolute paths outside this repository.

## Immutable launch settings

The deployment records and on-chain contracts fix the season catalog, edition caps, quote token, four pack prices, tax rates, reward splits, market fee, and role wallets. Review them as a single signed-off launch sheet before deployment. A wrong immutable value requires a new season deployment.

BAI's 1,000,000,000 supply is allocated as 500,000,000 BAI (50%) to card-NFT holders, 100,000,000 BAI (10%) to the combined private-sale and marketing wallet, and 400,000,000 BAI (40%) to liquidity and pack-opening rewards. Each of the 50,000 card NFTs can claim 10,000 BAI once; the current NFT owner may claim, and an unclaimed allocation follows the NFT when it transfers. The 40% liquidity-and-pack-reward allocation consists of 399,907,500 BAI minted to the liquidity wallet and a separate 92,500 BAI reserve held by the token contract for pack rewards. `BAI_ECOSYSTEM_WALLET` is the one-time pack-reward funding operator and receives no initial BAI allocation. Pack-sale proceeds independently route 50% of USDT to the configured liquidity wallet. The deployment does not create a BAI/USDT pool or lock LP tokens.

Season 01 has 10,000 packs, five cards per pack, and 50,000 card NFT editions. Tier pack counts are 5,000 / 3,000 / 1,500 / 500. Pack rewards total 92,500 BAI and are funded from the separate reserve before sale readiness. Pack proceeds route 50% of USDT to the liquidity wallet, 10% to the direct inviter, up to 3% to the second inviter, and the remainder to operations. The 1.88 USDT pack price is independent of BAI's token allocation; it does not set a BAI/USDT exchange rate.

## Prepare and verify

1. Use Node `>=22 <24` and install the lockfile with `npm ci`.
2. Create `.env.tcg-testnet` or `.env.tcg-mainnet` from the matching example. Fill every placeholder. On mainnet, set the approved quote-token address explicitly; the preflight checks contract code, symbol, and decimals, and requires symbol `USDT` because the site displays prices in USDT. These checks do not establish token issuer, backing, or redemption rights.
3. Run `npm run prepare:tcg-art`, then upload all 75 card images and the sealed-pack image to one immutable IPFS directory. Run `npm run prepare:tcg-metadata -- --image-base-uri=ipfs://<CID>/` and set the same value as `TCG_CARD_IMAGE_BASE_URI`.
4. Configure the network RPC, role wallets, prices, tax/reward parameters, and a funded VRF v2.5 subscription owned by the deployer. If the pack-reward operator differs from the deployer, run `npm run fund:tcg:rewards -- --network mainnet --execute` with that operator's key file; the 92,500 BAI is released from the rewards vault, not from the operator's wallet.
5. Configure and deploy the matching backend/indexer using [backend/README.md](backend/README.md). It needs the deployed contract addresses and deployment blocks. Before frontend configuration, `/readyz` must report `ready` on the matching chain and `/v1/status` must report `indexer.ready: true` with all six contract cursors caught up within `INDEXER_MAX_LAG_BLOCKS`.
6. Run the local release checks:

   ```sh
   npm run compile:tcg
   npm run sandbox:tcg
   npm run sandbox:sellout
   npm run sandbox:simulate
   git diff --check
   node --check tcg-v2/tcg.js
   node --check tcg-v2/config.js
   ```

7. Run the read-only deployment preflight for the intended network:

   ```sh
   npm run deploy:testnet:check
   npm run deploy:mainnet:check
   ```

   The preflight verifies environment values, key-file location/format, catalog/artwork, chain ID, contract code, quote-token symbol/decimals, deployer balance, and VRF subscription ownership/funding. It makes no transactions. A successful preflight is required before deployment.

## Testnet deployment and acceptance

Deploy to Testnet first and verify the full browser-wallet flow before preparing a mainnet signer:

```sh
npm run deploy:testnet
npm run fund:tcg:rewards -- --network testnet --execute
npm run configure:tcg:frontend:testnet
```

The Node deployment uses the key file. For an EIP-1193 wallet deployment, use `npm run deploy:testnet:wallet`; it is Testnet-only. Do not point it at a mainnet wallet.

On Testnet, verify wallet connect, account/chain changes, quote-token approval, pack purchase, sealed-pack NFT, VRF fulfillment, opening, five distinct card Token IDs, NFT transfers, marketplace listing/buy/cancel, reward claims, refund timeout, API/indexer recovery, and mobile browser layout. Pack sales are closed by default. After the reward reserve is funded and acceptance passes, the deployment wallet can open or close sales from the Card Packs page; the contract enforces this state for direct callers too.

## Mainnet release sequence

After Testnet acceptance and final review, prepare `.env.tcg-mainnet` from `.env.tcg-mainnet.example`. Do not copy the Testnet deployment record or keys. Then:

1. Review the exact signer addresses against each role-wallet setting and confirm the production quote token is verified, liquid, and reports symbol `USDT`. BscScan labels `0x55d398326f99059fF775485246999027B3197955` Binance-Peg BSC-USD. [Tether lists BNB Smart Chain as a supported protocol](https://tether.to/en/supported-protocols/), but its BNB Smart Chain section currently gives an XAU₮ address and no USD₮ contract address. A matching ticker alone does not establish that Tether issues or redeems the chosen token; verify the exact quote-token issuer and contract before setting prices in USDT.
2. Confirm BNB for deployment gas, funded mainnet VRF v2.5 subscription, immutable IPFS assets, production API/indexer readiness, monitoring, database backups, and recovery procedures.
3. Run `npm run deploy:mainnet:check`. Resolve every failure; do not bypass checks.
4. Review the printed deployment parameters and deployment record path with the launch owner. Deployment is irreversible.
5. Only after explicit operational sign-off, run `npm run deploy:mainnet` and separately fund the 92,500 BAI reward reserve if the deployer is not the ecosystem wallet.
6. Verify every contract and configuration transaction on BscScan. Configure the mainnet frontend only after the production backend reports ready:

   ```sh
   npm run configure:tcg:frontend:mainnet
   ```

7. Deploy the matching site build and re-run wallet, purchase, reveal, NFT, market, reward, API, and phone-browser checks on the production origin. The deployment wallet opens sales from the Card Packs page only after those checks pass.

`npm run deploy:mainnet` broadcasts irreversible transactions. `npm run configure:tcg:frontend:mainnet` writes the production chain addresses and API origin into `tcg-v2/config.js`; never publish a build with Testnet configuration as a Mainnet site.
