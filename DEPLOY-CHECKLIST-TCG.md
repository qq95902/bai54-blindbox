# TCG release verification status

Current status (2026-12-04): **The repository contains a BSC Testnet deployment record. Local contract compilation and 85 sandbox checks pass. I could not re-verify the live VPS/API or complete wallet-driven acceptance during this pass, so server health and end-to-end release readiness are unconfirmed. Mainnet is not in scope.** The canonical operating guide is [README-tcg-bsc-deploy.md](README-tcg-bsc-deploy.md).

## Verified locally

- `npm run compile:tcg`: passed.
- `npm run sandbox:tcg`: passed 85 checks covering catalog, 1 billion BAI allocation, NFT-holder claims, pack purchase/opening, VRF, transfers, market fees, rewards, and refunds.
- JavaScript syntax checks across backend, deployment scripts, and sandbox scripts: passed.
- `git diff --check`: passed.
- Ganache emitted a µWS native-binding compatibility warning under Node 23 and used its JavaScript fallback; the completed TCG simulation still passed.

The TCG model allocates 500,000,000 BAI (50%) to 50,000 card NFTs at 10,000 BAI each, 100,000,000 BAI (10%) to private sale and marketing, and 400,000,000 BAI (40%) to liquidity plus pack rewards. The 40% is 399,907,500 BAI to the liquidity wallet plus a 92,500 BAI pack-reward reserve. Pack-sale USDT proceeds separately send 50% to the liquidity wallet.

## Previously recorded Testnet snapshot (not re-verified on 2026-12-04)

- An earlier review recorded the public site and API returning HTTP 200 and the API, PostgreSQL, Caddy, and indexer containers healthy. This is historical evidence only; it has not been reproduced in this pass.
- The earlier review recorded Chain ID 97 and six indexer cursors 22 blocks behind. Current chain height, cursors, heartbeats, and container state remain unconfirmed.
- GitHub Pages workflow run #167 for commit `055e817` completed successfully. The published branch source contains the token-swap tab and physical-card claim entry. The custom domain and API could not be fetched from this environment, so their live responses remain unverified.
- The swap page checks the configured router/factory and disables quoting and swaps when no usable pair or liquidity exists. No pair address is in the deployment record. Testnet RPC lookup and wallet-signed swap acceptance were unavailable during this pass.
- The indexer had initially failed because ethers v6 exposes a log's position as `index`, while the service read `logIndex`. The VPS indexer source was patched to accept either field, rebuilt, and restarted. The historical backlog cleared, and cursors advanced to the safe head.
- The updated API status handler is deployed on the VPS. It reports per-contract cursors, the safe head, indexer heartbeat, maximum lag, and the allowed lag threshold. The frontend configuration endpoint checks indexer readiness before enabling indexed data.
- `NODE_EXTRA_CA_CERTS=/etc/ssl/cert.pem npm run deploy:testnet:check` passed against the existing BSC Testnet deployment record and on-chain contracts. It sent no transaction and did not require a local private key.

An HTTP 200 from `/readyz` confirms API/database/chain availability; it does not by itself prove history indexing is caught up. Re-run live checks before relying on any historical snapshot.

## Remaining testnet gates

- The read-only deployment preflight could not complete during this pass because the configured BSC Testnet RPC hostname did not resolve in this environment; no transaction was sent. A prior preflight was recorded as passing, but that result was not reproduced.
- Local frontend configuration and the deployment record point to BSC Testnet and `https://api.baitcg.shop`.
- Run wallet acceptance: connect/switch network, quote-token approval, pack purchase, sealed-pack transfer, VRF fulfillment, opening, five card NFTs, NFT transfer, marketplace list/buy/cancel, claim, refund timeout, token swap when a pool exists, and phone-wallet browser checks.
- The local `backend/.env` does not contain `PHYSICAL_CLAIMS_ENCRYPTION_KEY` or `PHYSICAL_CLAIMS_ADMIN_TOKEN`; the local physical-card claim API therefore returns `physical_claims_not_configured`. VPS values were not verified. Do not collect shipping addresses until the live API is configured and checked.
- No BAI/test-USDT pair appears in the deployment record or swap deployment notes. Live chain state could not be queried, so create/fund the testnet pair and verify it before enabling swaps.
- Pack sales remain closed by default; do not open them until the end-to-end acceptance above passes.

## Mainnet blockers

- `.env.tcg-mainnet` and a mainnet deployment record are absent. No mainnet deployment or transaction has been made.
- Mainnet wallet deployment is not implemented in the browser-wallet flow; the current wallet deployment page is restricted to BSC Testnet.
- Verify the production quote-token issuer/contract, immutable IPFS metadata, role wallets, funded VRF v2.5 subscription, production API/indexer, monitoring, backups, and recovery plan before a mainnet launch.
