-- ============================================================================
-- SSB - Tournament Bracket Enhancements
-- ============================================================================
-- This script adds the necessary structures for a visual tournament bracket.
-- ============================================================================

BEGIN;

-- Add a column to link matches together in a bracket structure
ALTER TABLE public.tournament_matches
ADD COLUMN IF NOT EXISTS next_match_id uuid REFERENCES public.tournament_matches(id) ON DELETE SET NULL;

-- Optional: Add an index for faster lookups on next_match_id
CREATE INDEX IF NOT EXISTS idx_tournament_matches_next_match_id ON public.tournament_matches(next_match_id);

-- Add a column to specify the position of a match within a round, which helps in rendering the bracket
ALTER TABLE public.tournament_matches
ADD COLUMN IF NOT EXISTS round_order integer;

-- Add a specific name for the round, e.g., "Round of 16", "Quarter-finals"
ALTER TABLE public.tournaments
ADD COLUMN IF NOT EXISTS rounds_config jsonb;

COMMENT ON COLUMN public.tournament_matches.next_match_id IS 'The ID of the match that the winner of this match will advance to.';
COMMENT ON COLUMN public.tournament_matches.round_order IS 'The vertical order of the match in its round column for rendering.';
COMMENT ON COLUMN public.tournaments.rounds_config IS 'JSON configuration for round names and details, e.g., [{"round": 1, "name": "Round of 16"}, {"round": 2, "name": "Quarter-finals"}].';

-- Add columns for match results
ALTER TABLE public.tournament_matches
ADD COLUMN IF NOT EXISTS winner_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS scores jsonb; -- e.g., {"sets": [{"player1": 21, "player2": 19}, {"player1": 22, "player2": 20}]}

COMMENT ON COLUMN public.tournament_matches.winner_id IS 'The user ID of the winner of the match.';
COMMENT ON COLUMN public.tournament_matches.scores IS 'The scores for each set in the match, stored in JSON format.';

-- Add an index for the winner_id
CREATE INDEX IF NOT EXISTS idx_tournament_matches_winner_id ON public.tournament_matches(winner_id);


-- Function to create a bracket for a tournament
CREATE OR REPLACE FUNCTION create_tournament_bracket(
    p_tournament_id uuid
)
RETURNS void AS $$
DECLARE
    v_participants_count integer;
    v_rounds integer;
    v_matches_in_round integer;
    v_round_number integer;
    v_match_number integer;
    v_next_match_number integer;
    v_next_match_id uuid;
    v_registrations record;
    v_players uuid[];
    v_player_index integer := 1;
    v_match_id uuid;
    v_rounds_config jsonb;
BEGIN
    -- Get participant count
    SELECT count(*) INTO v_participants_count
    FROM tournament_registrations
    WHERE tournament_id = p_tournament_id AND payment_status = 'PAID';
    
    -- For simplicity, we'll handle powers of 2.
    -- You might want to add more complex logic for byes.
    IF v_participants_count NOT IN (4, 8, 16, 32) THEN
        RAISE EXCEPTION 'Number of participants must be 4, 8, 16, or 32. Got %', v_participants_count;
    END IF;

    -- Determine the number of rounds based on the actual participant count
    v_rounds := log(2, v_participants_count);

    DELETE FROM tournament_matches WHERE tournament_id = p_tournament_id;

    -- Get all registered and paid players
    SELECT array_agg(user_id) INTO v_players
    FROM tournament_registrations
    WHERE tournament_id = p_tournament_id AND payment_status = 'PAID';

    -- Shuffle players for random seeding
    SELECT array_agg(player) INTO v_players FROM (SELECT unnest(v_players) AS player ORDER BY random()) AS shuffled;

    -- Generate rounds_config JSON
    SELECT jsonb_agg(
        jsonb_build_object('round', round_num, 'name', 
            CASE round_num
                WHEN v_rounds THEN 'Final'
                WHEN v_rounds - 1 THEN 'Semi-finals'
                WHEN v_rounds - 2 THEN 'Quarter-finals'
                ELSE 'Round of ' || power(2, v_rounds - round_num + 1)::int
            END
        ) ORDER BY round_num
    ) INTO v_rounds_config
    FROM generate_series(1, v_rounds) AS round_num;

    -- Update the tournament with the generated rounds config
    UPDATE tournaments SET rounds_config = v_rounds_config WHERE id = p_tournament_id;

   -- Create matches from final round backwards to link them up
    FOR v_round_number IN REVERSE v_rounds..1 LOOP
        v_matches_in_round := v_participants_count / power(2, v_round_number);

        FOR v_match_number IN 1..v_matches_in_round LOOP
            v_next_match_id := NULL;
            IF v_round_number < v_rounds THEN
                -- Link to the next round's match
                v_next_match_number := ceil(v_match_number / 2.0);
                SELECT id INTO v_next_match_id
                FROM tournament_matches
                WHERE tournament_id = p_tournament_id
                  AND round_number = v_round_number + 1
                  AND match_number = v_next_match_number;
            END IF;

            INSERT INTO tournament_matches (
                tournament_id,
                round_number,
                match_number,
                round_order,
                next_match_id
            )
            VALUES (
                p_tournament_id,
                v_round_number,
                v_match_number,
                v_match_number,
                v_next_match_id
            )
            RETURNING id INTO v_match_id;

            -- Assign players only for the first round
            IF v_round_number = 1 THEN
                UPDATE tournament_matches
                SET
                    player1_id = v_players[v_player_index],
                    player2_id = v_players[v_player_index + 1]
                WHERE id = v_match_id;
                v_player_index := v_player_index + 2;
            END IF;
        END LOOP;
    END LOOP;

