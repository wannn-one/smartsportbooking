-- ============================================================================
-- SSB Database Reset Script
-- ============================================================================
-- WARNING: This script will DELETE ALL DATA and DROP ALL TABLES!
-- Use with caution - only for development/testing environments
-- ============================================================================

DO $$
BEGIN
    RAISE NOTICE '🚨 STARTING DATABASE RESET - ALL DATA WILL BE LOST!';
END $$;

-- ============================================================================
-- DROP POLICIES (RLS)
-- ============================================================================

-- Drop all RLS policies
DROP POLICY IF EXISTS users_policy ON users;
DROP POLICY IF EXISTS bookings_policy ON bookings;
DROP POLICY IF EXISTS court_bookings_policy ON court_bookings;
DROP POLICY IF EXISTS class_bookings_policy ON class_bookings;
DROP POLICY IF EXISTS recurring_bookings_policy ON recurring_bookings;
DROP POLICY IF EXISTS tournament_registrations_policy ON tournament_registrations;
DROP POLICY IF EXISTS notifications_policy ON notifications;
DROP POLICY IF EXISTS push_tokens_policy ON push_tokens;
DROP POLICY IF EXISTS reviews_policy ON reviews;
DROP POLICY IF EXISTS posts_select_policy ON community_posts;
DROP POLICY IF EXISTS posts_insert_policy ON community_posts;
DROP POLICY IF EXISTS posts_update_policy ON community_posts;
DROP POLICY IF EXISTS posts_delete_policy ON community_posts;
DROP POLICY IF EXISTS post_likes_select_policy ON post_likes;
DROP POLICY IF EXISTS post_likes_insert_policy ON post_likes;
DROP POLICY IF EXISTS post_likes_delete_policy ON post_likes;
DROP POLICY IF EXISTS post_comments_select_policy ON post_comments;
DROP POLICY IF EXISTS post_comments_insert_policy ON post_comments;
DROP POLICY IF EXISTS post_comments_update_policy ON post_comments;
DROP POLICY IF EXISTS post_comments_delete_policy ON post_comments;

-- ============================================================================
-- DROP VIEWS
-- ============================================================================

DROP VIEW IF EXISTS court_availability;
DROP VIEW IF EXISTS class_availability;
DROP VIEW IF EXISTS user_booking_history;
DROP VIEW IF EXISTS tournament_standings;
DROP VIEW IF EXISTS daily_analytics;
DROP VIEW IF EXISTS monthly_analytics;

-- ============================================================================
-- DROP TRIGGERS
-- ============================================================================

-- Analytics triggers
DROP TRIGGER IF EXISTS trigger_booking_analytics ON bookings;
DROP TRIGGER IF EXISTS trigger_tournament_analytics ON tournament_registrations;

-- Availability triggers
DROP TRIGGER IF EXISTS trigger_court_booking_availability ON court_bookings;
DROP TRIGGER IF EXISTS trigger_class_booking_availability ON class_bookings;

-- Notification triggers
DROP TRIGGER IF EXISTS trigger_schedule_booking_notifications ON bookings;

-- Post count triggers
DROP TRIGGER IF EXISTS trigger_post_likes_count ON post_likes;
DROP TRIGGER IF EXISTS trigger_post_comments_count ON post_comments;

-- Updated_at triggers
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
DROP TRIGGER IF EXISTS update_locations_updated_at ON locations;
DROP TRIGGER IF EXISTS update_courts_updated_at ON courts;
DROP TRIGGER IF EXISTS update_court_timeslots_updated_at ON court_timeslots;
DROP TRIGGER IF EXISTS update_boxing_classes_updated_at ON boxing_classes;
DROP TRIGGER IF EXISTS update_class_schedules_updated_at ON class_schedules;
DROP TRIGGER IF EXISTS update_bookings_updated_at ON bookings;
DROP TRIGGER IF EXISTS update_recurring_bookings_updated_at ON recurring_bookings;
DROP TRIGGER IF EXISTS update_tournaments_updated_at ON tournaments;
DROP TRIGGER IF EXISTS update_push_tokens_updated_at ON push_tokens;
DROP TRIGGER IF EXISTS update_community_posts_updated_at ON community_posts;
DROP TRIGGER IF EXISTS update_post_comments_updated_at ON post_comments;
DROP TRIGGER IF EXISTS update_reviews_updated_at ON reviews;

-- ============================================================================
-- DROP FUNCTIONS
-- ============================================================================

DROP FUNCTION IF EXISTS update_updated_at_column();
DROP FUNCTION IF EXISTS generate_booking_reference();
DROP FUNCTION IF EXISTS update_analytics_counters();
DROP FUNCTION IF EXISTS update_post_counts();
DROP FUNCTION IF EXISTS book_court_timeslot();
DROP FUNCTION IF EXISTS schedule_booking_notifications();
DROP FUNCTION IF EXISTS get_pending_push_notifications();
DROP FUNCTION IF EXISTS mark_push_notification_sent(UUID, BOOLEAN, TEXT);

-- ============================================================================
-- DROP TABLES (in reverse dependency order)
-- ============================================================================

-- Drop dependent tables first
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS post_comments CASCADE;
DROP TABLE IF EXISTS post_likes CASCADE;
DROP TABLE IF EXISTS community_posts CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS push_tokens CASCADE;
DROP TABLE IF EXISTS tournament_matches CASCADE;
DROP TABLE IF EXISTS tournament_registrations CASCADE;
DROP TABLE IF EXISTS tournaments CASCADE;
DROP TABLE IF EXISTS recurring_bookings CASCADE;
DROP TABLE IF EXISTS class_bookings CASCADE;
DROP TABLE IF EXISTS court_bookings CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS class_schedules CASCADE;
DROP TABLE IF EXISTS boxing_classes CASCADE;
DROP TABLE IF EXISTS court_timeslots CASCADE;
DROP TABLE IF EXISTS courts CASCADE;
DROP TABLE IF EXISTS location_images CASCADE;
DROP TABLE IF EXISTS locations CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================================================
-- DROP CUSTOM TYPES
-- ============================================================================

DROP TYPE IF EXISTS notification_delivery_type;
DROP TYPE IF EXISTS device_type;
DROP TYPE IF EXISTS user_role;
DROP TYPE IF EXISTS timeslot_status;
DROP TYPE IF EXISTS notification_type;
DROP TYPE IF EXISTS tournament_status;
DROP TYPE IF EXISTS booking_status;
DROP TYPE IF EXISTS sport_type;

-- ============================================================================
-- DROP EXTENSIONS (optional - be careful in production)
-- ============================================================================

-- Uncomment only if you want to remove UUID extension completely
-- DROP EXTENSION IF EXISTS "uuid-ossp";

-- ============================================================================
-- COMPLETION MESSAGE
-- ============================================================================

DO $$
BEGIN
    RAISE NOTICE '✅ DATABASE RESET COMPLETED!';
    RAISE NOTICE '🗑️  All tables, functions, triggers, and data have been removed';
    RAISE NOTICE '🔄 You can now run init.sql to recreate the database';
    RAISE NOTICE '';
    RAISE NOTICE '📋 WHAT WAS REMOVED:';
    RAISE NOTICE '   • 17 Tables (with all data)';
    RAISE NOTICE '   • 8 Custom Types';
    RAISE NOTICE '   • 8 Functions';
    RAISE NOTICE '   • 13 Triggers';
    RAISE NOTICE '   • 6 Views';
    RAISE NOTICE '   • 20+ RLS Policies';
    RAISE NOTICE '';
    RAISE NOTICE '⚠️  Remember to run init.sql to restore the schema!';
END $$;
