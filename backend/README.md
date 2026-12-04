# BAI TCG API (BSC Testnet)

Read-only API and event indexer for the six BAI TCG contracts. User purchases, NFT transfers, market trades, and reward claims are signed by the user's wallet and sent directly to BSC; this service stores no user keys and signs no transactions.

## Services

- `api.mjs`: chain readiness, indexed card ownership, pack request history, active market listings, referral totals, reward-day discovery, and protected Prometheus metrics.
- `indexer.mjs`: confirmed contract logs, PostgreSQL event journal and cursors, reorg rewind, and a database advisory lock for a single indexer.
- PostgreSQL: keep private, TLS-enabled, and backed up.

## Configuration

`backend/.env.example` is prefilled with the six BSC Testnet addresses and deployment blocks from `deployments/bai-tcg-bsc-testnet-v2.json`. Copy it to `.env` and set:

- `API_DOMAIN` to the API hostname (for example `api.baitcg.shop`) and point its DNS A/AAAA records at the VPS.
- `POSTGRES_PASSWORD` to `openssl rand -hex 32` output.
- `METRICS_BEARER_TOKEN` to a separate long random value.
- `PHYSICAL_CLAIMS_ENCRYPTION_KEY` to `openssl rand -hex 32` output. Back this key up securely; shipping requests cannot be decrypted if it is lost.
- `PHYSICAL_CLAIMS_ADMIN_TOKEN` to a different long random value. It protects the private shipping-fulfillment endpoint.
- `PUBLIC_SITE_ORIGINS` to the exact GitHub Pages and/or production website origins.
- `BSC_RPC_URLS` to two independent BSC Testnet RPC endpoints. The sample public endpoints are a starting point; use reliable provider endpoints for sustained service.

Compose provisions PostgreSQL on a private Docker network with a persistent volume; it does not publish a database port. Caddy terminates HTTPS automatically for `API_DOMAIN`. The API trusts forwarded client addresses only from Caddy's fixed private-network address. Do not publish port 8080 or expose PostgreSQL.

The service does not need a keeper key: Chainlink VRF fulfills pack requests, and users initiate opening and reward claims from their wallets.

Physical-card claim addresses are encrypted with AES-256-GCM before database storage. The claimant signs a one-time, expiring message; the API verifies the current NFT owner against the configured chain before accepting the request. Consent is required and timestamped. Fulfillment staff can retrieve decrypted requests only through `GET /v1/admin/tcg/physical-claims` with `Authorization: Bearer $PHYSICAL_CLAIMS_ADMIN_TOKEN`. Keep both claim secrets off the website and out of source control. The schema migration is applied by the API at startup.

## Run

From this directory, after DNS points to the VPS and `.env` is configured:

```sh
npm ci
docker compose --env-file .env up -d --build
docker compose ps
docker compose logs -f postgres api indexer caddy
```

Check `https://$API_DOMAIN/readyz` returns `{"status":"ready","chainId":97,...}` and `https://$API_DOMAIN/v1/status` reports a running indexer, all six contract cursors, and `indexer.ready: true`. The first index pass starts at the recorded deployment blocks and may take time to catch up. `/readyz` checks API, database, and chain availability; it does not mean history indexing is caught up. `/metrics` requires its bearer token.

Once the API is ready, set `TCG_FRONTEND_API_URL=https://$API_DOMAIN` in the repository's `.env.tcg-testnet`, then run from the repository root:

```sh
node scripts/configure-tcg-frontend.mjs --network testnet
```

That command verifies API readiness, chain ID, and indexer freshness before writing `tcg-v2/config.js`. The current VPS API reports a live indexer heartbeat and all six contract cursors within the configured lag threshold. Redeploy the Pages/site bundle after changing frontend configuration.

## Read endpoints

- `GET /v1/tcg/cards?address=0x…`: current NFT ownership reconstructed from transfers.
- `GET /v1/tcg/packs?address=0x…`: current unopened Pack NFT ownership reconstructed from mint and transfer events, with VRF and refund state.
- `GET /v1/tcg/market`: active listings reconstructed from market events; currently returns at most 500 listings.
- `GET /v1/tcg/referrals?address=0x…`: first- and second-level purchase totals.
- `GET /v1/tcg/rewards?address=0x…`: reward token/day pairs; the frontend verifies claimable amounts against the vault.
- `GET /v1/tcg/physical-claims/status`: returns whether encrypted shipping claims are configured. The page checks this before showing the address form.
- `POST /v1/tcg/physical-claims/challenge` and `POST /v1/tcg/physical-claims`: request and submit a signed off-chain physical-card claim. The shipping address is not written to the blockchain. Both a 32-byte encryption key and a strong admin token are required before the API accepts claims.

Event amounts are raw token units. The frontend formats them using each token's decimals.
