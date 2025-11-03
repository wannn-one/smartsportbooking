-- ============================================================================
-- SSB (Sports Booking System) Database Schema - Focused Core Features
-- ============================================================================
-- Core Features:
-- 1. Booking & Scheduling System (Badminton Courts + Boxing Classes)
-- 2. Community & Social Interaction
-- 3. Tournament Management
-- 4. User Management & Analytics
-- ============================================================================

-- Enable UUID extension for PostgreSQL
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- ENUM TYPES
-- ============================================================================

CREATE TYPE sport_type AS ENUM ('BADMINTON', 'BOXING');
CREATE TYPE booking_status AS ENUM ('UPCOMING', 'COMPLETED', 'CANCELLED');
CREATE TYPE tournament_status AS ENUM ('REGISTRATION_OPEN', 'LIVE', 'COMPLETED');
CREATE TYPE notification_type AS ENUM ('BOOKING_CONFIRMATION', 'BOOKING_REMINDER', 'CLASS_REMINDER', 'TOURNAMENT_UPDATE', 'COMMUNITY_ACTIVITY');
CREATE TYPE timeslot_status AS ENUM ('AVAILABLE', 'BOOKED', 'MAINTENANCE', 'BLOCKED');
CREATE TYPE user_role AS ENUM ('USER', 'ADMIN');
CREATE TYPE device_type AS ENUM ('WEB', 'IOS', 'ANDROID');
CREATE TYPE notification_delivery_type AS ENUM ('IN_APP', 'PUSH', 'BOTH');

-- ============================================================================
-- CORE TABLES
-- ============================================================================

-- Users table (from Supabase Auth + additional profile data)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    phone_number VARCHAR(20),
    date_of_birth DATE,
    role user_role DEFAULT 'USER',
    is_active BOOLEAN DEFAULT true,
    -- Analytics fields
    total_bookings INTEGER DEFAULT 0,
    total_tournaments INTEGER DEFAULT 0,
    last_booking_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Locations table
CREATE TABLE locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    description TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    phone_number VARCHAR(20),
    operating_hours JSONB, -- {"monday": "09:00-22:00", "tuesday": "09:00-22:00", ...}
    amenities TEXT[], -- ["parking", "shower", "locker", "cafe"]
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Location images table (normalized from locations)
CREATE TABLE location_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    alt_text VARCHAR(255),
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Courts table (for badminton courts)
CREATE TABLE courts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    court_number INTEGER NOT NULL,
    sport_type sport_type NOT NULL DEFAULT 'BADMINTON',
    hourly_rate DECIMAL(8,2) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    -- Analytics fields
    total_bookings INTEGER DEFAULT 0,
    total_revenue DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(location_id, court_number)
);

