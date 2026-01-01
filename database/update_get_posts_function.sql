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
    -- Aggregate reply counts for each post (UPDATED to use post_comments)
    replies_agg AS (
        SELECT post_id, count(*) AS total_replies
        FROM post_comments
        GROUP BY post_id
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
        replies_agg r ON p.id = r.post_id
    WHERE
        p.id IN (SELECT id FROM base_posts)
    ORDER BY
        p.created_at DESC;

END;
$$ LANGUAGE plpgsql STABLE;
