/*
  # Create stored IDs table

  1. New Tables
    - `stored_ids`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles.id)
      - `name` (text)
      - `original_id` (text)
      - `random_id` (text)
      - `date_of_birth` (text)
      - `age` (integer)
      - `document_image` (text, nullable)
      - `created_at` (timestamp)
  2. Security
    - Enable RLS on `stored_ids` table
    - Add policies for authenticated users to manage their own stored IDs
*/

CREATE TABLE IF NOT EXISTS stored_ids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  original_id TEXT NOT NULL,
  random_id TEXT NOT NULL,
  date_of_birth TEXT NOT NULL,
  age INTEGER NOT NULL,
  document_image TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE stored_ids ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own stored IDs"
  ON stored_ids
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own stored IDs"
  ON stored_ids
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own stored IDs"
  ON stored_ids
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own stored IDs"
  ON stored_ids
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);