-- Function to check if current user is admin (bypassing RLS)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM users
    WHERE id = auth.uid() AND role = 'ADMIN'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update users policy to allow admins to see all users
-- We drop the restrictive 'users_select_self' if it exists
DROP POLICY IF EXISTS users_select_self ON users;
-- And the generic 'users_policy' if it exists
DROP POLICY IF EXISTS users_policy ON users;

CREATE POLICY users_select_policy ON users
FOR SELECT
USING (
    auth.uid() = id OR is_admin()
);

-- Update tournament_registrations policy
DROP POLICY IF EXISTS tournament_registrations_policy ON tournament_registrations;
CREATE POLICY tournament_registrations_policy ON tournament_registrations
FOR ALL
USING (
    auth.uid() = user_id OR is_admin()
);

-- Ensure other policies also use is_admin() if needed
-- For example, if you have other tables that admins need to see
