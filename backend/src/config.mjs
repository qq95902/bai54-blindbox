import { isIP } from 'node:net';
import { ethers } from 'ethers';

const required = (name) => {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment setting: ${name}`);
  return value;
};

const address = (name) => {
  const value = process.env[name]?.trim();
  if (!value || !ethers.isAddress(value)) throw new Error(`${name} must be a valid EVM address`);
  return ethers.getAddress(value);
};

export function loadConfig(role) {
  const urls = required('BSC_RPC_URLS').split(',').map((v) => v.trim()).filter(Boolean);
  if (urls.length < 2) throw new Error('BSC_RPC_URLS must contain two independent RPC endpoints');
  const chainId = Number(process.env.BSC_CHAIN_ID || 56);
  if (!Number.isSafeInteger(chainId) || chainId <= 0) throw new Error('BSC_CHAIN_ID is invalid');

  const config = {
    role,
    port: Number(process.env.PORT || 8080),
    databaseUrl: required('DATABASE_URL'),
    chainId,
    rpcUrls: urls,
    contracts: {
      cards: address('TCG_CARDS_ADDRESS'),
      token: address('TCG_TOKEN_ADDRESS'),
      market: address('TCG_MARKET_ADDRESS'),
      packSale: address('TCG_PACK_SALE_ADDRESS'),
      packNft: address('TCG_PACK_NFT_ADDRESS'),
      vault: address('TCG_VAULT_ADDRESS')
    },
    deploymentBlocks: Object.fromEntries(['cards','token','market','packSale','packNft','vault'].map(name => {
      const key = `TCG_${name.replace(/[A-Z]/g, letter => `_${letter}`).toUpperCase()}_DEPLOYMENT_BLOCK`;
      const block = Number(process.env[key] || process.env.TCG_DEPLOYMENT_BLOCK || 0);
      if (!Number.isSafeInteger(block) || block < 1) throw new Error(`${key} must be the positive deployment block recorded on-chain`);
      return [name, block];
    })),
    confirmations: Number(process.env.INDEXER_CONFIRMATIONS || 12),
    blockRange: Number(process.env.INDEXER_BLOCK_RANGE || 1000),
    indexerMaxLagBlocks: Number(process.env.INDEXER_MAX_LAG_BLOCKS || 5000),
    metricsToken: process.env.METRICS_BEARER_TOKEN || ''
  };
  config.trustedProxyIps = (process.env.TRUSTED_PROXY_IPS || '').split(',').map((v) => v.trim()).filter(Boolean);
  if (config.trustedProxyIps.some((ip) => !isIP(ip.replace(/^::ffff:/i, '')))) {
    throw new Error('TRUSTED_PROXY_IPS must contain comma-separated proxy IP addresses');
  }

  if (!Number.isSafeInteger(config.port) || config.port < 1 || config.port > 65535) throw new Error('PORT is invalid');
  if (!Number.isSafeInteger(config.confirmations) || config.confirmations < 1) throw new Error('INDEXER_CONFIRMATIONS is invalid');
  if (!Number.isSafeInteger(config.blockRange) || config.blockRange < 1 || config.blockRange > 5000) throw new Error('INDEXER_BLOCK_RANGE must be 1..5000');
  if (!Number.isSafeInteger(config.indexerMaxLagBlocks) || config.indexerMaxLagBlocks < 0 || config.indexerMaxLagBlocks > 1_000_000) throw new Error('INDEXER_MAX_LAG_BLOCKS must be 0..1000000');

  return config;
}
