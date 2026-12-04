# TCG release verification status

Checked: 2026-12-04. The contracts are recorded as deployed on BNB Smart Chain Testnet (chain ID 97). GitHub Pages deployment is complete. The custom domain currently serves an older VPS copy, and the VPS physical-claim API is not updated; therefore the complete domain/API release is not yet accepted.

## Verified

- `npm run compile:tcg` passed.
- `npm run sandbox:tcg` passed 85 checks for supply allocation, card claims, packs, VRF flows, transfers, marketplace fees, rewards, and refunds.
- JavaScript syntax checks and `git diff --check` passed.
- `NODE_EXTRA_CA_CERTS=/etc/ssl/cert.pem npm run deploy:testnet:check` passed against the existing chain-97 deployment. It checked deployed bytecode, token balances, router/factory, and contract wiring without sending a transaction.
- GitHub Pages run #171 for commit `a25693d` succeeded. `https://qq95902.github.io/bai54-blindbox/` and `/mobile-preview.html` returned HTTP 200; the Pages workflow publishes the current TCG at its root and copies the mobile preview.
- `https://baitcg.shop/` returned HTTP 200, and `https://api.baitcg.shop/readyz` returned `{"status":"ready","chainId":97,"blockNumber":146457469}` during this check.
- Read-only PancakeSwap factory query returned no BAI/test-USDT pair (`0x0000000000000000000000000000000000000000`). Swap quotes and transactions must stay disabled until the pair is created and funded.

## Confirmed release gaps

- `baitcg.shop` is served by the VPS Caddy server; its `Last-Modified` was 2026-12-03, so GitHub Pages success did not update the live VPS copy. `/mobile-preview.html` on the custom domain returned 404. The latest source is available on GitHub Pages, but the VPS static files were not updated in this pass.
- The VPS `/v1/tcg/physical-claims/status` returned HTTP 404. The new physical-card claim API is not deployed there, so the address form cannot be accepted yet.
- The VPS backend must receive the current `backend/` code, apply migration `007_physical_card_claims.sql`, and set `PHYSICAL_CLAIMS_ENCRYPTION_KEY` plus `PHYSICAL_CLAIMS_ADMIN_TOKEN` before address collection. The local `.env` does not contain these values. Do not put them in GitHub or expose them in chat.
- The BAI/test-USDT pair is absent. No wallet-signed swap, card-pack purchase/opening, NFT transfer, market order, claim, or phone-wallet acceptance was performed in this pass.
- A full sellout simulation is currently being rerun; it has not completed and must not be described as passed.

## Token allocation checked in source

- Total supply: 1,000,000,000 BAI.
- Cardholder allocation: 500,000,000 BAI across 50,000 card NFTs, 10,000 BAI each.
- Private sale and marketing: 100,000,000 BAI.
- Liquidity plus pack rewards: 400,000,000 BAI, including 92,500 BAI reserved for pack rewards and 399,907,500 BAI allocated to liquidity.

## Mainnet

No mainnet deployment or transaction has been made. The current site is explicitly labeled BSC Testnet; keep that label accurate during testnet acceptance.
