/*
  # Add WhatsApp Number to Sellers

  1. Changes
    - Add `whatsapp_number` column to `sellers` table
  
  2. Security
    - No changes to existing RLS policies
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'sellers' AND column_name = 'whatsapp_number'
  ) THEN
    ALTER TABLE sellers ADD COLUMN whatsapp_number text DEFAULT '';
  END IF;
END $$;