-- Real-time court availability (timeslots)
CREATE TABLE court_timeslots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    court_id UUID NOT NULL REFERENCES courts(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status timeslot_status DEFAULT 'AVAILABLE',
    booking_id UUID, -- Will be filled when booked
    price DECIMAL(8,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(court_id, date, start_time)
);

-- Boxing classes table
CREATE TABLE boxing_classes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    coach_name VARCHAR(255) NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 60,
    max_participants INTEGER NOT NULL DEFAULT 10,
    price DECIMAL(8,2) NOT NULL,
    difficulty_level VARCHAR(50), -- "Beginner", "Intermediate", "Advanced"
    is_active BOOLEAN DEFAULT true,
    -- Analytics fields
    total_bookings INTEGER DEFAULT 0,
    total_revenue DECIMAL(10,2) DEFAULT 0.00,
    average_rating DECIMAL(3,2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Class schedules table (specific class instances with real-time availability)
CREATE TABLE class_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    boxing_class_id UUID NOT NULL REFERENCES boxing_classes(id) ON DELETE CASCADE,
    class_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    current_participants INTEGER DEFAULT 0,
    max_participants INTEGER NOT NULL,
    price DECIMAL(8,2) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(boxing_class_id, class_date, start_time)
);

-- ============================================================================
-- BOOKING SYSTEM TABLES
-- ============================================================================

-- Bookings table (main booking entity)
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    location_id UUID NOT NULL REFERENCES locations(id),
    sport_type sport_type NOT NULL,
    booking_date DATE NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status booking_status DEFAULT 'UPCOMING',
    booking_reference VARCHAR(20) UNIQUE NOT NULL,
    notes TEXT,
    -- Calendar integration fields
    calendar_event_id VARCHAR(255), -- For external calendar integration
    reminder_sent BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Court bookings table (for badminton court reservations)
CREATE TABLE court_bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    court_timeslot_id UUID NOT NULL REFERENCES court_timeslots(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Class bookings table (for boxing class reservations)
CREATE TABLE class_bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    class_schedule_id UUID NOT NULL REFERENCES class_schedules(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Booking history for recurring bookings
CREATE TABLE recurring_bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sport_type sport_type NOT NULL,
    location_id UUID NOT NULL REFERENCES locations(id),
    court_id UUID REFERENCES courts(id), -- For badminton
    boxing_class_id UUID REFERENCES boxing_classes(id), -- For boxing
    recurrence_pattern VARCHAR(50) NOT NULL, -- 'WEEKLY', 'DAILY', 'MONTHLY'
    recurrence_days INTEGER[], -- [1,3,5] for Mon,Wed,Fri
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE, -- NULL for indefinite
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- TOURNAMENT SYSTEM TABLES
-- ============================================================================

-- Tournaments table
CREATE TABLE tournaments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    sport_type sport_type NOT NULL,
    location_id UUID REFERENCES locations(id),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    registration_deadline DATE NOT NULL,
    entry_fee DECIMAL(8,2) DEFAULT 0.00,
    prize_pool DECIMAL(10,2),
    max_participants INTEGER NOT NULL,
    current_participants INTEGER DEFAULT 0,
    status tournament_status DEFAULT 'REGISTRATION_OPEN',
    banner_url TEXT,
    rules TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tournament registrations table
CREATE TABLE tournament_registrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tournament_id UUID NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    registration_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    payment_status VARCHAR(20) DEFAULT 'PENDING',
    team_name VARCHAR(255), -- for team tournaments
    partner_user_id UUID REFERENCES users(id), -- for doubles
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(tournament_id, user_id)
);

-- Tournament matches table (for bracket system)
CREATE TABLE tournament_matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tournament_id UUID NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    round_number INTEGER NOT NULL,
    match_number INTEGER NOT NULL,
    player1_id UUID REFERENCES users(id),
    player2_id UUID REFERENCES users(id),
    winner_id UUID REFERENCES users(id),
    score VARCHAR(100), -- "21-15, 21-18" or "3-1"
    match_date TIMESTAMP WITH TIME ZONE,
    court_id UUID REFERENCES courts(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- NOTIFICATION SYSTEM TABLES
-- ============================================================================

-- Push notification tokens table
CREATE TABLE push_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token TEXT NOT NULL,
    device_type device_type NOT NULL,
    device_name VARCHAR(255), -- "iPhone 15", "Chrome Browser", etc.
    is_active BOOLEAN DEFAULT true,
    last_used TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, token)
);

-- Notifications table (enhanced for push notifications)
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type notification_type NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    delivery_type notification_delivery_type DEFAULT 'BOTH',
    is_read BOOLEAN DEFAULT false,
    reference_id UUID, -- booking_id, tournament_id, etc.
    reference_type VARCHAR(50), -- "booking", "tournament", "community"
    -- Push notification specific fields
    push_sent BOOLEAN DEFAULT false,
    push_sent_at TIMESTAMP WITH TIME ZONE,
    push_error TEXT, -- Store push notification errors
    -- Scheduling fields
    scheduled_for TIMESTAMP WITH TIME ZONE, -- For reminders
    sent_at TIMESTAMP WITH TIME ZONE,
    -- Push notification payload
    push_data JSONB, -- Additional data for push notifications
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- SOCIAL & COMMUNITY TABLES
-- ============================================================================

-- Community posts table
CREATE TABLE community_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    image_url TEXT,
    likes_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Post likes table
CREATE TABLE post_likes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(post_id, user_id)
);

-- Post comments table
CREATE TABLE post_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    parent_comment_id UUID REFERENCES post_comments(id), -- for nested comments
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- REVIEW & RATING SYSTEM TABLES
-- ============================================================================

-- Reviews table (for boxing classes feedback)
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    booking_id UUID REFERENCES bookings(id),
    boxing_class_id UUID REFERENCES boxing_classes(id),
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- User indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_active ON users(is_active);

-- Booking indexes
CREATE INDEX idx_bookings_user_id ON bookings(user_id);
CREATE INDEX idx_bookings_date_status ON bookings(booking_date, status);
CREATE INDEX idx_bookings_location_date ON bookings(location_id, booking_date);
CREATE INDEX idx_bookings_reference ON bookings(booking_reference);

-- Court timeslot indexes (for real-time availability)
CREATE INDEX idx_court_timeslots_availability ON court_timeslots(court_id, date, status);
CREATE INDEX idx_court_timeslots_date_time ON court_timeslots(date, start_time);

-- Class schedule indexes (for real-time availability)
CREATE INDEX idx_class_schedules_availability ON class_schedules(boxing_class_id, class_date, current_participants);
CREATE INDEX idx_class_schedules_date_time ON class_schedules(class_date, start_time);

-- Tournament indexes
CREATE INDEX idx_tournaments_sport_status ON tournaments(sport_type, status);
CREATE INDEX idx_tournament_registrations_user ON tournament_registrations(user_id);
CREATE INDEX idx_tournament_matches_tournament ON tournament_matches(tournament_id, round_number);

-- Push token indexes
CREATE INDEX idx_push_tokens_user_active ON push_tokens(user_id, is_active);
CREATE INDEX idx_push_tokens_device ON push_tokens(device_type, is_active);

