CREATE TABLE IF NOT EXISTS physical_card_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chain_id bigint NOT NULL,
  wallet_address text NOT NULL,
  token_id numeric(78,0) NOT NULL,
  status text NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'in_review', 'approved', 'fulfilled', 'rejected')),
  privacy_consent boolean NOT NULL CHECK (privacy_consent),
  privacy_consent_at timestamptz NOT NULL DEFAULT now(),
  shipping_ciphertext text NOT NULL,
  encryption_iv text NOT NULL,
  encryption_tag text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (chain_id, token_id)
);

CREATE INDEX IF NOT EXISTS physical_card_claims_status_created_idx
  ON physical_card_claims (status, created_at DESC);
