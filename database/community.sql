-- #############################################################################
-- Community Feature Schema
-- #############################################################################

-- -----------------------------------------------------------------------------
-- 1. Posts Table
--    - Stores the main content of a user's post.
--    - Self-references for potential comment/reply functionality.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    content TEXT NOT NULL CHECK (char_length(content) > 0),
    parent_post_id UUID REFERENCES posts(id) ON DELETE CASCADE, -- For replies
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE posts IS 'Stores all user-generated posts or comments for the community feed.';
COMMENT ON COLUMN posts.user_id IS 'The user who created the post.';
COMMENT ON COLUMN posts.content IS 'The text content of the post.';
COMMENT ON COLUMN posts.parent_post_id IS 'If not NULL, this post is a reply to the referenced post.';


-- -----------------------------------------------------------------------------
-- 2. User Follows Table
--    - Tracks the follower/following relationships between users.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_follows (
    follower_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    following_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (follower_id, following_id),
    CONSTRAINT check_no_self_follow CHECK (follower_id <> following_id)
);

COMMENT ON TABLE user_follows IS 'Tracks the many-to-many follower relationships between users.';
COMMENT ON COLUMN user_follows.follower_id IS 'The user who is initiating the follow.';
COMMENT ON COLUMN user_follows.following_id IS 'The user who is being followed.';


-- -----------------------------------------------------------------------------
-- 3. Post Likes Table
--    - Tracks which users have liked which posts.
--    - Essential for "Popular" or "Trending" feeds.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS post_likes (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, post_id)
);

COMMENT ON TABLE post_likes IS 'Tracks likes on posts. A user can only like a post once.';


-- -----------------------------------------------------------------------------
-- 4. Tags Table
--    - Stores unique tag names (e.g., #tournament, #challenge).
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tags (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE CHECK (char_length(name) > 0)
);

COMMENT ON TABLE tags IS 'Stores unique tag names for categorizing posts.';
COMMENT ON COLUMN tags.name IS 'The unique name of the tag (e.g., "tournament").';


-- -----------------------------------------------------------------------------
-- 5. Post Tags Table
--    - A junction table to link posts with multiple tags.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS post_tags (
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (post_id, tag_id)
);

COMMENT ON TABLE post_tags IS 'Junction table linking posts to their respective tags.';

-- #############################################################################
-- End of Community Feature Schema
-- #############################################################################


-- #############################################################################
-- Community Feature RPC Functions
-- #############################################################################

-- -----------------------------------------------------------------------------
-- 1. Custom Type for Post Details
--    - Defines the shape of the data returned by our functions.
--    - This composite type makes it easier to consume the data on the client-side.
--    - We use DO block to create the type only if it does not exist.
-- -----------------------------------------------------------------------------
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'post_details') THEN
        CREATE TYPE post_details AS (
            id UUID,
            content TEXT,
            created_at TIMESTAMPTZ,
            user_id UUID,
            username TEXT,
            avatar_url TEXT,
            likes_count BIGINT,
            comments_count BIGINT,
            is_liked_by_user BOOLEAN
        );
    END IF;
END$$;

COMMENT ON TYPE post_details IS 'A composite type that represents a post with its author details, engagement counts, and user-specific status (like).';

-- -----------------------------------------------------------------------------
-- 2. Function: get_posts_for_user
--    - Fetches posts based on a filter type: 'all' or 'following'.
--    - Enriches each post with author info, like/comment counts, and like status for the current user.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION get_posts_for_user(p_filter_type TEXT, p_user_id UUID)
RETURNS SETOF post_details
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_filter_type = 'all' THEN
        RETURN QUERY
        SELECT
            p.id,
            p.content,
            p.created_at,
            p.user_id,
            prof.username,
            prof.avatar_url,
            (SELECT count(*) FROM post_likes WHERE post_id = p.id) AS likes_count,
            (SELECT count(*) FROM posts WHERE parent_post_id = p.id) AS comments_count,
            EXISTS(SELECT 1 FROM post_likes WHERE post_id = p.id AND user_id = p_user_id) AS is_liked_by_user
        FROM
            posts AS p
        LEFT JOIN
            profiles AS prof ON p.user_id = prof.id
        WHERE
            p.parent_post_id IS NULL -- Only fetch top-level posts
        ORDER BY
            p.created_at DESC;

    ELSIF p_filter_type = 'following' THEN
        RETURN QUERY
        SELECT
            p.id,
            p.content,
            p.created_at,
            p.user_id,
            prof.username,
            prof.avatar_url,
            (SELECT count(*) FROM post_likes WHERE post_id = p.id) AS likes_count,
            (SELECT count(*) FROM posts WHERE parent_post_id = p.id) AS comments_count,
            EXISTS(SELECT 1 FROM post_likes WHERE post_id = p.id AND user_id = p_user_id) AS is_liked_by_user
        FROM
            posts AS p
        JOIN
            user_follows AS uf ON p.user_id = uf.following_id AND uf.follower_id = p_user_id
        LEFT JOIN
            profiles AS prof ON p.user_id = prof.id
        WHERE
            p.parent_post_id IS NULL -- Only fetch top-level posts
        ORDER BY
            p.created_at DESC;
    END IF;
END;
$$;

COMMENT ON FUNCTION get_posts_for_user(TEXT, UUID) IS 'Fetches a feed of posts for the "All" or "Following" tab based on the filter type.';

-- #############################################################################
-- End of Community Feature RPC Functions
-- #############################################################################