-- Notification indexes
CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_scheduled ON notifications(scheduled_for) WHERE scheduled_for IS NOT NULL;
CREATE INDEX idx_notifications_push_pending ON notifications(push_sent, scheduled_for) WHERE push_sent = false;

-- Community indexes
CREATE INDEX idx_community_posts_created ON community_posts(created_at DESC);
CREATE INDEX idx_post_likes_post ON post_likes(post_id);
CREATE INDEX idx_post_comments_post ON post_comments(post_id);

-- Analytics indexes
CREATE INDEX idx_bookings_analytics ON bookings(location_id, sport_type, created_at);
CREATE INDEX idx_reviews_class_rating ON reviews(boxing_class_id, rating);

-- ============================================================================
-- TRIGGERS FOR AUTOMATIC UPDATES
-- ============================================================================

-- Update updated_at timestamp trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to tables with updated_at column
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_locations_updated_at BEFORE UPDATE ON locations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_courts_updated_at BEFORE UPDATE ON courts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_court_timeslots_updated_at BEFORE UPDATE ON court_timeslots FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_boxing_classes_updated_at BEFORE UPDATE ON boxing_classes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_class_schedules_updated_at BEFORE UPDATE ON class_schedules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_recurring_bookings_updated_at BEFORE UPDATE ON recurring_bookings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tournaments_updated_at BEFORE UPDATE ON tournaments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_push_tokens_updated_at BEFORE UPDATE ON push_tokens FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_community_posts_updated_at BEFORE UPDATE ON community_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_post_comments_updated_at BEFORE UPDATE ON post_comments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- SAMPLE DATA INSERTION
-- ============================================================================

-- Insert sample locations
INSERT INTO locations (id, name, address, description, operating_hours, amenities) VALUES
(
    '550e8400-e29b-41d4-a716-446655440001',
    'Larkin',
    'Jalan Susur Stadium, 80350 Johor Bahru, Johor',
    'Our Larkin facility features 8 professional-grade badminton courts with excellent lighting and non-slip mats. We also have a dedicated boxing area with a full-sized ring and modern equipment.',
    '{"monday": "09:00-22:00", "tuesday": "09:00-22:00", "wednesday": "09:00-22:00", "thursday": "09:00-22:00", "friday": "09:00-23:00", "saturday": "08:00-23:00", "sunday": "08:00-22:00"}',
    ARRAY['parking', 'shower', 'locker', 'cafe', 'air_conditioning']
),
(
    '550e8400-e29b-41d4-a716-446655440002',
    'Senai Saleng',
    '1, 32, 1, Jalan Kelah, 81400 Senai, Johor',
    'The Senai Saleng branch offers a spacious environment perfect for both casual games and competitive training. Enjoy our well-maintained courts and state-of-the-art boxing facilities.',
    '{"monday": "09:00-22:00", "tuesday": "09:00-22:00", "wednesday": "09:00-22:00", "thursday": "09:00-22:00", "friday": "09:00-23:00", "saturday": "08:00-23:00", "sunday": "08:00-22:00"}',
    ARRAY['parking', 'shower', 'locker', 'pro_shop', 'air_conditioning']
);

-- Insert location images
INSERT INTO location_images (location_id, image_url, alt_text, display_order) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'https://picsum.photos/seed/larkin1/800/600', 'Larkin facility main court', 1),
('550e8400-e29b-41d4-a716-446655440001', 'https://picsum.photos/seed/larkin2/800/600', 'Larkin boxing area', 2),
('550e8400-e29b-41d4-a716-446655440001', 'https://picsum.photos/seed/larkin3/800/600', 'Larkin locker rooms', 3),
('550e8400-e29b-41d4-a716-446655440002', 'https://picsum.photos/seed/senai1/800/600', 'Senai Saleng main courts', 1),
('550e8400-e29b-41d4-a716-446655440002', 'https://picsum.photos/seed/senai2/800/600', 'Senai Saleng boxing ring', 2),
('550e8400-e29b-41d4-a716-446655440002', 'https://picsum.photos/seed/senai3/800/600', 'Senai Saleng reception area', 3);

-- Insert badminton courts
INSERT INTO courts (location_id, name, court_number, sport_type, hourly_rate) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Court 1', 1, 'BADMINTON', 25.00),
('550e8400-e29b-41d4-a716-446655440001', 'Court 2', 2, 'BADMINTON', 25.00),
('550e8400-e29b-41d4-a716-446655440001', 'Court 3', 3, 'BADMINTON', 25.00),
('550e8400-e29b-41d4-a716-446655440001', 'Court 4', 4, 'BADMINTON', 25.00),
('550e8400-e29b-41d4-a716-446655440001', 'Court 5', 5, 'BADMINTON', 30.00),
('550e8400-e29b-41d4-a716-446655440001', 'Court 6', 6, 'BADMINTON', 30.00),
('550e8400-e29b-41d4-a716-446655440001', 'Court 7', 7, 'BADMINTON', 30.00),
('550e8400-e29b-41d4-a716-446655440001', 'Court 8', 8, 'BADMINTON', 30.00),
('550e8400-e29b-41d4-a716-446655440002', 'Court 1', 1, 'BADMINTON', 25.00),
('550e8400-e29b-41d4-a716-446655440002', 'Court 2', 2, 'BADMINTON', 25.00),
('550e8400-e29b-41d4-a716-446655440002', 'Court 3', 3, 'BADMINTON', 25.00),
('550e8400-e29b-41d4-a716-446655440002', 'Court 4', 4, 'BADMINTON', 25.00),
('550e8400-e29b-41d4-a716-446655440002', 'Court 5', 5, 'BADMINTON', 30.00),
('550e8400-e29b-41d4-a716-446655440002', 'Court 6', 6, 'BADMINTON', 30.00);

