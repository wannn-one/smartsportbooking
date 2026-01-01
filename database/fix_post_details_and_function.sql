-- 1. Drop the type and function to ensure clean slate
DROP FUNCTION IF EXISTS get_posts_for_user(TEXT, UUID);
DROP TYPE IF EXISTS post_details CASCADE;

-- 2. Re-create the type with image_url
CREATE TYPE post_details AS (
    post_id UUID,
    content TEXT,
    image_url TEXT, -- Added this field
    created_at TIMESTAMPTZ,
    user_id UUID,
    username TEXT,
    full_name TEXT,
    avatar_url TEXT,
    likes_count BIGINT,
    reply_count BIGINT,
    is_liked_by_user BOOLEAN
);

-- 3. Re-create the function
CREATE OR REPLACE FUNCTION get_posts_for_user(
    p_filter_type TEXT,
    p_user_id UUID
)
RETURNS SETOF post_details AS $$
BEGIN
    RETURN QUERY
    WITH base_posts AS (
        SELECT p.id
        FROM posts p
        WHERE
            p.parent_post_id IS NULL -- Only fetch top-level posts
            AND (
                LOWER(p_filter_type) = 'all'
                OR
                (LOWER(p_filter_type) = 'following' AND p.user_id IN (
                    SELECT following_id FROM user_follows WHERE follower_id = p_user_id
                ))
            )
    ),
    likes_agg AS (
        SELECT post_id, count(*) AS total_likes
        FROM post_likes
        GROUP BY post_id
    ),
    replies_agg AS (
        SELECT post_id, count(*) AS total_replies
        FROM post_comments
        GROUP BY post_id
    )
    SELECT
        p.id AS post_id,
        p.content,
        p.image_url, -- Added this field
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
        replies_agg r ON p.id = r.post_id
    WHERE
        p.id IN (SELECT id FROM base_posts)
    ORDER BY
        p.created_at DESC;

END;
$$ LANGUAGE plpgsql STABLE;
