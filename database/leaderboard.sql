-- -----------------------------------------------------------------------------
-- Leaderboard Feature Migration
-- -----------------------------------------------------------------------------

-- 1. Add points and tier columns to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS points INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS tier VARCHAR(20) DEFAULT 'Bronze';

-- 2. Create index for faster leaderboard queries
CREATE INDEX IF NOT EXISTS idx_users_points ON users(points DESC);

-- 3. Function to calculate tier based on points
CREATE OR REPLACE FUNCTION calculate_tier(p_points INTEGER)
RETURNS VARCHAR AS $$
BEGIN
    IF p_points >= 5000 THEN
        RETURN 'Platinum';
    ELSIF p_points >= 2500 THEN
        RETURN 'Gold';
    ELSIF p_points >= 1000 THEN
        RETURN 'Silver';
    ELSE
        RETURN 'Bronze';
    END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- 4. Trigger to automatically update tier when points change
CREATE OR REPLACE FUNCTION update_user_tier()
RETURNS TRIGGER AS $$
BEGIN
    NEW.tier := calculate_tier(NEW.points);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_user_tier ON users;
CREATE TRIGGER trigger_update_user_tier
    BEFORE INSERT OR UPDATE OF points ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_user_tier();

-- 5. RPC Function to get leaderboard
-- This function returns the top N users sorted by points
CREATE OR REPLACE FUNCTION get_leaderboard(limit_count INTEGER DEFAULT 50)
RETURNS TABLE (
    user_id UUID,
    full_name VARCHAR,
    avatar_url TEXT,
    points INTEGER,
    tier VARCHAR,
    rank BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        u.id as user_id,
        u.full_name,
        u.avatar_url,
        u.points,
        u.tier,
        RANK() OVER (ORDER BY u.points DESC) as rank
    FROM users u
    WHERE u.is_active = true
    ORDER BY u.points DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Grant permissions
GRANT EXECUTE ON FUNCTION get_leaderboard(INTEGER) TO authenticated, anon;