-- Insert boxing classes
INSERT INTO boxing_classes (id, location_id, name, description, coach_name, duration_minutes, max_participants, price, difficulty_level) VALUES
('550e8400-e29b-41d4-a716-446655440011', '550e8400-e29b-41d4-a716-446655440001', 'Beginner Boxing', 'Perfect for those new to boxing. Learn basic techniques, footwork, and conditioning.', 'Coach Mike', 60, 10, 50.00, 'Beginner'),
('550e8400-e29b-41d4-a716-446655440012', '550e8400-e29b-41d4-a716-446655440001', 'Advanced Sparring', 'High-intensity sparring sessions for experienced boxers.', 'Coach Sarah', 90, 8, 75.00, 'Advanced'),
('550e8400-e29b-41d4-a716-446655440013', '550e8400-e29b-41d4-a716-446655440001', 'Cardio Kickboxing', 'High-energy cardio workout combining boxing and kickboxing techniques.', 'Coach Alex', 60, 15, 45.00, 'Intermediate'),
('550e8400-e29b-41d4-a716-446655440014', '550e8400-e29b-41d4-a716-446655440001', 'Muay Thai Basics', 'Learn the fundamentals of Muay Thai including kicks, knees, and clinch work.', 'Coach Mike', 60, 10, 55.00, 'Beginner'),
('550e8400-e29b-41d4-a716-446655440015', '550e8400-e29b-41d4-a716-446655440002', 'Beginner Boxing', 'Perfect for those new to boxing. Learn basic techniques, footwork, and conditioning.', 'Coach Lisa', 60, 10, 50.00, 'Beginner'),
('550e8400-e29b-41d4-a716-446655440016', '550e8400-e29b-41d4-a716-446655440002', 'Cardio Kickboxing', 'High-energy cardio workout combining boxing and kickboxing techniques.', 'Coach Tom', 60, 15, 45.00, 'Intermediate');

-- Insert class schedules (sample for next 7 days)
INSERT INTO class_schedules (boxing_class_id, class_date, start_time, end_time, max_participants, price) VALUES
-- Larkin classes
('550e8400-e29b-41d4-a716-446655440011', CURRENT_DATE + 1, '10:00', '11:00', 10, 50.00),
('550e8400-e29b-41d4-a716-446655440011', CURRENT_DATE + 3, '10:00', '11:00', 10, 50.00),
('550e8400-e29b-41d4-a716-446655440011', CURRENT_DATE + 5, '10:00', '11:00', 10, 50.00),
('550e8400-e29b-41d4-a716-446655440012', CURRENT_DATE + 2, '11:00', '12:30', 8, 75.00),
('550e8400-e29b-41d4-a716-446655440012', CURRENT_DATE + 4, '11:00', '12:30', 8, 75.00),
('550e8400-e29b-41d4-a716-446655440013', CURRENT_DATE + 1, '17:00', '18:00', 15, 45.00),
('550e8400-e29b-41d4-a716-446655440013', CURRENT_DATE + 3, '17:00', '18:00', 15, 45.00),
('550e8400-e29b-41d4-a716-446655440013', CURRENT_DATE + 5, '17:00', '18:00', 15, 45.00),
('550e8400-e29b-41d4-a716-446655440014', CURRENT_DATE + 2, '18:00', '19:00', 10, 55.00),
('550e8400-e29b-41d4-a716-446655440014', CURRENT_DATE + 4, '18:00', '19:00', 10, 55.00),
-- Senai classes
('550e8400-e29b-41d4-a716-446655440015', CURRENT_DATE + 1, '09:00', '10:00', 10, 50.00),
('550e8400-e29b-41d4-a716-446655440015', CURRENT_DATE + 3, '09:00', '10:00', 10, 50.00),
('550e8400-e29b-41d4-a716-446655440015', CURRENT_DATE + 5, '09:00', '10:00', 10, 50.00),
('550e8400-e29b-41d4-a716-446655440016', CURRENT_DATE + 2, '18:00', '19:00', 15, 45.00),
('550e8400-e29b-41d4-a716-446655440016', CURRENT_DATE + 4, '18:00', '19:00', 15, 45.00),
('550e8400-e29b-41d4-a716-446655440016', CURRENT_DATE + 6, '18:00', '19:00', 15, 45.00);

