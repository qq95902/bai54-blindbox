CREATE INDEX IF NOT EXISTS chain_events_tcg_pack_refund_idx
  ON chain_events (chain_id, contract_address, (args->>'requestId'))
  WHERE event_name = 'PackRefunded';
