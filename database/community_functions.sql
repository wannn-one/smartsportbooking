-- #############################################################################
-- Community Feature Functions & Types
-- #############################################################################

-- -----------------------------------------------------------------------------
-- 1. Custom Type for Post Details
--    - Defines the structure for the data returned by our post-fetching functions.
--    - This composite type simplifies client-side data handling.
-- -----------------------------------------------------------------------------
DROP TYPE IF EXISTS post_details CASCADE;
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'post_details') THEN
        CREATE TYPE post_details AS (
            post_id UUID,
            content TEXT,
            created_at TIMESTAMPTZ,
            user_id UUID,
            username TEXT,
            full_name TEXT,
            avatar_url TEXT,
            likes_count BIGINT,
            reply_count BIGINT,
            is_liked_by_user BOOLEAN
        );
    END IF;
END$$;

-- -----------------------------------------------------------------------------
-- 2. Function: get_posts_for_user
--    - The main function to fetch community posts based on different filters.
--    - Handles 'all' and 'following' feeds.
--    - Designed to be extensible for 'popular' and 'tag' based filters later.
--
-- Parameters:
--    - p_filter_type: TEXT ('all', 'following')
--    - p_user_id: UUID (the ID of the user requesting the feed)
-- -----------------------------------------------------------------------------
-- Temporary comment to force function update
CREATE OR REPLACE FUNCTION get_posts_for_user(
    p_filter_type TEXT,
    p_user_id UUID
)
RETURNS SETOF post_details AS $$
BEGIN
    -- This query is designed to be modular. The main CTE, `base_posts`,
    -- will change based on the filter type.
    RETURN QUERY
    WITH base_posts AS (
        SELECT p.id
        FROM posts p
        WHERE
            p.parent_post_id IS NULL -- Only fetch top-level posts
            AND (
                -- If filter is 'all', return all posts.
                LOWER(p_filter_type) = 'all'
                OR
                -- If filter is 'following', return posts from users the current user follows.
                (LOWER(p_filter_type) = 'following' AND p.user_id IN (
                    SELECT following_id FROM user_follows WHERE follower_id = p_user_id
                ))
            )
    ),
    -- Aggregate like counts for each post
    likes_agg AS (
        SELECT post_id, count(*) AS total_likes
        FROM post_likes
        GROUP BY post_id
    ),
    -- Aggregate reply counts for each post
    replies_agg AS (
        SELECT parent_post_id, count(*) AS total_replies
        FROM posts
        WHERE parent_post_id IS NOT NULL
        GROUP BY parent_post_id
    )
    -- Final SELECT statement to shape the data into the `post_details` type
    SELECT
        p.id AS post_id,
        p.content,
        p.created_at,
        p.user_id,
        prof.username,
        prof.full_name,
        prof.avatar_url,
        COALESCE(l.total_likes, 0) AS likes_count,
        COALESCE(r.total_replies, 0) AS reply_count,
        EXISTS(
            SELECT 1
            FROM post_likes pl
            WHERE pl.post_id = p.id AND pl.user_id = p_user_id
        ) AS is_liked_by_user
    FROM
        posts p
    JOIN
        profiles prof ON p.user_id = prof.id
    LEFT JOIN
        likes_agg l ON p.id = l.post_id
    LEFT JOIN
        replies_agg r ON p.id = r.parent_post_id
    WHERE
        p.id IN (SELECT id FROM base_posts)
    ORDER BY
        p.created_at DESC;

END;
$$ LANGUAGE plpgsql STABLE;

COMMENT ON FUNCTION get_posts_for_user(TEXT, UUID) IS 'Fetches a feed of posts for a user based on a specified filter type (e.g., "all", "following").';