-- Insert sample tournaments
INSERT INTO tournaments (id, name, description, sport_type, location_id, start_date, end_date, registration_deadline, entry_fee, prize_pool, max_participants, current_participants, status, banner_url) VALUES
(
    '550e8400-e29b-41d4-a716-446655440021',
    'SSB Badminton Open 2024',
    'Annual badminton championship featuring singles and doubles categories for all skill levels.',
    'BADMINTON',
    '550e8400-e29b-41d4-a716-446655440001',
    '2024-08-15',
    '2024-08-18',
    '2024-08-10',
    50.00,
    5000.00,
    32,
    28,
    'REGISTRATION_OPEN',
    'https://picsum.photos/seed/tourney1/800/400'
),
(
    '550e8400-e29b-41d4-a716-446655440022',
    'King of the Ring: Boxing Championship',
    'Professional boxing tournament with multiple weight categories.',
    'BOXING',
    '550e8400-e29b-41d4-a716-446655440001',
    '2024-08-20',
    '2024-08-20',
    '2024-08-15',
    30.00,
    3000.00,
    16,
    16,
    'LIVE',
    'https://picsum.photos/seed/tourney2/800/400'
),
(
    '550e8400-e29b-41d4-a716-446655440023',
    'July Badminton Ladder',
    'Monthly ladder tournament for regular players to compete and improve rankings.',
    'BADMINTON',
    '550e8400-e29b-41d4-a716-446655440002',
    '2024-07-01',
    '2024-07-31',
    '2024-06-25',
    0.00,
    0.00,
    50,
    50,
    'COMPLETED',
    'https://picsum.photos/seed/tourney3/800/400'
);

-- ============================================================================
-- FUNCTIONS FOR BUSINESS LOGIC
-- ============================================================================

-- Function to generate unique booking reference
CREATE OR REPLACE FUNCTION generate_booking_reference()
RETURNS TEXT AS $$
DECLARE
    ref TEXT;
    exists BOOLEAN;
BEGIN
    LOOP
        ref := 'SSB' || LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0');
        SELECT EXISTS(SELECT 1 FROM bookings WHERE booking_reference = ref) INTO exists;
        IF NOT exists THEN
            EXIT;
        END IF;
    END LOOP;
    RETURN ref;
END;
$$ LANGUAGE plpgsql;

-- Function to update analytics counters
CREATE OR REPLACE FUNCTION update_analytics_counters()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_TABLE_NAME = 'bookings' AND TG_OP = 'INSERT' THEN
        -- Update user booking count
        UPDATE users SET 
            total_bookings = total_bookings + 1,
            last_booking_date = NEW.created_at
        WHERE id = NEW.user_id;
        
        -- Update court/class analytics
        IF NEW.sport_type = 'BADMINTON' THEN
            UPDATE courts SET 
                total_bookings = total_bookings + 1,
                total_revenue = total_revenue + NEW.total_amount
            WHERE id IN (
                SELECT ct.court_id FROM court_bookings cb
                JOIN court_timeslots ct ON cb.court_timeslot_id = ct.id
                WHERE cb.booking_id = NEW.id
            );
        ELSIF NEW.sport_type = 'BOXING' THEN
            UPDATE boxing_classes SET 
                total_bookings = total_bookings + 1,
                total_revenue = total_revenue + NEW.total_amount
            WHERE id IN (
                SELECT cs.boxing_class_id FROM class_bookings clb
                JOIN class_schedules cs ON clb.class_schedule_id = cs.id
                WHERE clb.booking_id = NEW.id
            );
        END IF;
    END IF;
    
    IF TG_TABLE_NAME = 'tournament_registrations' AND TG_OP = 'INSERT' THEN
        -- Update user tournament count
        UPDATE users SET total_tournaments = total_tournaments + 1 WHERE id = NEW.user_id;
        -- Update tournament participant count
        UPDATE tournaments SET current_participants = current_participants + 1 WHERE id = NEW.tournament_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for analytics
CREATE TRIGGER trigger_booking_analytics
    AFTER INSERT ON bookings
    FOR EACH ROW
    EXECUTE FUNCTION update_analytics_counters();

CREATE TRIGGER trigger_tournament_analytics
    AFTER INSERT ON tournament_registrations
    FOR EACH ROW
    EXECUTE FUNCTION update_analytics_counters();

-- Function to update post counts
CREATE OR REPLACE FUNCTION update_post_counts()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_TABLE_NAME = 'post_likes' THEN
        IF TG_OP = 'INSERT' THEN
            UPDATE community_posts SET likes_count = likes_count + 1 WHERE id = NEW.post_id;
        ELSIF TG_OP = 'DELETE' THEN
            UPDATE community_posts SET likes_count = likes_count - 1 WHERE id = OLD.post_id;
        END IF;
    ELSIF TG_TABLE_NAME = 'post_comments' THEN
        IF TG_OP = 'INSERT' THEN
            UPDATE community_posts SET comments_count = comments_count + 1 WHERE id = NEW.post_id;
        ELSIF TG_OP = 'DELETE' THEN
            UPDATE community_posts SET comments_count = comments_count - 1 WHERE id = OLD.post_id;
        END IF;
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Triggers for post counts
CREATE TRIGGER trigger_post_likes_count
    AFTER INSERT OR DELETE ON post_likes
    FOR EACH ROW
    EXECUTE FUNCTION update_post_counts();

