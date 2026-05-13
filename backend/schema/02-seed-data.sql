-- KC Dream Center Seed Data
-- Loads sample data for development/testing
-- This runs AFTER schema.sql (01-schema.sql)

-- ==========================================
-- SAMPLE ADDRESSES
-- ==========================================

INSERT INTO addresses (id, address_type, street, city, state, zip, country) VALUES
('00000000-0000-0000-0000-000000000001', 'ministry_location', '123 Main Street', 'Kansas City', 'MO', '64101', 'USA'),
('00000000-0000-0000-0000-000000000002', 'persons_address', '456 Oak Avenue', 'Kansas City', 'MO', '64108', 'USA'),
('00000000-0000-0000-0000-000000000003', 'persons_address', '789 Elm Street', 'Overland Park', 'KS', '66204', 'USA');

-- ==========================================
-- SAMPLE LOCATIONS
-- ==========================================

INSERT INTO locations (id, name, address_id) VALUES
('10000000-0000-0000-0000-000000000001', 'KC Dream Center Main Campus', '00000000-0000-0000-0000-000000000001'),
('10000000-0000-0000-0000-000000000002', 'Community Outreach Center', '00000000-0000-0000-0000-000000000001'),
('10000000-0000-0000-0000-000000000003', 'Mobile Distribution Point', '00000000-0000-0000-0000-000000000001');

-- ==========================================
-- SAMPLE PERSONS
-- ==========================================

INSERT INTO persons (id, first_name, last_name, email, phone, date_of_birth, gender) VALUES
-- Admin users
('20000000-0000-0000-0000-000000000001', 'Thomas', 'Lafountain', 't.lafountain@devmatiq.com', '213-214-9951', '1988-09-09', 'male'),
('20000000-0000-0000-0000-000000000002', 'Thomas', 'Lafountain', 'management@devmatiq.com', '213-214-9951', '1988-09-09', 'male'),
-- Sample volunteers
('20000000-0000-0000-0000-000000000003', 'Sarah', 'Johnson', 'sarah.j@email.com', '816-555-0101', '1992-03-15', 'female'),
('20000000-0000-0000-0000-000000000004', 'Michael', 'Williams', 'mike.w@email.com', '913-555-0102', '1985-07-22', 'male'),
('20000000-0000-0000-0000-000000000005', 'Emily', 'Davis', 'emily.d@email.com', '816-555-0103', '1990-11-30', 'female'),
-- Emergency contacts
('20000000-0000-0000-0000-000000000006', 'Jennifer', 'Lafountain', 'jen.laf@email.com', '213-555-0001', '1990-05-12', 'female'),
('20000000-0000-0000-0000-000000000007', 'Robert', 'Johnson', 'rob.j@email.com', '816-555-0201', '1960-01-10', 'male');

-- ==========================================
-- SAMPLE HOUSEHOLDS
-- ==========================================

