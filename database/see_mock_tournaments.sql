-- ============================================================================
-- Insert Mock Tournaments (matching constants.ts MOCK_TOURNAMENTS)
-- ============================================================================
-- Run this script to insert tournaments that match the UI mock data
-- Note: Make sure locations exist first (Larkin and Senai Saleng)

-- Hapus data turnamen mock yang ada untuk memastikan data selalu bersih saat di-run ulang
DELETE FROM tournaments WHERE id IN (
    '550e8400-e29b-41d4-a716-446655440021',
    '550e8400-e29b-41d4-a716-446655440022',
    '550e8400-e29b-41d4-a716-446655440023'
);

-- Insert mock tournaments matching constants.ts
INSERT INTO tournaments (id, name, description, sport_type, location_id, start_date, end_date, registration_deadline, entry_fee, prize_pool, max_participants, current_participants, status, banner_url) VALUES
(
    '550e8400-e29b-41d4-a716-446655440021', -- t1 -> UUID
    'PS Badminton Open 2024',
    'Turnamen tahunan yang siap untuk generate bracket. Jumlah peserta sudah sesuai (32).',
    'BADMINTON',
    '550e8400-e29b-41d4-a716-446655440001', -- Larkin location
    '2024-08-15',
    '2024-08-18',
    '2024-08-10',
    50.00,
    5000.00,
    32,
    32, -- Jumlah peserta diubah menjadi 32 agar bracket bisa dibuat
    'REGISTRATION_OPEN', -- Status diubah agar lebih masuk akal untuk generate bracket
    'https://picsum.photos/seed/tourney1/800/400'
),
(
    '550e8400-e29b-41d4-a716-446655440022', -- t2 -> UUID
    'Johor Community League (Live)',
    'Community badminton league tournament for players of all levels.',
    'BADMINTON',
    '550e8400-e29b-41d4-a716-446655440001', -- Larkin location
    '2024-08-20',
    '2024-08-20',
    '2024-08-15',
    30.00,
    0.00, -- Gear & Vouchers (no cash prize)
    16,
    16,
    'LIVE',
    'https://picsum.photos/seed/tourney2/800/400'
),
(
    '550e8400-e29b-41d4-a716-446655440023', -- t3 -> UUID
    'July Badminton Ladder (Completed)',
    'Monthly ladder tournament for regular players to compete and improve rankings.',
    'BADMINTON',
    '550e8400-e29b-41d4-a716-446655440002', -- Senai Saleng location
    '2024-07-01',
    '2024-07-31',
    '2024-06-25',
    10.00,
    0.00, -- Bragging Rights (no cash prize)
    8, -- Jumlah peserta diubah menjadi 8 agar konsisten
    8,
    'COMPLETED',
    'https://picsum.photos/seed/tourney3/800/400'
);

-- Catatan: klausa ON CONFLICT dihapus karena kita sudah melakukan DELETE di awal.