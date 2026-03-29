/*
  # Add ZK proof fields to stored_ids table

  1. Changes
    - Add columns for storing zero-knowledge proofs to the stored_ids table:
      - `age_proof` (text, nullable) - Stores the serialized age verification proof
      - `id_ownership_proof` (text, nullable) - Stores the serialized ID ownership proof
*/

-- Add columns for ZK proofs to stored_ids table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'stored_ids' AND column_name = 'age_proof'
  ) THEN
    ALTER TABLE stored_ids ADD COLUMN age_proof TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'stored_ids' AND column_name = 'id_ownership_proof'
  ) THEN
    ALTER TABLE stored_ids ADD COLUMN id_ownership_proof TEXT;
  END IF;
END $$;