-- First create users (we'll set passwords via Django command later)
INSERT INTO users (id, email, password, email_verified, is_active, is_staff, is_superuser, household_id) VALUES
('30000000-0000-0000-0000-000000000001', 't.lafountain@devmatiq.com', '', true, true, true, true, NULL),
('30000000-0000-0000-0000-000000000002', 'management@devmatiq.com', '', true, true, true, true, NULL),
('30000000-0000-0000-0000-000000000003', 'sarah.j@email.com', '', true, true, false, false, NULL),
('30000000-0000-0000-0000-000000000004', 'mike.w@email.com', '', true, true, false, false, NULL),
('30000000-0000-0000-0000-000000000005', 'emily.d@email.com', '', true, true, false, false, NULL);

-- Create households
INSERT INTO households (id, name, primary_contact_user_id) VALUES
('40000000-0000-0000-0000-000000000001', 'Lafountain Family', '30000000-0000-0000-0000-000000000001'),
('40000000-0000-0000-0000-000000000002', 'Johnson Family', '30000000-0000-0000-0000-000000000003'),
('40000000-0000-0000-0000-000000000003', 'Williams Family', '30000000-0000-0000-0000-000000000004');

-- Link users to households
UPDATE users SET household_id = '40000000-0000-0000-0000-000000000001' WHERE id = '30000000-0000-0000-0000-000000000001';
UPDATE users SET household_id = '40000000-0000-0000-0000-000000000001' WHERE id = '30000000-0000-0000-0000-000000000002';
UPDATE users SET household_id = '40000000-0000-0000-0000-000000000002' WHERE id = '30000000-0000-0000-0000-000000000003';
UPDATE users SET household_id = '40000000-0000-0000-0000-000000000003' WHERE id = '30000000-0000-0000-0000-000000000004';

-- ==========================================
-- SAMPLE PROFILES
-- ==========================================

INSERT INTO profiles (id, user_id, person_id, address_id, preferred_language, volunteer_availability, has_volunteered_before, profile_complete) VALUES
('50000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'english', 'weekly', true, true),
('50000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002', 'english', 'weekly', true, true),
('50000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000003', 'english', 'monthly', true, true),
('50000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000003', 'english', 'weekly', false, true),
('50000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000003', 'spanish', 'quarterly', false, true);

-- ==========================================
-- SAMPLE EMERGENCY CONTACTS
-- ==========================================

INSERT INTO emergency_contacts (id, person_id, relationship) VALUES
('60000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000006', 'spouse'),
('60000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000007', 'father');

INSERT INTO user_emergency_contacts (id, user_id, emergency_contact_id, priority) VALUES
('61000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000001', 1),
('61000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000003', '60000000-0000-0000-0000-000000000002', 1);

-- ==========================================
-- SAMPLE EVENTS
-- ==========================================

INSERT INTO events (id, title, description, category, event_date, start_time, end_time, location_id, max_attendees, contact_person, is_active, created_by) VALUES
('70000000-0000-0000-0000-000000000001', 'Community BBQ', 'Annual summer BBQ and community gathering', 'community', CURRENT_DATE + INTERVAL '30 days', '12:00', '16:00', '10000000-0000-0000-0000-000000000001', 200, '30000000-0000-0000-0000-000000000001', true, '30000000-0000-0000-0000-000000000001'),
('70000000-0000-0000-0000-000000000002', 'Christmas Party', 'Annual holiday celebration for families', 'holiday', CURRENT_DATE + INTERVAL '60 days', '18:00', '21:00', '10000000-0000-0000-0000-000000000001', 150, '30000000-0000-0000-0000-000000000001', true, '30000000-0000-0000-0000-000000000001'),
('70000000-0000-0000-0000-000000000003', 'Back to School Event', 'School supplies giveaway and activities', 'educational', CURRENT_DATE + INTERVAL '15 days', '10:00', '14:00', '10000000-0000-0000-0000-000000000001', 300, '30000000-0000-0000-0000-000000000002', true, '30000000-0000-0000-0000-000000000002'),
('70000000-0000-0000-0000-000000000004', 'Youth Sports Day', 'Basketball and soccer tournament', 'sports', CURRENT_DATE + INTERVAL '20 days', '09:00', '15:00', '10000000-0000-0000-0000-000000000002', 100, '30000000-0000-0000-0000-000000000001', true, '30000000-0000-0000-0000-000000000001');

-- ==========================================
-- SAMPLE VOLUNTEER OPPORTUNITIES
-- ==========================================

INSERT INTO volunteer_opportunities (id, title, description, category, location_id, minimum_age, is_transportation_required, contact_person, is_active, created_by) VALUES
('80000000-0000-0000-0000-000000000001', 'Food Pantry Assistant', 'Help distribute food to families in need', 'pantry', '10000000-0000-0000-0000-000000000001', 16, false, '30000000-0000-0000-0000-000000000001', true, '30000000-0000-0000-0000-000000000001'),
('80000000-0000-0000-0000-000000000002', 'Street Outreach Team', 'Provide meals and support to homeless community', 'street_outreach', '10000000-0000-0000-0000-000000000002', 18, true, '30000000-0000-0000-0000-000000000001', true, '30000000-0000-0000-0000-000000000001'),
('80000000-0000-0000-0000-000000000003', 'Kids Program Helper', 'Assist with after-school programs for children', 'kidz', '10000000-0000-0000-0000-000000000001', 18, false, '30000000-0000-0000-0000-000000000002', true, '30000000-0000-0000-0000-000000000002'),
('80000000-0000-0000-0000-000000000004', 'Mobile Food Distribution', 'Help load and deliver food to distribution sites', 'mobile_food_distribution', '10000000-0000-0000-0000-000000000003', 16, true, '30000000-0000-0000-0000-000000000001', true, '30000000-0000-0000-0000-000000000001'),
('80000000-0000-0000-0000-000000000005', 'Adopt-a-Block Cleanup', 'Neighborhood cleanup and beautification', 'adopt_a_block', '10000000-0000-0000-0000-000000000002', 13, false, '30000000-0000-0000-0000-000000000002', true, '30000000-0000-0000-0000-000000000002');

-- ==========================================
-- SAMPLE VOLUNTEER OCCURRENCES
-- ==========================================

INSERT INTO volunteer_opportunity_occurrences (id, opportunity_id, occurrence_datetime, end_datetime, max_volunteers, is_cancelled, created_by) VALUES
-- Food Pantry (weekly)
('81000000-0000-0000-0000-000000000001', '80000000-0000-0000-0000-000000000001', CURRENT_DATE + INTERVAL '3 days' + TIME '10:00', CURRENT_DATE + INTERVAL '3 days' + TIME '14:00', 10, false, '30000000-0000-0000-0000-000000000001'),
('81000000-0000-0000-0000-000000000002', '80000000-0000-0000-0000-000000000001', CURRENT_DATE + INTERVAL '10 days' + TIME '10:00', CURRENT_DATE + INTERVAL '10 days' + TIME '14:00', 10, false, '30000000-0000-0000-0000-000000000001'),
-- Street Outreach (weekly)
('81000000-0000-0000-0000-000000000003', '80000000-0000-0000-0000-000000000002', CURRENT_DATE + INTERVAL '5 days' + TIME '18:00', CURRENT_DATE + INTERVAL '5 days' + TIME '21:00', 8, false, '30000000-0000-0000-0000-000000000001'),
('81000000-0000-0000-0000-000000000004', '80000000-0000-0000-0000-000000000002', CURRENT_DATE + INTERVAL '12 days' + TIME '18:00', CURRENT_DATE + INTERVAL '12 days' + TIME '21:00', 8, false, '30000000-0000-0000-0000-000000000001'),
-- Kids Program (twice weekly)
('81000000-0000-0000-0000-000000000005', '80000000-0000-0000-0000-000000000003', CURRENT_DATE + INTERVAL '2 days' + TIME '15:00', CURRENT_DATE + INTERVAL '2 days' + TIME '18:00', 5, false, '30000000-0000-0000-0000-000000000002'),
('81000000-0000-0000-0000-000000000006', '80000000-0000-0000-0000-000000000003', CURRENT_DATE + INTERVAL '4 days' + TIME '15:00', CURRENT_DATE + INTERVAL '4 days' + TIME '18:00', 5, false, '30000000-0000-0000-0000-000000000002');

-- ==========================================
-- SAMPLE PANTRY SERVICES
-- ==========================================

INSERT INTO pantry_services (id, type, location_id, max_appointments_per_slot, visit_limit_days, appointment_duration_minutes, is_active, contact_person) VALUES
('90000000-0000-0000-0000-000000000001', 'food', '10000000-0000-0000-0000-000000000001', 2, 14, 15, true, '30000000-0000-0000-0000-000000000001'),
('90000000-0000-0000-0000-000000000002', 'clothing', '10000000-0000-0000-0000-000000000001', 1, 28, 30, true, '30000000-0000-0000-0000-000000000002');

-- ==========================================
-- SAMPLE PANTRY SCHEDULES
-- ==========================================

INSERT INTO pantry_schedules (id, service_id, day_of_week, start_time, end_time, is_active) VALUES
-- Food Pantry: Mon, Wed, Fri
('91000000-0000-0000-0000-000000000001', '90000000-0000-0000-0000-000000000001', 'monday', '10:00', '16:00', true),
('91000000-0000-0000-0000-000000000002', '90000000-0000-0000-0000-000000000001', 'wednesday', '10:00', '16:00', true),
('91000000-0000-0000-0000-000000000003', '90000000-0000-0000-0000-000000000001', 'friday', '10:00', '16:00', true),
-- Clothing Pantry: Tue, Thu, Fri
('91000000-0000-0000-0000-000000000004', '90000000-0000-0000-0000-000000000002', 'tuesday', '09:00', '16:30', true),
('91000000-0000-0000-0000-000000000005', '90000000-0000-0000-0000-000000000002', 'thursday', '09:00', '16:30', true),
('91000000-0000-0000-0000-000000000006', '90000000-0000-0000-0000-000000000002', 'friday', '09:00', '16:30', true);

-- ==========================================
-- SAMPLE CAMPAIGNS
-- ==========================================

INSERT INTO campaigns (id, title, description, goal, start_date, end_date, is_active, category, created_by) VALUES
('A0000000-0000-0000-0000-000000000001', 'Winter Warmth Campaign', 'Raise funds for winter coats and blankets', 10000.00, CURRENT_DATE - INTERVAL '10 days', CURRENT_DATE + INTERVAL '50 days', true, 'Seasonal', '30000000-0000-0000-0000-000000000001'),
('A0000000-0000-0000-0000-000000000002', 'Back to School Drive', 'School supplies for underprivileged children', 5000.00, CURRENT_DATE - INTERVAL '5 days', CURRENT_DATE + INTERVAL '25 days', true, 'Education', '30000000-0000-0000-0000-000000000002'),
('A0000000-0000-0000-0000-000000000003', 'Feed the Community', 'Ongoing food pantry support', 25000.00, CURRENT_DATE - INTERVAL '30 days', CURRENT_DATE + INTERVAL '335 days', true, 'Food Security', '30000000-0000-0000-0000-000000000001');

-- ==========================================
-- SAMPLE REQUIREMENTS
-- ==========================================

INSERT INTO requirements (id, requirement, created_by) VALUES
('B0000000-0000-0000-0000-000000000001', 'Signed Waiver Required', '30000000-0000-0000-0000-000000000001'),
('B0000000-0000-0000-0000-000000000002', 'Background Check Required', '30000000-0000-0000-0000-000000000001'),
('B0000000-0000-0000-0000-000000000003', 'Must be 18 or older', '30000000-0000-0000-0000-000000000001'),
('B0000000-0000-0000-0000-000000000004', 'Valid Driver License Required', '30000000-0000-0000-0000-000000000001'),
('B0000000-0000-0000-0000-000000000005', 'RSVP Required', '30000000-0000-0000-0000-000000000002');

-- ==========================================
-- LINK REQUIREMENTS TO OPPORTUNITIES
-- ==========================================

INSERT INTO volunteer_opportunity_requirements (id, opportunity_id, requirement_id, created_by) VALUES
('C0000000-0000-0000-0000-000000000001', '80000000-0000-0000-0000-000000000001', 'B0000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001'),
('C0000000-0000-0000-0000-000000000002', '80000000-0000-0000-0000-000000000002', 'B0000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001'),
('C0000000-0000-0000-0000-000000000003', '80000000-0000-0000-0000-000000000002', 'B0000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000001'),
('C0000000-0000-0000-0000-000000000004', '80000000-0000-0000-0000-000000000002', 'B0000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000001'),
('C0000000-0000-0000-0000-000000000005', '80000000-0000-0000-0000-000000000002', 'B0000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000001');

-- ==========================================
-- SAMPLE ROLES & PERMISSIONS
-- ==========================================

INSERT INTO roles (id, name, description, is_active) VALUES
('D0000000-0000-0000-0000-000000000001', 'Administrator', 'Full system access', true),
('D0000000-0000-0000-0000-000000000002', 'Volunteer Coordinator', 'Manage volunteer opportunities and registrations', true),
('D0000000-0000-0000-0000-000000000003', 'Event Manager', 'Manage events and registrations', true),
('D0000000-0000-0000-0000-000000000004', 'Volunteer', 'Basic volunteer access', true);

INSERT INTO permissions (id, name, description, resource, action, is_active) VALUES
('E0000000-0000-0000-0000-000000000001', 'Manage Users', 'Create, edit, delete users', 'users', 'manage', true),
('E0000000-0000-0000-0000-000000000002', 'View Reports', 'Access system reports', 'reports', 'read', true),
('E0000000-0000-0000-0000-000000000003', 'Manage Events', 'Create and manage events', 'events', 'manage', true),
('E0000000-0000-0000-0000-000000000004', 'Manage Donations', 'Process and view donations', 'donations', 'manage', true),
('E0000000-0000-0000-0000-000000000005', 'View Profile', 'View own profile', 'profiles', 'read', true);

-- Link permissions to roles
INSERT INTO role_permissions (id, role_id, permission_id, granted_by) VALUES
('F0000000-0000-0000-0000-000000000001', 'D0000000-0000-0000-0000-000000000001', 'E0000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001'),
('F0000000-0000-0000-0000-000000000002', 'D0000000-0000-0000-0000-000000000001', 'E0000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000001'),
('F0000000-0000-0000-0000-000000000003', 'D0000000-0000-0000-0000-000000000001', 'E0000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000001'),
('F0000000-0000-0000-0000-000000000004', 'D0000000-0000-0000-0000-000000000001', 'E0000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000001');

-- Assign admin role to both admin users
INSERT INTO user_roles (id, user_id, role_id, assigned_by, is_active) VALUES
('A1000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'D0000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', true),
('A1000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', 'D0000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', true);

-- ==========================================
-- SAMPLE ORGANIZATION SETTINGS
-- ==========================================

INSERT INTO organization_settings (id, name, timezone, date_format, time_format, currency, language, address_id, phone, email, website) VALUES
('A2000000-0000-0000-0000-000000000001', 'KC Dream Center', 'America/Chicago', 'MM/DD/YYYY', '12h', 'USD', 'en', '00000000-0000-0000-0000-000000000001', '816-555-KCDC', 'info@kcdreamcenter.org', 'https://kcdreamcenter.org');

-- ==========================================
-- SAMPLE COMMUNICATION PREFERENCES
-- ==========================================

INSERT INTO communication_preferences (id, user_id, email_enabled, sms_enabled, phone_enabled, newsletter_enabled) VALUES
('A3000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', true, true, true, false),
('A3000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', true, true, true, false),
('A3000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000003', true, true, false, true),
('A3000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000004', true, false, false, false),
('A3000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', true, true, true, true);

-- ==========================================
-- SAMPLE HOUSEHOLD MEMBERS
-- ==========================================

-- Create persons for household members
INSERT INTO persons (id, first_name, last_name, email, phone, date_of_birth, gender) VALUES
-- Johnson family children
('20000000-0000-0000-0000-000000000010', 'Emma', 'Johnson', NULL, NULL, '2012-06-15', 'female'),
('20000000-0000-0000-0000-000000000011', 'Noah', 'Johnson', NULL, NULL, '2015-09-22', 'male'),
-- Williams family spouse
('20000000-0000-0000-0000-000000000012', 'Jessica', 'Williams', 'jessica.w@email.com', '913-555-0105', '1987-04-18', 'female');

INSERT INTO household_members (id, household_id, person_id, relationship, is_minor) VALUES
-- Johnson family members
('A4000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000010', 'child', true),
('A4000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000011', 'child', true),
-- Williams family spouse
('A4000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000012', 'spouse', false);

-- ==========================================
-- SAMPLE CONTACT INQUIRIES
-- ==========================================

-- Create addresses for inquiries
INSERT INTO addresses (id, address_type, street, city, state, zip, country) VALUES
('00000000-0000-0000-0000-000000000010', 'persons_address', '321 Park Lane', 'Kansas City', 'MO', '64110', 'USA'),
('00000000-0000-0000-0000-000000000011', 'persons_address', '654 River Road', 'Independence', 'MO', '64050', 'USA'),
('00000000-0000-0000-0000-000000000012', 'persons_address', '987 Hill Street', 'Lee''s Summit', 'MO', '64063', 'USA');

INSERT INTO contact_inquiries (id, first_name, last_name, email, phone, street, city, state, zip, preferred_contact_method, best_time_to_contact, message, consent_given, status, assigned_to, responded_at) VALUES
('A5000000-0000-0000-0000-000000000001', 'David', 'Martinez', 'david.m@email.com', '816-555-0301', '321 Park Lane', 'Kansas City', 'MO', '64110', 'email', 'morning', 'Interested in volunteering at the food pantry', true, 'new', NULL, NULL),
('A5000000-0000-0000-0000-000000000002', 'Lisa', 'Anderson', 'lisa.a@email.com', '913-555-0302', '654 River Road', 'Independence', 'MO', '64050', 'phone', 'afternoon', 'Need assistance with winter heating bills', true, 'in_progress', '30000000-0000-0000-0000-000000000001', NULL),
('A5000000-0000-0000-0000-000000000003', 'James', 'Taylor', 'james.t@email.com', '816-555-0303', '987 Hill Street', 'Lee''s Summit', 'MO', '64063', 'email', 'evening', 'Question about upcoming community events', true, 'responded', '30000000-0000-0000-0000-000000000002', CURRENT_TIMESTAMP - INTERVAL '2 days'),
('A5000000-0000-0000-0000-000000000004', 'Maria', 'Garcia', 'maria.g@email.com', '816-555-0304', '321 Park Lane', 'Kansas City', 'MO', '64110', 'sms', 'morning', 'Want to partner with our church for food distribution', true, 'closed', '30000000-0000-0000-0000-000000000001', CURRENT_TIMESTAMP - INTERVAL '5 days');

-- ==========================================
-- SAMPLE EVENT REGISTRATIONS
-- ==========================================

INSERT INTO event_registrations (id, event_id, user_id, household_id, registration_type, attendee_count, special_needs, status, registered_by) VALUES
-- Community BBQ registrations
('A6000000-0000-0000-0000-000000000001', '70000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000002', 'household', 4, 'Vegetarian meals for 2 people', 'confirmed', '30000000-0000-0000-0000-000000000003'),
('A6000000-0000-0000-0000-000000000002', '70000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000004', '40000000-0000-0000-0000-000000000003', 'household', 2, NULL, 'confirmed', '30000000-0000-0000-0000-000000000004'),
-- Christmas Party registrations
('A6000000-0000-0000-0000-000000000003', '70000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000002', 'household', 4, 'Kids ages 8 and 11', 'confirmed', '30000000-0000-0000-0000-000000000003'),
('A6000000-0000-0000-0000-000000000004', '70000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000005', NULL, 'individual', 1, NULL, 'pending', '30000000-0000-0000-0000-000000000005'),
-- Back to School Event registrations
('A6000000-0000-0000-0000-000000000005', '70000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000002', 'household', 2, '2 children need school supplies', 'confirmed', '30000000-0000-0000-0000-000000000003'),
-- Youth Sports Day registrations
('A6000000-0000-0000-0000-000000000006', '70000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000002', 'household', 1, 'Son interested in basketball', 'confirmed', '30000000-0000-0000-0000-000000000003'),
('A6000000-0000-0000-0000-000000000007', '70000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000004', NULL, 'individual', 1, NULL, 'waitlisted', '30000000-0000-0000-0000-000000000004');

-- ==========================================
-- SAMPLE EVENT REQUIREMENTS
-- ==========================================

INSERT INTO event_requirements (id, event_id, requirement_id, created_by) VALUES
-- Christmas Party requires waiver and RSVP
('A7000000-0000-0000-0000-000000000001', '70000000-0000-0000-0000-000000000002', 'B0000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001'),
('A7000000-0000-0000-0000-000000000002', '70000000-0000-0000-0000-000000000002', 'B0000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000001'),
-- Community BBQ requires RSVP
('A7000000-0000-0000-0000-000000000003', '70000000-0000-0000-0000-000000000001', 'B0000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000001');

-- ==========================================
-- SAMPLE PANTRY APPOINTMENTS
-- ==========================================

INSERT INTO pantry_appointments (id, service_id, user_id, household_id, scheduled_date, scheduled_time, appointment_status, household_size, special_requests, created_by) VALUES
-- Food pantry appointments
('A8000000-0000-0000-0000-000000000001', '90000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000002', CURRENT_DATE + INTERVAL '5 days', '10:00', 'scheduled', 4, 'Gluten-free items needed', '30000000-0000-0000-0000-000000000003'),
('A8000000-0000-0000-0000-000000000002', '90000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000005', NULL, CURRENT_DATE + INTERVAL '8 days', '14:00', 'scheduled', 1, NULL, '30000000-0000-0000-0000-000000000005'),
-- Clothing pantry appointments
('A8000000-0000-0000-0000-000000000003', '90000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000002', CURRENT_DATE + INTERVAL '6 days', '09:30', 'scheduled', 4, 'Winter coats for kids ages 8 and 11', '30000000-0000-0000-0000-000000000003'),
('A8000000-0000-0000-0000-000000000004', '90000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000004', '40000000-0000-0000-0000-000000000003', CURRENT_DATE + INTERVAL '11 days', '11:00', 'scheduled', 2, NULL, '30000000-0000-0000-0000-000000000004');

-- ==========================================
-- SAMPLE PANTRY SERVICE REQUIREMENTS
-- ==========================================

INSERT INTO pantry_service_requirements (id, service_id, requirement_id, created_by) VALUES
('A9000000-0000-0000-0000-000000000001', '90000000-0000-0000-0000-000000000001', 'B0000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001'),
('A9000000-0000-0000-0000-000000000002', '90000000-0000-0000-0000-000000000002', 'B0000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001');

-- ==========================================
-- SAMPLE RECURRENCE RULES
-- ==========================================

INSERT INTO recurrence_rules (id, opportunity_id, rrule, start_date, end_date, created_by) VALUES
-- Food Pantry: Every Monday at 10am
('B1000000-0000-0000-0000-000000000001', '80000000-0000-0000-0000-000000000001', 'FREQ=WEEKLY;BYDAY=MO', CURRENT_DATE, CURRENT_DATE + INTERVAL '90 days', '30000000-0000-0000-0000-000000000001'),
-- Street Outreach: Every Friday at 6pm
('B1000000-0000-0000-0000-000000000002', '80000000-0000-0000-0000-000000000002', 'FREQ=WEEKLY;BYDAY=FR', CURRENT_DATE, CURRENT_DATE + INTERVAL '90 days', '30000000-0000-0000-0000-000000000001'),
-- Kids Program: Every Tuesday and Thursday at 3pm
('B1000000-0000-0000-0000-000000000003', '80000000-0000-0000-0000-000000000003', 'FREQ=WEEKLY;BYDAY=TU,TH', CURRENT_DATE, CURRENT_DATE + INTERVAL '90 days', '30000000-0000-0000-0000-000000000002');

-- ==========================================
-- SAMPLE VOLUNTEER REGISTRATIONS
-- ==========================================

INSERT INTO volunteer_registrations (id, occurrence_id, user_id, registration_status, check_in_time, check_out_time, hours_served, notes) VALUES
-- Food pantry shifts (completed)
('B2000000-0000-0000-0000-000000000001', '81000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000003', 'attended', CURRENT_DATE - INTERVAL '4 days' + TIME '10:00', CURRENT_DATE - INTERVAL '4 days' + TIME '14:00', 4.0, 'Great volunteer, very helpful'),
('B2000000-0000-0000-0000-000000000002', '81000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000004', 'attended', CURRENT_DATE - INTERVAL '4 days' + TIME '10:00', CURRENT_DATE - INTERVAL '4 days' + TIME '14:00', 4.0, NULL),
-- Upcoming food pantry shift (registered)
('B2000000-0000-0000-0000-000000000003', '81000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000003', 'registered', NULL, NULL, NULL, NULL),
('B2000000-0000-0000-0000-000000000004', '81000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000005', 'registered', NULL, NULL, NULL, NULL),
-- Street outreach shifts
('B2000000-0000-0000-0000-000000000005', '81000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000004', 'registered', NULL, NULL, NULL, NULL),
('B2000000-0000-0000-0000-000000000006', '81000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000004', 'registered', NULL, NULL, NULL, NULL),
-- Kids program shifts
('B2000000-0000-0000-0000-000000000007', '81000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', 'registered', NULL, NULL, NULL, NULL);

-- ==========================================
-- SAMPLE STRIPE CUSTOMERS
-- ==========================================

INSERT INTO stripe_customers (id, user_id, stripe_customer_id, email, default_payment_method_id) VALUES
('B3000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'cus_PQRst12345uvwxy', 't.lafountain@devmatiq.com', NULL),
('B3000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000003', 'cus_ABCde67890fghij', 'sarah.j@email.com', NULL);

-- ==========================================
-- SAMPLE PAYMENT METHODS
-- ==========================================

INSERT INTO payment_methods (id, stripe_customer_id, stripe_payment_method_id, type, last_four, brand, exp_month, exp_year, is_default) VALUES
('B4000000-0000-0000-0000-000000000001', 'B3000000-0000-0000-0000-000000000001', 'pm_1ABCDefgh123456', 'card', '4242', 'Visa', 12, 2026, true),
('B4000000-0000-0000-0000-000000000002', 'B3000000-0000-0000-0000-000000000001', 'pm_2XYZabcde789012', 'card', '5555', 'Mastercard', 06, 2025, false),
('B4000000-0000-0000-0000-000000000003', 'B3000000-0000-0000-0000-000000000002', 'pm_3LMNopqrs345678', 'card', '1234', 'Visa', 03, 2027, true);

-- Update default payment methods
UPDATE stripe_customers SET default_payment_method_id = 'B4000000-0000-0000-0000-000000000001' WHERE id = 'B3000000-0000-0000-0000-000000000001';
UPDATE stripe_customers SET default_payment_method_id = 'B4000000-0000-0000-0000-000000000003' WHERE id = 'B3000000-0000-0000-0000-000000000002';

-- ==========================================
-- SAMPLE RECURRING DONATIONS
-- ==========================================

INSERT INTO recurring_donations (id, stripe_customer_id, campaign_id, payment_method_id, amount, frequency, stripe_subscription_id, status, start_date, next_payment_date) VALUES
('B5000000-0000-0000-0000-000000000001', 'B3000000-0000-0000-0000-000000000001', 'A0000000-0000-0000-0000-000000000003', 'B4000000-0000-0000-0000-000000000001', 50.00, 'monthly', 'sub_1JKLmno12345pqr', 'active', CURRENT_DATE - INTERVAL '60 days', CURRENT_DATE + INTERVAL '30 days'),
('B5000000-0000-0000-0000-000000000002', 'B3000000-0000-0000-0000-000000000002', 'A0000000-0000-0000-0000-000000000001', 'B4000000-0000-0000-0000-000000000003', 25.00, 'monthly', 'sub_2STUvwx67890yzA', 'active', CURRENT_DATE - INTERVAL '30 days', CURRENT_DATE + INTERVAL '30 days');

-- ==========================================
-- SAMPLE DONATIONS
-- ==========================================

INSERT INTO donations (id, campaign_id, user_id, payment_method_id, recurring_donation_id, amount, donation_type, payment_status, stripe_payment_intent_id, donor_name, donor_email, donor_phone, is_anonymous, donation_date, notes) VALUES
-- One-time completed donations
('B6000000-0000-0000-0000-000000000001', 'A0000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'B4000000-0000-0000-0000-000000000001', NULL, 100.00, 'one_time', 'completed', 'pi_1ABC123xyz456def', 'Thomas Lafountain', 't.lafountain@devmatiq.com', '213-214-9951', false, CURRENT_DATE - INTERVAL '15 days', 'Winter coat donation'),
('B6000000-0000-0000-0000-000000000002', 'A0000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000003', 'B4000000-0000-0000-0000-000000000003', NULL, 75.00, 'one_time', 'completed', 'pi_2DEF456uvw789ghi', 'Sarah Johnson', 'sarah.j@email.com', '816-555-0101', false, CURRENT_DATE - INTERVAL '8 days', 'School supplies'),
('B6000000-0000-0000-0000-000000000003', NULL, NULL, NULL, NULL, 250.00, 'one_time', 'completed', 'pi_3GHI789jkl012mno', 'Anonymous Donor', 'anon@example.com', NULL, true, CURRENT_DATE - INTERVAL '3 days', 'General fund donation'),
-- Recurring donations
('B6000000-0000-0000-0000-000000000004', 'A0000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000001', 'B4000000-0000-0000-0000-000000000001', 'B5000000-0000-0000-0000-000000000001', 50.00, 'recurring', 'completed', 'pi_4JKL012pqr345stu', 'Thomas Lafountain', 't.lafountain@devmatiq.com', '213-214-9951', false, CURRENT_DATE - INTERVAL '2 days', 'Monthly food pantry support'),
('B6000000-0000-0000-0000-000000000005', 'A0000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000003', 'B4000000-0000-0000-0000-000000000003', 'B5000000-0000-0000-0000-000000000002', 25.00, 'recurring', 'completed', 'pi_5MNO345vwx678yzA', 'Sarah Johnson', 'sarah.j@email.com', '816-555-0101', false, CURRENT_DATE - INTERVAL '1 day', 'Monthly winter warmth support'),
-- Pledge
('B6000000-0000-0000-0000-000000000006', 'A0000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000004', NULL, NULL, 500.00, 'pledge', 'pending', NULL, 'Michael Williams', 'mike.w@email.com', '913-555-0102', false, CURRENT_DATE, 'Pledge for back to school drive'),
-- Pending donation
('B6000000-0000-0000-0000-000000000007', 'A0000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000005', 'B4000000-0000-0000-0000-000000000003', NULL, 150.00, 'one_time', 'pending', 'pi_6PQR678BCD901EFG', 'Emily Davis', 'emily.d@email.com', '816-555-0103', false, CURRENT_DATE, NULL);

-- ==========================================
-- SAMPLE DOCUMENTS (for receipts)
-- ==========================================

INSERT INTO documents (id, title, file_name, file_size, mime_type, blob_url, container_name, category, uploaded_by) VALUES
('C1000000-0000-0000-0000-000000000001', 'Donation Receipt RCP-2025-0001', 'receipt_rcp_2025_0001.pdf', 45632, 'application/pdf', 'https://kcdc.blob.core.windows.net/receipts/receipt_rcp_2025_0001.pdf', 'receipts', 'receipt', '30000000-0000-0000-0000-000000000001'),
('C1000000-0000-0000-0000-000000000002', 'Donation Receipt RCP-2025-0002', 'receipt_rcp_2025_0002.pdf', 44890, 'application/pdf', 'https://kcdc.blob.core.windows.net/receipts/receipt_rcp_2025_0002.pdf', 'receipts', 'receipt', '30000000-0000-0000-0000-000000000001'),
('C1000000-0000-0000-0000-000000000003', 'Donation Receipt RCP-2025-0003', 'receipt_rcp_2025_0003.pdf', 46120, 'application/pdf', 'https://kcdc.blob.core.windows.net/receipts/receipt_rcp_2025_0003.pdf', 'receipts', 'receipt', '30000000-0000-0000-0000-000000000001'),
('C1000000-0000-0000-0000-000000000004', 'Donation Receipt RCP-2025-0004', 'receipt_rcp_2025_0004.pdf', 45782, 'application/pdf', 'https://kcdc.blob.core.windows.net/receipts/receipt_rcp_2025_0004.pdf', 'receipts', 'receipt', '30000000-0000-0000-0000-000000000001'),
('C1000000-0000-0000-0000-000000000005', 'Donation Receipt RCP-2025-0005', 'receipt_rcp_2025_0005.pdf', 45234, 'application/pdf', 'https://kcdc.blob.core.windows.net/receipts/receipt_rcp_2025_0005.pdf', 'receipts', 'receipt', '30000000-0000-0000-0000-000000000001');

-- ==========================================
-- SAMPLE DONATION RECEIPTS
-- ==========================================

INSERT INTO donation_receipts (id, donation_id, receipt_number, receipt_date, amount, tax_deductible_amount, document_id, sent_via, sent_at) VALUES
('B7000000-0000-0000-0000-000000000001', 'B6000000-0000-0000-0000-000000000001', 'RCP-2025-0001', CURRENT_DATE - INTERVAL '15 days', 100.00, 100.00, 'C1000000-0000-0000-0000-000000000001', 'email', CURRENT_DATE - INTERVAL '15 days'),
('B7000000-0000-0000-0000-000000000002', 'B6000000-0000-0000-0000-000000000002', 'RCP-2025-0002', CURRENT_DATE - INTERVAL '8 days', 75.00, 75.00, 'C1000000-0000-0000-0000-000000000002', 'email', CURRENT_DATE - INTERVAL '8 days'),
('B7000000-0000-0000-0000-000000000003', 'B6000000-0000-0000-0000-000000000003', 'RCP-2025-0003', CURRENT_DATE - INTERVAL '3 days', 250.00, 250.00, 'C1000000-0000-0000-0000-000000000003', 'email', CURRENT_DATE - INTERVAL '3 days'),
('B7000000-0000-0000-0000-000000000004', 'B6000000-0000-0000-0000-000000000004', 'RCP-2025-0004', CURRENT_DATE - INTERVAL '2 days', 50.00, 50.00, 'C1000000-0000-0000-0000-000000000004', 'email', CURRENT_DATE - INTERVAL '2 days'),
('B7000000-0000-0000-0000-000000000005', 'B6000000-0000-0000-0000-000000000005', 'RCP-2025-0005', CURRENT_DATE - INTERVAL '1 day', 25.00, 25.00, 'C1000000-0000-0000-0000-000000000005', 'email', CURRENT_DATE - INTERVAL '1 day');

-- ==========================================
-- SAMPLE PARTNERS
-- ==========================================

-- Create addresses for partners
INSERT INTO addresses (id, address_type, street, city, state, zip, country) VALUES
('00000000-0000-0000-0000-000000000020', 'ministry_location', '500 Corporate Drive', 'Kansas City', 'MO', '64111', 'USA'),
('00000000-0000-0000-0000-000000000021', 'ministry_location', '200 Nonprofit Plaza', 'Overland Park', 'KS', '66210', 'USA'),
('00000000-0000-0000-0000-000000000022', 'ministry_location', '100 Faith Way', 'Kansas City', 'MO', '64105', 'USA'),
('00000000-0000-0000-0000-000000000023', 'ministry_location', '300 Government Blvd', 'Kansas City', 'MO', '64106', 'USA');

INSERT INTO partners (id, name, type, contact_name, contact_email, contact_phone, address_id, website, partnership_start_date, is_active, notes) VALUES
('B8000000-0000-0000-0000-000000000001', 'Kansas City Corporate Foundation', 'corporate', 'John Smith', 'jsmith@kccf.org', '816-555-1001', '00000000-0000-0000-0000-000000000020', 'https://www.kccf.org', CURRENT_DATE - INTERVAL '365 days', true, 'Annual food drive sponsor'),
('B8000000-0000-0000-0000-000000000002', 'Heartland Food Network', 'nonprofit', 'Susan Brown', 'sbrown@heartlandfood.org', '913-555-1002', '00000000-0000-0000-0000-000000000021', 'https://www.heartlandfood.org', CURRENT_DATE - INTERVAL '730 days', true, 'Food sourcing partnership'),
('B8000000-0000-0000-0000-000000000003', 'First Community Church', 'faith_based', 'Pastor Michael Green', 'pastor@fccommunity.org', '816-555-1003', '00000000-0000-0000-0000-000000000022', 'https://www.fccommunity.org', CURRENT_DATE - INTERVAL '180 days', true, 'Volunteer partnership and facility sharing'),
('B8000000-0000-0000-0000-000000000004', 'City of Kansas City Social Services', 'government', 'Maria Rodriguez', 'mrodriguez@kcmo.gov', '816-555-1004', '00000000-0000-0000-0000-000000000023', 'https://www.kcmo.gov/socialservices', CURRENT_DATE - INTERVAL '1095 days', true, 'Referral partnership for housing assistance');

-- ==========================================
-- SAMPLE WAIVER SETTINGS
-- ==========================================

INSERT INTO waiver_settings (id, waiver_expiration_days, send_expiration_reminder, reminder_days_before_expiration) VALUES
('B9000000-0000-0000-0000-000000000001', 365, true, 30);

-- ==========================================
-- SAMPLE WAIVER TEMPLATES
-- ==========================================

INSERT INTO waiver_templates (id, title, description, content, version, is_active, created_by) VALUES
('C2000000-0000-0000-0000-000000000001', 'Adult Volunteer Waiver', 'Standard liability waiver for adult volunteers', '<h2>KC Dream Center Volunteer Waiver</h2><p>I hereby acknowledge that I am volunteering my time and services to KC Dream Center. I understand that my participation is voluntary and that I will not receive any compensation.</p><p><strong>Release of Liability:</strong> I hereby release, waive, discharge, and covenant not to sue KC Dream Center, its officers, employees, and volunteers from any and all liability, claims, demands, actions, and causes of action whatsoever arising out of or related to any loss, damage, or injury that may be sustained by me while participating in volunteer activities.</p><p><strong>Medical Authorization:</strong> I authorize KC Dream Center to secure medical treatment for me in case of injury or illness during volunteer activities.</p><p>By signing below, I acknowledge that I have read and understood this waiver.</p>', 1, true, '30000000-0000-0000-0000-000000000001'),
('C2000000-0000-0000-0000-000000000002', 'Minor Volunteer Waiver', 'Liability waiver for volunteers under 18 years old', '<h2>KC Dream Center Minor Volunteer Waiver</h2><p>I am the parent/legal guardian of the minor named below. I hereby give permission for my child to participate in volunteer activities at KC Dream Center.</p><p><strong>Release of Liability:</strong> I hereby release, waive, discharge, and covenant not to sue KC Dream Center, its officers, employees, and volunteers from any and all liability, claims, demands, actions, and causes of action whatsoever arising out of or related to any loss, damage, or injury that may be sustained by my child while participating in volunteer activities.</p><p><strong>Medical Authorization:</strong> I authorize KC Dream Center to secure medical treatment for my child in case of injury or illness during volunteer activities.</p><p><strong>Photo Release:</strong> I grant permission for KC Dream Center to use photographs or video recordings of my child for promotional purposes.</p><p>By signing below, I acknowledge that I have read and understood this waiver and that I am the legal guardian with authority to sign.</p>', 1, true, '30000000-0000-0000-0000-000000000001');

-- ==========================================
-- SAMPLE WAIVER SUBMISSIONS
-- ==========================================

-- Create documents for signed waivers
INSERT INTO documents (id, title, file_name, file_size, mime_type, blob_url, container_name, category, uploaded_by) VALUES
('C1000000-0000-0000-0000-000000000010', 'Signed Waiver - Thomas Lafountain', 'waiver_signed_thomas_lafountain.pdf', 52340, 'application/pdf', 'https://kcdc.blob.core.windows.net/waivers/waiver_signed_thomas_lafountain.pdf', 'waivers', 'waiver', '30000000-0000-0000-0000-000000000001'),
('C1000000-0000-0000-0000-000000000011', 'Signed Waiver - Sarah Johnson', 'waiver_signed_sarah_johnson.pdf', 51890, 'application/pdf', 'https://kcdc.blob.core.windows.net/waivers/waiver_signed_sarah_johnson.pdf', 'waivers', 'waiver', '30000000-0000-0000-0000-000000000003'),
('C1000000-0000-0000-0000-000000000012', 'Signed Waiver - Noah Johnson (Minor)', 'waiver_signed_noah_johnson.pdf', 53120, 'application/pdf', 'https://kcdc.blob.core.windows.net/waivers/waiver_signed_noah_johnson.pdf', 'waivers', 'waiver', '30000000-0000-0000-0000-000000000003');

INSERT INTO waiver_submissions (id, template_id, user_id, household_member_id, signature_data, signed_at, ip_address, user_agent, signed_pdf_url, expires_at) VALUES
-- Adult waivers
('C3000000-0000-0000-0000-000000000001', 'C2000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', NULL, '{"signature":"data:image/png;base64,iVBORw0KGgoAAAANS...","signedBy":"Thomas Lafountain"}', CURRENT_DATE - INTERVAL '30 days', '192.168.1.100', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'https://kcdc.blob.core.windows.net/waivers/waiver_signed_thomas_lafountain.pdf', CURRENT_DATE + INTERVAL '335 days'),
('C3000000-0000-0000-0000-000000000002', 'C2000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000003', NULL, '{"signature":"data:image/png;base64,iVBORw0KGgoAAAANS...","signedBy":"Sarah Johnson"}', CURRENT_DATE - INTERVAL '20 days', '192.168.1.101', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'https://kcdc.blob.core.windows.net/waivers/waiver_signed_sarah_johnson.pdf', CURRENT_DATE + INTERVAL '345 days'),
-- Minor waiver
('C3000000-0000-0000-0000-000000000003', 'C2000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000003', 'A4000000-0000-0000-0000-000000000002', '{"signature":"data:image/png;base64,iVBORw0KGgoAAAANS...","signedBy":"Sarah Johnson","minorName":"Noah Johnson"}', CURRENT_DATE - INTERVAL '15 days', '192.168.1.101', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'https://kcdc.blob.core.windows.net/waivers/waiver_signed_noah_johnson.pdf', CURRENT_DATE + INTERVAL '350 days');

-- ==========================================
-- SAMPLE COMMUNICATION SETTINGS
-- ==========================================

INSERT INTO communication_settings (id, email_backend, email_host, email_port, email_use_tls, email_from_address, email_from_name, sms_provider, sms_account_sid, sms_from_number) VALUES
('C4000000-0000-0000-0000-000000000001', 'console', 'localhost', 25, false, 'noreply@kcdreamcenter.org', 'KC Dream Center', NULL, NULL, NULL);

-- ==========================================
-- NOTE: User passwords will be set via Django management command
-- The users have empty passwords in SQL, which will be updated by:
-- python manage.py seed_admin_passwords
-- ==========================================