END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- Function to fetch full bracket details for a tournament
-- ============================================================================
CREATE OR REPLACE FUNCTION get_tournament_bracket_details(p_tournament_id uuid)
RETURNS jsonb AS $$
DECLARE
    v_bracket_data jsonb;
BEGIN
    SELECT
        jsonb_agg(
            jsonb_build_object(
                'name', COALESCE(
                    (SELECT elem ->> 'name'
                     FROM tournaments t, jsonb_array_elements(t.rounds_config) AS elem
                     WHERE t.id = p_tournament_id AND (elem ->> 'round')::int = m.round_number),
                    'Round ' || m.round_number
                ),
                'matches', matches_in_round
            ) ORDER BY m.round_number
        )
    INTO v_bracket_data
    FROM (
        SELECT
            round_number,
            jsonb_agg(
                jsonb_build_object(
                    'id', tm.id,
                    'next_match_id', tm.next_match_id,
                    'round_order', tm.round_order,
                    'scores', tm.scores, -- Assuming scores are like {"sets": [{"player1": 21, "player2": 19}]}
                    'winner_id', tm.winner_id,
                    'player1', (
                        SELECT jsonb_build_object('id', u.id, 'name', u.full_name, 'avatarUrl', u.avatar_url)
                        FROM users u WHERE u.id = tm.player1_id
                    ),
                    'player2', (
                        SELECT jsonb_build_object('id', u.id, 'name', u.full_name, 'avatarUrl', u.avatar_url)
                        FROM users u WHERE u.id = tm.player2_id
                    )
                ) ORDER BY tm.round_order
            ) AS matches_in_round
        FROM
            tournament_matches tm
        WHERE
            tm.tournament_id = p_tournament_id
        GROUP BY
            round_number
    ) m;

    RETURN v_bracket_data;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- Function to update a match's score and advance the winner
-- ============================================================================
CREATE OR REPLACE FUNCTION update_match_score(
    p_match_id uuid,
    p_scores jsonb,
    p_winner_id uuid
)
RETURNS void AS $$
DECLARE
    v_match record;
    v_next_match record;
BEGIN
    -- Update the current match with the scores and winner
    UPDATE tournament_matches
    SET
        scores = p_scores,
        winner_id = p_winner_id
    WHERE id = p_match_id
    RETURNING * INTO v_match;

    -- If there is a next match, advance the winner
    IF v_match.next_match_id IS NOT NULL THEN
        -- Check the position of the current match to determine if the winner is player1 or player2 in the next match
        SELECT * INTO v_next_match FROM tournament_matches WHERE id = v_match.next_match_id;

        -- The match with the lower round_order fills the player1_id slot in the next round
        IF v_match.round_order % 2 = 1 THEN
            UPDATE tournament_matches
            SET player1_id = p_winner_id
            WHERE id = v_match.next_match_id;
        ELSE
            UPDATE tournament_matches
            SET player2_id = p_winner_id
            WHERE id = v_match.next_match_id;
        END IF;
    END IF;

    -- Special case: If this is the final match, update the tournament winner
    IF v_match.next_match_id IS NULL AND v_match.round_number > 1 THEN
        UPDATE tournaments
        SET winner_id = p_winner_id
        WHERE id = v_match.tournament_id;
    END IF;
END;
$$ LANGUAGE plpgsql;


COMMIT;
