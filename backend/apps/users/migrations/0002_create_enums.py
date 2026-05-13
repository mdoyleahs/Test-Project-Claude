# Generated migration to create all PostgreSQL enum types
# This migration creates all enum types used across the application

from django.db import migrations


class Migration(migrations.Migration):

    initial = False

    dependencies = [
        ('users', '0001_initial'),
    ]

    operations = [
        # Create all enum types
        migrations.RunSQL(
            sql="""
            -- Type of Document Enum
            DO $$ BEGIN
                CREATE TYPE type_of_document AS ENUM ('images', 'waivers');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- User Language Enum
            DO $$ BEGIN
                CREATE TYPE user_language AS ENUM ('english', 'spanish');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Volunteer Availability Enum
            DO $$ BEGIN
                CREATE TYPE volunteer_availability AS ENUM ('daily', 'weekly', 'monthly', 'quarterly', 'never');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Household Relationship Enum
            DO $$ BEGIN
                CREATE TYPE household_relationship AS ENUM ('spouse', 'sibling', 'child');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Emergency Contact Relationship Enum
            DO $$ BEGIN
                CREATE TYPE emergency_contact_relationship AS ENUM (
                    'spouse', 'sibling', 'child', 'friend', 'aunt', 'uncle',
                    'mother', 'father', 'pastor', 'other'
                );
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Gender Enum
            DO $$ BEGIN
                CREATE TYPE gender AS ENUM ('male', 'female');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Event Category Enum
            DO $$ BEGIN
                CREATE TYPE event_category AS ENUM (
                    'community', 'holiday', 'educational', 'sports', 'volunteer'
                );
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Registration Status Enum
            DO $$ BEGIN
                CREATE TYPE registration_status AS ENUM (
                    'registered', 'attended', 'cancelled', 'no_show'
                );
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Pantry Type Enum
            DO $$ BEGIN
                CREATE TYPE pantry_type AS ENUM ('food', 'clothing');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Appointment Status Enum
            DO $$ BEGIN
                CREATE TYPE appointment_status AS ENUM (
                    'scheduled', 'completed', 'cancelled', 'no_show'
                );
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Day of Week Enum
            DO $$ BEGIN
                CREATE TYPE day_of_week AS ENUM (
                    'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'
                );
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Volunteer Category Enum
            DO $$ BEGIN
                CREATE TYPE volunteer_category AS ENUM (
                    'street_outreach', 'pantry', 'community_outreach',
                    'mobile_food_distribution', 'kidz', 'adopt_a_block'
                );
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Volunteer Status Enum
            DO $$ BEGIN
                CREATE TYPE volunteer_status AS ENUM (
                    'registered', 'attended', 'no_show', 'cancelled'
                );
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Group Role Enum
            DO $$ BEGIN
                CREATE TYPE group_role AS ENUM ('member', 'leader', 'coordinator');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Recurrence Pattern Enum
            DO $$ BEGIN
                CREATE TYPE recurrence_pattern AS ENUM (
                    'none', 'daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'yearly', 'custom'
                );
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Donation Type Enum
            DO $$ BEGIN
                CREATE TYPE donation_type AS ENUM ('one_time', 'recurring', 'pledge');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Donation Frequency Enum
            DO $$ BEGIN
                CREATE TYPE donation_frequency AS ENUM ('weekly', 'monthly', 'quarterly', 'yearly');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Donation Status Enum
            DO $$ BEGIN
                CREATE TYPE donation_status AS ENUM (
                    'completed', 'pending', 'failed', 'cancelled', 'pledged'
                );
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Payment Method Type Enum
            DO $$ BEGIN
                CREATE TYPE payment_method_type AS ENUM ('card', 'bank', 'cash', 'check');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Partner Type Enum
            DO $$ BEGIN
                CREATE TYPE partner_type AS ENUM (
                    'corporate', 'nonprofit', 'government', 'community', 'faith_based', 'other'
                );
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Waiver Type Enum
            DO $$ BEGIN
                CREATE TYPE waiver_type AS ENUM ('adult', 'minor');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Document Type Enum
            DO $$ BEGIN
                CREATE TYPE document_type AS ENUM ('pdf', 'docx');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Address Type Enum
            DO $$ BEGIN
                CREATE TYPE addresstype AS ENUM ('ministry_location', 'persons_address');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- User Role Type Enum
            DO $$ BEGIN
                CREATE TYPE user_role_type AS ENUM (
                    'volunteer', 'organization_staff', 'organization_owner'
                );
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Permission Action Enum
            DO $$ BEGIN
                CREATE TYPE permission_action AS ENUM (
                    'create', 'read', 'update', 'delete', 'manage'
                );
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Permission Resource Enum
            DO $$ BEGIN
                CREATE TYPE permission_resource AS ENUM (
                    'profiles', 'events', 'signups', 'donations', 'users',
                    'roles', 'permissions', 'reports', 'system'
                );
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Contact Method Enum
            DO $$ BEGIN
                CREATE TYPE contact_method AS ENUM ('phone', 'email', 'text');
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Inquiry Status Enum
            DO $$ BEGIN
                CREATE TYPE inquiry_status AS ENUM (
                    'new', 'in_progress', 'responded', 'closed'
                );
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;

            -- Best Contact Time Enum
            DO $$ BEGIN
                CREATE TYPE best_contact_time AS ENUM (
                    'morning', 'afternoon', 'evening', 'anytime', 'weekdays_only', 'weekends_only'
                );
            EXCEPTION
                WHEN duplicate_object THEN null;
            END $$;
            """,
            reverse_sql="""
            DROP TYPE IF EXISTS type_of_document CASCADE;
            DROP TYPE IF EXISTS user_language CASCADE;
            DROP TYPE IF EXISTS volunteer_availability CASCADE;
            DROP TYPE IF EXISTS household_relationship CASCADE;
            DROP TYPE IF EXISTS emergency_contact_relationship CASCADE;
            DROP TYPE IF EXISTS gender CASCADE;
            DROP TYPE IF EXISTS event_category CASCADE;
            DROP TYPE IF EXISTS registration_status CASCADE;
            DROP TYPE IF EXISTS pantry_type CASCADE;
            DROP TYPE IF EXISTS appointment_status CASCADE;
            DROP TYPE IF EXISTS day_of_week CASCADE;
            DROP TYPE IF EXISTS volunteer_category CASCADE;
            DROP TYPE IF EXISTS volunteer_status CASCADE;
            DROP TYPE IF EXISTS group_role CASCADE;
            DROP TYPE IF EXISTS recurrence_pattern CASCADE;
            DROP TYPE IF EXISTS donation_type CASCADE;
            DROP TYPE IF EXISTS donation_frequency CASCADE;
            DROP TYPE IF EXISTS donation_status CASCADE;
            DROP TYPE IF EXISTS payment_method_type CASCADE;
            DROP TYPE IF EXISTS partner_type CASCADE;
            DROP TYPE IF EXISTS waiver_type CASCADE;
            DROP TYPE IF EXISTS document_type CASCADE;
            DROP TYPE IF EXISTS addresstype CASCADE;
            DROP TYPE IF EXISTS user_role_type CASCADE;
            DROP TYPE IF EXISTS permission_action CASCADE;
            DROP TYPE IF EXISTS permission_resource CASCADE;
            DROP TYPE IF EXISTS contact_method CASCADE;
            DROP TYPE IF EXISTS inquiry_status CASCADE;
            DROP TYPE IF EXISTS best_contact_time CASCADE;
            """
        ),
    ]
