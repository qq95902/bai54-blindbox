# BAI Token Swap · BSC Testnet

The Token Swap page routes BAI and the configured test USDT through PancakeSwap V2 on BNB Smart Chain Testnet (chain ID 97). Swaps are sent from the connected browser wallet. The backend does not custody tokens, approve transactions, or hold signing keys.

## Testnet configuration

- BAI: `0x301f24Ee594980218A31FafDa4398430Cb4D6713`
- Test USDT (6 decimals): `0xdB6e83f45987ec85029c8530BD7f38C8117F0D47`
- PancakeSwap V2 router: `0x9Ac64Cc6e4415144C455BD8E4837Fea55603e5c3`
- PancakeSwap V2 factory: `0xB7926C0430Afb07AA7DEfDE6DA862aE0Bde767bc`
- Current on-chain BAI trade tax: buy 3%, sell 5%; the page reads these values from the token contract.

## Before testing a trade

The deployment record currently does not show a BAI/test-USDT pair. Until a pair exists and has both assets funded, the page correctly displays “Pool not found”, does not fabricate a quote, and disables trades. Create and fund the pair on testnet, then reload the Swap page. Never use production funds on the testnet UI.

## Wallet flow

1. Connect a wallet on BNB Smart Chain Testnet and fund it with test BNB, test USDT, or BAI as needed.
2. Enter an amount. The page requests an on-chain V2 quote, applies the BAI tax and the selected 0.5%, 1%, or 2% slippage tolerance, and shows minimum received.
3. For a sell, approve the exact BAI amount first. The approval and swap each require a wallet confirmation. A buy only spends test USDT and requires its approval when allowance is insufficient.
4. The page waits for confirmation and links the transaction to the BSC testnet explorer.

The quote is indicative and can change before confirmation. Review the token, amount, network, and minimum received in the wallet. Approval and swaps are separate on-chain transactions.
