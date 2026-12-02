CREATE INDEX IF NOT EXISTS chain_events_tcg_minted_token_idx
  ON chain_events (chain_id, contract_address, (args->>'tokenId'))
  WHERE event_name = 'CardMinted';

CREATE INDEX IF NOT EXISTS chain_events_tcg_pack_buyer_idx
  ON chain_events (chain_id, contract_address, lower(args->>'buyer'), block_number DESC)
  WHERE event_name = 'PackPurchased';

CREATE INDEX IF NOT EXISTS chain_events_tcg_pack_request_idx
  ON chain_events (chain_id, contract_address, (args->>'requestId'), block_number DESC, transaction_index DESC, log_index DESC)
  WHERE event_name IN ('PackPurchased','PackRandomnessReady','PackOpened');

CREATE INDEX IF NOT EXISTS chain_events_tcg_market_token_idx
  ON chain_events (chain_id, contract_address, (args->>'tokenId'), block_number DESC, transaction_index DESC, log_index DESC)
  WHERE event_name IN ('Listed','ListingCancelled','Sold');
