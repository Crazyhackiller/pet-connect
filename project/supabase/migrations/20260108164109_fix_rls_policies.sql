-- Fix RLS policies to ensure everything works correctly

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Users can view all users" ON users;
DROP POLICY IF EXISTS "Users can view own user" ON users;
DROP POLICY IF EXISTS "Anyone can insert new users" ON users;
DROP POLICY IF EXISTS "Users can insert own record" ON users;

-- Users policies - Allow users to view their own record
CREATE POLICY "Users can view own user"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Allow users to view all users (for referrals, etc.)
CREATE POLICY "Users can view all users"
  ON users FOR SELECT
  TO authenticated
  USING (true);

-- Allow anyone to insert new users (for registration)
CREATE POLICY "Anyone can insert new users"
  ON users FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow authenticated users to insert their own record
CREATE POLICY "Users can insert own record"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Ensure cart_items can be queried with pets join
-- The existing policies should work, but let's verify pets are readable
DROP POLICY IF EXISTS "Anyone can view available pets" ON pets;
CREATE POLICY "Anyone can view available pets"
  ON pets FOR SELECT
  USING (true);

-- Make sure the foreign key relationship works for cart_items -> pets
-- This is handled by the pets SELECT policy above

-- Add a policy to allow users to view their own user data even if not fully authenticated
-- This helps with the getCurrentUser function
CREATE POLICY "Service role can view users"
  ON users FOR SELECT
  TO service_role
  USING (true);

