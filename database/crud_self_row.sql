DROP POLICY IF EXISTS users_policy ON users;
DROP POLICY IF EXISTS users_insert_policy ON users;
DROP POLICY IF EXISTS users_select_self ON users;
DROP POLICY IF EXISTS users_insert_self ON users;
DROP POLICY IF EXISTS users_update_self ON users;
DROP POLICY IF EXISTS users_delete_self ON users;

CREATE POLICY users_select_self ON users
FOR SELECT
USING (auth.uid() = id);

CREATE POLICY users_update_self ON users
FOR UPDATE
USING (auth.uid() = id);

CREATE POLICY users_delete_self ON users
FOR DELETE
USING (auth.uid() = id);

CREATE POLICY users_insert_self ON users
FOR INSERT
WITH CHECK (auth.uid() = id);