CREATE TRIGGER trigger_post_comments_count
    AFTER INSERT OR DELETE ON post_comments
    FOR EACH ROW
    EXECUTE FUNCTION update_post_counts();

-- Function to get pending push notifications (for background service)
CREATE OR REPLACE FUNCTION get_pending_push_notifications()
RETURNS TABLE (
    notification_id UUID,
    user_id UUID,
    title VARCHAR(255),
    message TEXT,
    push_data JSONB,
    tokens TEXT[]
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        n.id,
        n.user_id,
        n.title,
        n.message,
        n.push_data,
        ARRAY_AGG(pt.token) as tokens
    FROM notifications n
    JOIN push_tokens pt ON n.user_id = pt.user_id
    WHERE n.push_sent = false 
      AND n.delivery_type IN ('PUSH', 'BOTH')
      AND (n.scheduled_for IS NULL OR n.scheduled_for <= NOW())
      AND pt.is_active = true
    GROUP BY n.id, n.user_id, n.title, n.message, n.push_data
    ORDER BY n.created_at ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to mark push notification as sent
CREATE OR REPLACE FUNCTION mark_push_notification_sent(
    notification_id UUID,
    success BOOLEAN DEFAULT true,
    error_message TEXT DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
    UPDATE notifications 
    SET 
        push_sent = success,
        push_sent_at = CASE WHEN success THEN NOW() ELSE NULL END,
        push_error = error_message
    WHERE id = notification_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to handle timeslot booking
CREATE OR REPLACE FUNCTION book_court_timeslot()
RETURNS TRIGGER AS $$
BEGIN
    -- Update timeslot status to BOOKED
    UPDATE court_timeslots 
    SET status = 'BOOKED', booking_id = NEW.booking_id
    WHERE id = NEW.court_timeslot_id;
    
    -- Update class schedule participant count
    IF TG_TABLE_NAME = 'class_bookings' THEN
        UPDATE class_schedules 
        SET current_participants = current_participants + 1
        WHERE id = NEW.class_schedule_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for real-time availability updates
CREATE TRIGGER trigger_court_booking_availability
    AFTER INSERT ON court_bookings
    FOR EACH ROW
    EXECUTE FUNCTION book_court_timeslot();

CREATE TRIGGER trigger_class_booking_availability
    AFTER INSERT ON class_bookings
    FOR EACH ROW
    EXECUTE FUNCTION book_court_timeslot();

-- Function to schedule automatic notifications with push support
CREATE OR REPLACE FUNCTION schedule_booking_notifications()
RETURNS TRIGGER AS $$
BEGIN
    -- Schedule booking confirmation notification (immediate push)
    INSERT INTO notifications (user_id, type, title, message, reference_id, reference_type, delivery_type, scheduled_for, push_data)
    VALUES (
        NEW.user_id,
        'BOOKING_CONFIRMATION',
        'Booking Confirmed! 🎉',
        'Your ' || LOWER(NEW.sport_type) || ' booking for ' || NEW.booking_date || ' has been confirmed. Reference: ' || NEW.booking_reference,
        NEW.id,
        'booking',
        'BOTH',
        NOW(),
        jsonb_build_object(
            'action', 'view_booking',
            'booking_id', NEW.id,
            'sport_type', NEW.sport_type,
            'booking_date', NEW.booking_date
        )
    );
    
    -- Schedule reminder notification (1 day before) - push only for urgency
    INSERT INTO notifications (user_id, type, title, message, reference_id, reference_type, delivery_type, scheduled_for, push_data)
    VALUES (
        NEW.user_id,
        'BOOKING_REMINDER',
        'Session Tomorrow! ⏰',
        'Don''t forget your ' || LOWER(NEW.sport_type) || ' session tomorrow at ' || 
        (SELECT l.name FROM locations l WHERE l.id = NEW.location_id) || '!',
        NEW.id,
        'booking',
        'BOTH',
        NEW.booking_date - INTERVAL '1 day' + TIME '09:00:00', -- 9 AM day before
        jsonb_build_object(
            'action', 'view_booking',
            'booking_id', NEW.id,
            'sport_type', NEW.sport_type,
            'booking_date', NEW.booking_date,
            'urgent', true
        )
    );
    
    -- Schedule class reminder (1 hour before for boxing classes)
    IF NEW.sport_type = 'BOXING' THEN
        INSERT INTO notifications (user_id, type, title, message, reference_id, reference_type, delivery_type, scheduled_for, push_data)
        VALUES (
            NEW.user_id,
            'CLASS_REMINDER',
            'Class Starting Soon! 🥊',
            'Your boxing class starts in 1 hour. Get ready!',
            NEW.id,
            'booking',
            'PUSH',
            NEW.booking_date - INTERVAL '1 hour',
            jsonb_build_object(
                'action', 'view_booking',
                'booking_id', NEW.id,
                'urgent', true,
                'sound', 'default'
            )
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

create or replace function ensure_user_profile(
  p_id uuid,
  p_email text,
  p_full_name text,
  p_avatar_url text
)
returns users
language plpgsql
security definer
as $$
declare
  v users%rowtype;
begin
  begin
    -- Upsert by id; jika id sudah ada, update field
    insert into users (id, email, full_name, avatar_url)
    values (p_id, p_email, p_full_name, p_avatar_url)
    on conflict (id) do update
      set email = excluded.email,
          full_name = excluded.full_name,
          avatar_url = excluded.avatar_url
    returning * into v;
  exception
    when unique_violation then
      -- Jika bentrok di unique lain (mis. email), update by email
      update users
      set full_name = p_full_name,
          avatar_url = p_avatar_url
      where email = p_email
      returning * into v;
  end;
  return v;
end;
$$;

revoke all on function ensure_user_profile(uuid, text, text, text) from public;
grant execute on function ensure_user_profile(uuid, text, text, text) to anon, authenticated;

-- Trigger for automatic notification scheduling
CREATE TRIGGER trigger_schedule_booking_notifications
    AFTER INSERT ON bookings
    FOR EACH ROW
    EXECUTE FUNCTION schedule_booking_notifications();

-- ============================================================================
-- VIEWS FOR COMMON QUERIES & ANALYTICS
-- ============================================================================

-- View for real-time court availability
CREATE VIEW court_availability AS
SELECT 
    c.id as court_id,
    c.name as court_name,
    c.location_id,
    l.name as location_name,
    ct.id as timeslot_id,
    ct.date,
    ct.start_time,
    ct.end_time,
    ct.status,
    ct.price,
    c.hourly_rate
FROM courts c
JOIN locations l ON c.location_id = l.id
JOIN court_timeslots ct ON c.id = ct.court_id
WHERE c.is_active = true AND ct.date >= CURRENT_DATE;

-- View for real-time class availability
CREATE VIEW class_availability AS
SELECT 
    bc.id as class_id,
    bc.name as class_name,
    bc.location_id,
    l.name as location_name,
    bc.coach_name,
    bc.difficulty_level,
    cs.id as schedule_id,
    cs.class_date,
    cs.start_time,
    cs.end_time,
    cs.current_participants,
    cs.max_participants,
    (cs.max_participants - cs.current_participants) as available_spots,
    cs.price,
    bc.average_rating
FROM boxing_classes bc
JOIN locations l ON bc.location_id = l.id
JOIN class_schedules cs ON bc.id = cs.boxing_class_id
WHERE bc.is_active = true AND cs.is_active = true AND cs.class_date >= CURRENT_DATE;

-- View for user booking history with details
CREATE VIEW user_booking_history AS
SELECT 
    b.id,
    b.user_id,
    b.booking_reference,
    b.sport_type,
    b.booking_date,
    b.total_amount,
    b.status,
    b.created_at,
    l.name as location_name,
    l.address as location_address,
    CASE 
        WHEN b.sport_type = 'BADMINTON' THEN 
            (SELECT STRING_AGG(c.name || ' (' || ct.start_time || '-' || ct.end_time || ')', ', ')
             FROM court_bookings cb 
             JOIN court_timeslots ct ON cb.court_timeslot_id = ct.id
             JOIN courts c ON ct.court_id = c.id
             WHERE cb.booking_id = b.id)
        WHEN b.sport_type = 'BOXING' THEN
            (SELECT STRING_AGG(bc.name || ' (' || cs.start_time || '-' || cs.end_time || ')', ', ')
             FROM class_bookings clb
             JOIN class_schedules cs ON clb.class_schedule_id = cs.id
             JOIN boxing_classes bc ON cs.boxing_class_id = bc.id
             WHERE clb.booking_id = b.id)
    END as booking_details
FROM bookings b
JOIN locations l ON b.location_id = l.id;

-- View for tournament standings
CREATE VIEW tournament_standings AS
SELECT 
    t.id as tournament_id,
    t.name as tournament_name,
    u.id as user_id,
    u.full_name,
    COUNT(CASE WHEN tm.winner_id = u.id THEN 1 END) as wins,
    COUNT(CASE WHEN (tm.player1_id = u.id OR tm.player2_id = u.id) AND tm.winner_id != u.id AND tm.winner_id IS NOT NULL THEN 1 END) as losses,
    COUNT(CASE WHEN (tm.player1_id = u.id OR tm.player2_id = u.id) THEN 1 END) as total_matches
FROM tournaments t
JOIN tournament_registrations tr ON t.id = tr.tournament_id
JOIN users u ON tr.user_id = u.id
LEFT JOIN tournament_matches tm ON (tm.player1_id = u.id OR tm.player2_id = u.id) AND tm.tournament_id = t.id
GROUP BY t.id, t.name, u.id, u.full_name;

-- View for admin analytics - daily usage
CREATE VIEW daily_analytics AS
SELECT 
    DATE(b.created_at) as booking_date,
    b.location_id,
    l.name as location_name,
    b.sport_type,
    COUNT(*) as total_bookings,
    SUM(b.total_amount) as total_revenue,
    COUNT(DISTINCT b.user_id) as unique_users
FROM bookings b
JOIN locations l ON b.location_id = l.id
WHERE b.created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY DATE(b.created_at), b.location_id, l.name, b.sport_type
ORDER BY booking_date DESC;

-- View for admin analytics - monthly usage
CREATE VIEW monthly_analytics AS
SELECT 
    DATE_TRUNC('month', b.created_at) as month,
    b.location_id,
    l.name as location_name,
    b.sport_type,
    COUNT(*) as total_bookings,
    SUM(b.total_amount) as total_revenue,
    COUNT(DISTINCT b.user_id) as unique_users,
    AVG(b.total_amount) as average_booking_value
FROM bookings b
JOIN locations l ON b.location_id = l.id
WHERE b.created_at >= CURRENT_DATE - INTERVAL '12 months'
GROUP BY DATE_TRUNC('month', b.created_at), b.location_id, l.name, b.sport_type
ORDER BY month DESC;

-- ============================================================================
-- SECURITY POLICIES (RLS - Row Level Security)
-- ============================================================================

-- Enable RLS on sensitive tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE court_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE recurring_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE tournament_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_comments ENABLE ROW LEVEL SECURITY;

-- Users can see their own data, admins can see all
CREATE POLICY users_policy ON users FOR ALL USING (
    auth.uid() = id OR 
    (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN'
);

-- Users can see their own bookings, admins can see all
CREATE POLICY bookings_policy ON bookings FOR ALL USING (
    auth.uid() = user_id OR 
    (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN'
);

-- Users can see their own notifications, admins can see all
CREATE POLICY notifications_policy ON notifications FOR ALL USING (
    auth.uid() = user_id OR 
    (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN'
);

-- Users can only manage their own push tokens, admins can see all
CREATE POLICY push_tokens_policy ON push_tokens FOR ALL USING (
    auth.uid() = user_id OR 
    (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN'
);

-- Court bookings - users can see their own, admins can see all
CREATE POLICY court_bookings_policy ON court_bookings FOR ALL USING (
    auth.uid() = (SELECT user_id FROM bookings WHERE id = booking_id) OR
    (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN'
);

-- Class bookings - users can see their own, admins can see all
CREATE POLICY class_bookings_policy ON class_bookings FOR ALL USING (
    auth.uid() = (SELECT user_id FROM bookings WHERE id = booking_id) OR
    (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN'
);

-- Recurring bookings - users can see their own, admins can see all
CREATE POLICY recurring_bookings_policy ON recurring_bookings FOR ALL USING (
    auth.uid() = user_id OR 
    (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN'
);

-- Tournament registrations - users can see their own, admins can see all
CREATE POLICY tournament_registrations_policy ON tournament_registrations FOR ALL USING (
    auth.uid() = user_id OR 
    (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN'
);

-- Users can manage their own reviews, admins can manage all
CREATE POLICY reviews_policy ON reviews FOR ALL USING (
    auth.uid() = user_id OR 
    (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN'
);

-- All users can see posts, but only owners and admins can modify
CREATE POLICY posts_select_policy ON community_posts FOR SELECT USING (true);
CREATE POLICY posts_insert_policy ON community_posts FOR INSERT WITH CHECK (
    auth.uid() = user_id OR 
    (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN'
);
CREATE POLICY posts_update_policy ON community_posts FOR UPDATE USING (
    auth.uid() = user_id OR 
    (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN'
);
CREATE POLICY posts_delete_policy ON community_posts FOR DELETE USING (
    auth.uid() = user_id OR 
    (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN'
);

-- All users can see likes, but only owners can modify
CREATE POLICY post_likes_select_policy ON post_likes FOR SELECT USING (true);
CREATE POLICY post_likes_insert_policy ON post_likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY post_likes_delete_policy ON post_likes FOR DELETE USING (auth.uid() = user_id);

-- All users can see comments, but only owners and admins can modify
CREATE POLICY post_comments_select_policy ON post_comments FOR SELECT USING (true);
CREATE POLICY post_comments_insert_policy ON post_comments FOR INSERT WITH CHECK (
    auth.uid() = user_id OR 
    (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN'
);
CREATE POLICY post_comments_update_policy ON post_comments FOR UPDATE USING (
    auth.uid() = user_id OR 
    (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN'
);
CREATE POLICY post_comments_delete_policy ON post_comments FOR DELETE USING (
    auth.uid() = user_id OR 
    (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN'
);
