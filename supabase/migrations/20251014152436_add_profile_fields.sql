/*
  # Add Profile Fields for User Management

  ## Overview
  Adds additional fields to the profiles table for enhanced user information.

  ## 1. New Columns
    - `id_number` (text) - User's identification number
    - `whatsapp` (text) - WhatsApp phone number
    - `type_of_compt` (text) - Type of account/compartment

  ## 2. Changes
    - Add three new nullable columns to profiles table
    - These fields can be updated by users or admins

  ## 3. Security
    - Existing RLS policies will apply to these new columns
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'id_number'
  ) THEN
    ALTER TABLE profiles ADD COLUMN id_number text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'whatsapp'
  ) THEN
    ALTER TABLE profiles ADD COLUMN whatsapp text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'type_of_compt'
  ) THEN
    ALTER TABLE profiles ADD COLUMN type_of_compt text;
  END IF;
END $$;