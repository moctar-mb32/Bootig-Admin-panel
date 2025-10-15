/*
  # Fix Profiles RLS Policies - Remove Infinite Recursion

  ## Changes
  1. Drop existing policies on profiles table that cause infinite recursion
  2. Create simplified policies that don't query profiles table within profiles policies
  3. Use direct auth.uid() checks instead of role-based subqueries

  ## Security Notes
  - Users can view and update their own profile
  - All authenticated users can insert their own profile (needed for signup)
  - Admin role checks will be handled at application level for other tables
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

-- Create new simplified policies without recursion
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Allow service role to manage all profiles (for admin operations via Edge Functions)
CREATE POLICY "Service role can manage profiles"
  ON profiles FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);