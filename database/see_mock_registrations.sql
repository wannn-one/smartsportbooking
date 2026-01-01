-- ============================================================================
-- Insert Mock Users and Tournament Registrations
-- ============================================================================
-- This script creates mock users and registers them to a specific tournament
-- to allow the create_tournament_bracket function to run successfully.

DO $$
DECLARE
    target_tournament_id uuid := '550e8400-e29b-41d4-a716-446655440021'; -- PS Badminton Open 2024
    user_id_prefix text := '11111111-1111-1111-1111-0000000000'; -- Prefix sebagai TEXT, bukan UUID
    i integer;
    current_user_id uuid;
BEGIN
    RAISE NOTICE 'Starting mock registration process for tournament: %', target_tournament_id;

    -- Clean up existing mock registrations for this tournament to make the script re-runnable
    RAISE NOTICE 'Deleting existing registrations for this tournament...';
    DELETE FROM tournament_registrations WHERE tournament_id = target_tournament_id;

    -- Create and register 32 mock users
    RAISE NOTICE 'Creating and registering 32 mock users...';
    FOR i IN 1..32 LOOP
        -- Generate a unique ID for each mock user
        -- Ini akan menghasilkan UUID seperti '11111111-1111-1111-1111-000000000001', '...0002', dst.
        current_user_id := (user_id_prefix || LPAD(i::text, 2, '0'))::uuid;

        -- Insert or update the mock user in the users table
        INSERT INTO users (id, full_name, email, avatar_url)
        VALUES (
            current_user_id,
            'Pemain ' || i,
            'pemain' || i || '@mock.com',
            'https://i.pravatar.cc/150?img=' || i
        )
        ON CONFLICT (id) DO UPDATE SET
            full_name = EXCLUDED.full_name,
            email = EXCLUDED.email,
            avatar_url = EXCLUDED.avatar_url;

        -- Register the mock user to the target tournament with PAID status
        INSERT INTO tournament_registrations (tournament_id, user_id, registration_date, payment_status)
        VALUES (
            target_tournament_id,
            current_user_id,
            NOW(),
            'PAID'
        );
    END LOOP;
    RAISE NOTICE 'Mock registration process completed successfully.';
END $$;