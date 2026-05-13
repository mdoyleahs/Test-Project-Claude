-- Migration: Fix database enums to match DBML specification
-- Date: 2025-10-13
-- Description: Remove unused enums and fix enum value discrepancies

-- ==========================================
-- 1. DROP UNUSED ENUMS (not in DBML)
-- ==========================================

-- These enums exist in database but are not defined in DBML
-- and are not used by any tables
DROP TYPE IF EXISTS group_role CASCADE;
DROP TYPE IF EXISTS recurrence_pattern CASCADE;
DROP TYPE IF EXISTS type_of_document CASCADE;
DROP TYPE IF EXISTS user_role_type CASCADE;

-- ==========================================
-- 2. FIX household_relationship ENUM
-- ==========================================

-- DBML specifies only: spouse, child
-- Database has: spouse, sibling, child
-- Remove 'sibling' value

-- Create new enum type without 'sibling'
CREATE TYPE household_relationship_new AS ENUM ('spouse', 'child');

-- Update the household_members table to use the new type
ALTER TABLE household_members
  ALTER COLUMN relationship TYPE household_relationship_new
  USING relationship::text::household_relationship_new;

-- Drop old enum and rename new one
DROP TYPE household_relationship;
ALTER TYPE household_relationship_new RENAME TO household_relationship;

-- ==========================================
-- 3. FIX donation_status ENUM ORDERING
-- ==========================================

-- DBML specifies order: pending, completed, failed, cancelled, refunded, pledged
-- Database has order: completed, pending, failed, cancelled, refunded, pledged
-- Recreate enum with correct ordering

-- Note: Enum ordering in PostgreSQL affects < > comparisons
-- We need to recreate it with the correct order

-- Create new enum with DBML-specified order
CREATE TYPE donation_status_new AS ENUM (
    'pending',
    'completed',
    'failed',
    'cancelled',
    'refunded',
    'pledged'
);

-- Remove default constraint temporarily
ALTER TABLE donations ALTER COLUMN status DROP DEFAULT;

-- Update donations table to use new type
ALTER TABLE donations
  ALTER COLUMN status TYPE donation_status_new
  USING status::text::donation_status_new;

-- Restore default with new type
ALTER TABLE donations ALTER COLUMN status SET DEFAULT 'pending'::donation_status_new;

-- Drop old enum and rename new one
DROP TYPE donation_status;
ALTER TYPE donation_status_new RENAME TO donation_status;

-- ==========================================
-- VERIFICATION QUERIES (commented out)
-- ==========================================

-- Check remaining custom types:
-- SELECT typname FROM pg_type WHERE typtype = 'e' ORDER BY typname;

-- Verify household_relationship values:
-- SELECT enumlabel FROM pg_enum WHERE enumtypid = 'household_relationship'::regtype ORDER BY enumsortorder;

-- Verify donation_status values:
-- SELECT enumlabel FROM pg_enum WHERE enumtypid = 'donation_status'::regtype ORDER BY enumsortorder;
