-- Seed an admin user (password: admin123)
INSERT INTO users (email, phone, password_hash, name, role, email_verified, phone_verified)
VALUES (
  'admin@gamtix.gm',
  '+2201234567',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4bHsftMj7pMj8O2O',
  'System Admin',
  'admin',
  true,
  true
) ON CONFLICT (email) DO NOTHING;

-- Seed an organizer user (password: organizer123)
INSERT INTO users (email, phone, password_hash, name, role, email_verified, phone_verified)
VALUES (
  'organizer@gamtix.gm',
  '+2207654321',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4bHsftMj7pMj8O2O',
  'Event Organizer',
  'organizer',
  true,
  true
) ON CONFLICT (email) DO NOTHING;

-- Create sample events
INSERT INTO events (
  organizer_id,
  title,
  description,
  venue,
  location,
  event_date,
  event_end_date,
  image_url,
  is_featured,
  is_published,
  is_active
)
SELECT 
  u.id,
  'Banjul Music Festival 2026',
  'The biggest music festival in The Gambia featuring local and international artists. Join us for an unforgettable night of music, dance, and culture at the Independence Stadium.',
  'Independence Stadium',
  'Banjul, The Gambia',
  '2026-06-15 18:00:00',
  '2026-06-15 23:59:00',
  'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&q=80',
  true,
  true,
  true
FROM users u WHERE u.email = 'organizer@gamtix.gm';

INSERT INTO events (
  organizer_id,
  title,
  description,
  venue,
  location,
  event_date,
  event_end_date,
  image_url,
  is_featured,
  is_published,
  is_active
)
SELECT 
  u.id,
  'Gambia Tech Summit',
  'Connect with tech innovators, entrepreneurs, and investors at the premier technology conference in West Africa. Featuring workshops, panels, and networking opportunities.',
  'Kairaba Beach Hotel',
  'Serrekunda, The Gambia',
  '2026-05-20 09:00:00',
  '2026-05-20 18:00:00',
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
  true,
  true,
  true
FROM users u WHERE u.email = 'organizer@gamtix.gm';

INSERT INTO events (
  organizer_id,
  title,
  description,
  venue,
  location,
  event_date,
  event_end_date,
  image_url,
  is_featured,
  is_published,
  is_active
)
SELECT 
  u.id,
  'Scorpions vs Eagles - AFCON Qualifier',
  'Watch The Gambia national team take on Nigeria in this crucial Africa Cup of Nations qualifying match. Come support The Scorpions!',
  'Independence Stadium',
  'Banjul, The Gambia',
  '2026-07-10 16:00:00',
  '2026-07-10 18:30:00',
  'https://images.unsplash.com/photo-1489944440615-453fc2b6a9a9?w=800&q=80',
  false,
  true,
  true
FROM users u WHERE u.email = 'organizer@gamtix.gm';

INSERT INTO events (
  organizer_id,
  title,
  description,
  venue,
  location,
  event_date,
  event_end_date,
  image_url,
  is_featured,
  is_published,
  is_active
)
SELECT 
  u.id,
  'Roots Homecoming Festival',
  'A celebration of African heritage and diaspora connections. Experience traditional music, dance, storytelling, and cuisine from across the continent.',
  'Arch 22 Complex',
  'Banjul, The Gambia',
  '2026-08-01 10:00:00',
  '2026-08-01 22:00:00',
  'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&q=80',
  true,
  true,
  true
FROM users u WHERE u.email = 'organizer@gamtix.gm';

-- Create ticket categories for each event
DO $$
DECLARE
    event_record RECORD;
BEGIN
    FOR event_record IN SELECT id, title FROM events LOOP
        -- VIP tickets
        INSERT INTO ticket_categories (event_id, name, description, price, total_quantity, available_quantity)
        VALUES (
            event_record.id,
            'VIP',
            'Premium seating with complimentary refreshments and exclusive access',
            2500.00,
            100,
            100
        );
        
        -- Regular tickets
        INSERT INTO ticket_categories (event_id, name, description, price, total_quantity, available_quantity)
        VALUES (
            event_record.id,
            'Regular',
            'Standard admission with general seating',
            500.00,
            500,
            500
        );
        
        -- Student tickets (except sports)
        IF event_record.title NOT LIKE '%Scorpions%' THEN
            INSERT INTO ticket_categories (event_id, name, description, price, total_quantity, available_quantity)
            VALUES (
                event_record.id,
                'Student',
                'Discounted ticket for students with valid ID',
                250.00,
                200,
                200
            );
        END IF;
    END LOOP;
END $$;
