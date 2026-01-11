-- Add INSERT policy for users table to allow registration
-- This allows anyone to insert a new user record (for registration)
-- Note: This policy allows anonymous users to register
CREATE POLICY "Anyone can insert new users"
  ON users FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Also allow authenticated users to insert their own record if id matches auth.uid()
-- This is useful when creating user via Supabase Auth first
CREATE POLICY "Users can insert own record"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Alternative: Create a function to handle user registration that bypasses RLS
-- This is more secure as it can validate data before inserting
CREATE OR REPLACE FUNCTION public.create_user_profile(
  p_id uuid,
  p_name text,
  p_email text,
  p_phone text,
  p_password_hash text,
  p_referral_code text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  -- Validate that email or phone is provided
  IF p_email IS NULL AND p_phone IS NULL THEN
    RAISE EXCEPTION 'Either email or phone must be provided';
  END IF;

  -- Insert the user
  INSERT INTO public.users (
    id,
    name,
    email,
    phone,
    password_hash,
    referral_code,
    coins
  ) VALUES (
    p_id,
    p_name,
    p_email,
    p_phone,
    p_password_hash,
    p_referral_code,
    0
  )
  RETURNING id INTO v_user_id;

  RETURN v_user_id;
END;
$$;

-- Grant execute permission to anonymous and authenticated users
GRANT EXECUTE ON FUNCTION public.create_user_profile TO anon, authenticated;

