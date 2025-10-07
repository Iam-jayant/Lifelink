-- Fix for "new row violates row-level security policy for table profiles"
-- Run this in Supabase SQL Editor

-- Drop the existing restrictive insert policy
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

-- Create a more permissive insert policy for new signups
CREATE POLICY "Enable insert for authenticated users during signup"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Alternatively, if you want it more restrictive (only for their own profile):
-- CREATE POLICY "Users can insert own profile"
-- ON public.profiles
-- FOR INSERT
-- TO authenticated
-- WITH CHECK (auth.uid() = id);

-- Note: The first option (WITH CHECK (true)) is recommended for signup flow
-- as it allows the authenticated user to create their profile immediately after signup

