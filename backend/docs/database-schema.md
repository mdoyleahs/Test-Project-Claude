# KC Dream Center Database Schema Documentation

**Source of Truth:** `/backend/schema/schema.sql` and `/backend/schema/models_from_db.py`
**Database:** `kc_dreamcenter` (Docker PostgreSQL 15)
**Host:** `localhost:5433` (mapped from container port 5432)
**Container:** `kcdc-postgres`

## Table of Contents

1. [Overview](#overview)
2. [Enums](#enums)
3. [Core Tables](#core-tables)
4. [Permissions & Roles](#permissions--roles)
5. [Image Library](#image-library)
6. [Events](#events)
7. [Pantry Services](#pantry-services)
8. [Volunteer Management](#volunteer-management)
9. [Donations](#donations)
10. [Partners](#partners)
11. [Waivers](#waivers)
12. [Communications](#communications)
13. [System Tables](#system-tables)

## Overview

**Total Application Tables:** 44
**Total Enums:** 26

This documentation is generated from the source of truth files:
- `/backend/schema/schema.sql` - Complete PostgreSQL schema with all DDL statements
- `/backend/schema/models_from_db.py` - Django model definitions matching the database

## Enums

### address_type
```sql
CREATE TYPE addresstype AS ENUM ('ministry_location', 'persons_address');
```

### appointment_status
```sql
CREATE TYPE appointment_status AS ENUM ('scheduled', 'completed', 'cancelled', 'no_show');
```

### best_contact_time
```sql
CREATE TYPE best_contact_time AS ENUM ('morning', 'afternoon', 'evening', 'anytime', 'weekdays_only', 'weekends_only');
```

### contact_method
```sql
CREATE TYPE contact_method AS ENUM ('phone', 'email', 'text');
```

### day_of_week
```sql
CREATE TYPE day_of_week AS ENUM ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday');
```

### document_type
```sql
CREATE TYPE document_type AS ENUM ('pdf', 'docx');
```

### donation_frequency
```sql
CREATE TYPE donation_frequency AS ENUM ('weekly', 'monthly', 'quarterly', 'yearly');
```

### donation_status
```sql
CREATE TYPE donation_status AS ENUM ('pending', 'completed', 'failed', 'cancelled', 'refunded', 'pledged');
```

### donation_type
```sql
CREATE TYPE donation_type AS ENUM ('one_time', 'recurring', 'pledge');
```

### emergency_contact_relationship
```sql
CREATE TYPE emergency_contact_relationship AS ENUM ('spouse', 'sibling', 'child', 'friend', 'aunt', 'uncle', 'mother', 'father', 'pastor', 'other');
```

### event_category
```sql
CREATE TYPE event_category AS ENUM ('community', 'holiday', 'educational', 'sports', 'volunteer');
```

### gender
```sql
CREATE TYPE gender AS ENUM ('male', 'female');
```

### household_relationship
```sql
CREATE TYPE household_relationship AS ENUM ('spouse', 'child');
```

### image_category
```sql
CREATE TYPE image_category AS ENUM ('volunteer_opportunity', 'event', 'campaign', 'partner', 'general');
```

### inquiry_status
```sql
CREATE TYPE inquiry_status AS ENUM ('new', 'in_progress', 'responded', 'closed');
```

### pantry_type
```sql
CREATE TYPE pantry_type AS ENUM ('food', 'clothing');
```

### partner_type
```sql
CREATE TYPE partner_type AS ENUM ('corporate', 'nonprofit', 'government', 'community', 'faith_based', 'other');
```

### payment_method_type
```sql
CREATE TYPE payment_method_type AS ENUM ('card', 'bank', 'cash', 'check');
```

### permission_action
```sql
CREATE TYPE permission_action AS ENUM ('create', 'read', 'update', 'delete', 'manage');
```

### permission_resource
```sql
CREATE TYPE permission_resource AS ENUM ('profiles', 'events', 'signups', 'donations', 'users', 'roles', 'permissions', 'reports', 'system');
```

### registration_status
```sql
CREATE TYPE registration_status AS ENUM ('registered', 'attended', 'cancelled', 'no_show');
```

### user_language
```sql
CREATE TYPE user_language AS ENUM ('english', 'spanish');
```

### volunteer_availability
```sql
CREATE TYPE volunteer_availability AS ENUM ('daily', 'weekly', 'monthly', 'quarterly', 'never');
```

### volunteer_category
```sql
CREATE TYPE volunteer_category AS ENUM ('street_outreach', 'pantry', 'community_outreach', 'mobile_food_distribution', 'kidz', 'adopt_a_block');
```

### volunteer_status
```sql
CREATE TYPE volunteer_status AS ENUM ('registered', 'attended', 'no_show', 'cancelled');
```

### waiver_type
```sql
CREATE TYPE waiver_type AS ENUM ('adult', 'minor');
```

## Core Tables

### addresses

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| address_type | addresstype | ✓ | NULL | ENUM |
| street | VARCHAR(255) | ✗ | - | - |
| line_2 | VARCHAR(255) | ✓ | NULL | - |
| city | VARCHAR(100) | ✗ | - | - |
| state | VARCHAR(50) | ✗ | - | - |
| zip | VARCHAR(20) | ✗ | - | - |
| country | VARCHAR(100) | ✓ | 'USA' | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Indexes:**
- None (referenced by many tables)

---

### persons

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| first_name | VARCHAR(100) | ✗ | - | - |
| last_name | VARCHAR(100) | ✗ | - | - |
| email | VARCHAR(255) | ✓ | NULL | - |
| phone | VARCHAR(20) | ✓ | NULL | - |
| date_of_birth | DATE | ✓ | NULL | - |
| gender | gender | ✓ | NULL | ENUM |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Indexes:**
- `idx_persons_email` ON (email)
- `idx_persons_name` ON (first_name, last_name)

---

### locations

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| name | VARCHAR(255) | ✗ | - | - |
| address_id | UUID | ✓ | NULL | FK → addresses |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `address_id` → addresses(id)

---

### households

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| name | VARCHAR(255) | ✓ | NULL | - |
| primary_contact_user_id | UUID | ✗ | - | FK → users |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `primary_contact_user_id` → users(id)

**Indexes:**
- `idx_households_primary_contact` ON (primary_contact_user_id)

---

### users

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| email | VARCHAR(255) | ✗ | - | UNIQUE |
| password | VARCHAR(255) | ✓ | NULL | - |
| email_verified | BOOLEAN | ✓ | false | - |
| household_id | UUID | ✓ | NULL | FK → households |
| is_active | BOOLEAN | ✓ | true | - |
| is_staff | BOOLEAN | ✓ | false | - |
| is_superuser | BOOLEAN | ✓ | false | - |
| last_login | TIMESTAMP | ✓ | NULL | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `household_id` → households(id)

**Indexes:**
- `idx_users_email` ON (email)
- `idx_users_active` ON (is_active)
- `idx_users_household_id` ON (household_id)

---

### profiles

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| user_id | UUID | ✗ | - | FK → users (UNIQUE) |
| person_id | UUID | ✗ | - | FK → persons |
| address_id | UUID | ✓ | NULL | FK → addresses |
| preferred_language | user_language | ✓ | 'english' | ENUM |
| volunteer_availability | volunteer_availability | ✓ | NULL | ENUM |
| has_volunteered_before | BOOLEAN | ✓ | false | - |
| profile_complete | BOOLEAN | ✓ | false | - |
| days_available | JSONB | ✓ | '[]' | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `user_id` → users(id)
- `person_id` → persons(id)
- `address_id` → addresses(id)

**Indexes:**
- `idx_profiles_user_id` ON (user_id)

---

### communication_preferences

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| user_id | UUID | ✗ | - | FK → users (UNIQUE) |
| email_enabled | BOOLEAN | ✓ | true | - |
| sms_enabled | BOOLEAN | ✓ | false | - |
| phone_enabled | BOOLEAN | ✓ | false | - |
| newsletter_enabled | BOOLEAN | ✓ | false | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `user_id` → users(id)

**Indexes:**
- `idx_comm_prefs_user_id` ON (user_id)

---

### household_members

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| user_id | UUID | ✗ | - | FK → users |
| person_id | UUID | ✗ | - | FK → persons |
| relationship | household_relationship | ✗ | - | ENUM |
| household_id | UUID | ✗ | - | FK → households |
| is_minor | BOOLEAN | ✓ | false | - |
| waiver_completed | BOOLEAN | ✓ | false | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `user_id` → users(id)
- `person_id` → persons(id)
- `household_id` → households(id)

**Indexes:**
- `idx_household_members_household_id` ON (household_id)
- `idx_household_members_user_id` ON (user_id)
- `idx_household_members_minor` ON (is_minor)

---

### emergency_contacts

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| person_id | UUID | ✗ | - | FK → persons |
| relationship | emergency_contact_relationship | ✗ | - | ENUM |
| other_relationship_description | VARCHAR(255) | ✓ | NULL | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `person_id` → persons(id)

---

### user_emergency_contacts

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| user_id | UUID | ✗ | - | FK → users |
| emergency_contact_id | UUID | ✗ | - | FK → emergency_contacts |
| priority | INTEGER | ✓ | 1 | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Unique Constraints:**
- (user_id, emergency_contact_id)

**Foreign Keys:**
- `user_id` → users(id)
- `emergency_contact_id` → emergency_contacts(id)

**Indexes:**
- `idx_user_emergency_contacts_user` ON (user_id)
- `idx_user_emergency_contacts_contact` ON (emergency_contact_id)
- `idx_user_emergency_contacts_priority` ON (user_id, priority)

---

### contact_inquiries

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| person_id | UUID | ✗ | - | FK → persons |
| address_id | UUID | ✗ | - | FK → addresses |
| preferred_contact_method | contact_method | ✗ | - | ENUM |
| best_time_to_contact | best_contact_time | ✗ | - | ENUM |
| message | TEXT | ✗ | - | - |
| status | inquiry_status | ✓ | 'new' | ENUM |
| captcha_verified | BOOLEAN | ✓ | false | - |
| consent_given | BOOLEAN | ✗ | false | - |
| notes | TEXT | ✓ | NULL | - |
| contacted_by | UUID | ✓ | NULL | FK → users |
| contacted_at | TIMESTAMP | ✓ | NULL | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `person_id` → persons(id)
- `address_id` → addresses(id)
- `contacted_by` → users(id)

**Indexes:**
- `idx_contact_inquiries_person_id` ON (person_id)
- `idx_contact_inquiries_address_id` ON (address_id)
- `idx_contact_inquiries_status` ON (status)
- `idx_contact_inquiries_created_at` ON (created_at)
- `idx_contact_inquiries_contact_method` ON (preferred_contact_method)
- `idx_contact_inquiries_contacted_by` ON (contacted_by)

---

## Permissions & Roles

### roles

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| name | VARCHAR(50) | ✗ | - | UNIQUE |
| description | TEXT | ✓ | NULL | - |
| is_active | BOOLEAN | ✓ | true | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Indexes:**
- `idx_roles_name` ON (name)

---

### permissions

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| name | VARCHAR(100) | ✗ | - | UNIQUE |
| description | TEXT | ✓ | NULL | - |
| resource | permission_resource | ✗ | - | ENUM |
| action | permission_action | ✗ | - | ENUM |
| is_active | BOOLEAN | ✓ | true | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Indexes:**
- `idx_permissions_name` ON (name)

---

### role_permissions

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| role_id | UUID | ✗ | - | FK → roles |
| permission_id | UUID | ✗ | - | FK → permissions |
| granted_by | UUID | ✓ | NULL | FK → users |
| granted_at | TIMESTAMP | ✓ | now() | - |
| created_at | TIMESTAMP | ✓ | now() | - |

**Unique Constraints:**
- (role_id, permission_id)

**Foreign Keys:**
- `role_id` → roles(id)
- `permission_id` → permissions(id)
- `granted_by` → users(id)

---

### user_roles

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| user_id | UUID | ✗ | - | FK → users |
| role_id | UUID | ✗ | - | FK → roles |
| assigned_by | UUID | ✓ | NULL | FK → users |
| assigned_at | TIMESTAMP | ✓ | now() | - |
| is_active | BOOLEAN | ✓ | true | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Unique Constraints:**
- (user_id, role_id, is_active)

**Foreign Keys:**
- `user_id` → users(id)
- `role_id` → roles(id)
- `assigned_by` → users(id)

**Indexes:**
- `idx_user_roles_user_id` ON (user_id)

---

## Image Library

### image_library

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| title | VARCHAR(255) | ✗ | - | - |
| file_name | VARCHAR(255) | ✗ | - | - |
| file_size | INTEGER | ✓ | NULL | - |
| mime_type | VARCHAR(100) | ✗ | - | - |
| blob_url | VARCHAR(500) | ✗ | - | - |
| container_name | VARCHAR(100) | ✗ | - | - |
| alt_text | VARCHAR(255) | ✓ | NULL | - |
| category | image_category | ✓ | NULL | ENUM |
| is_active | BOOLEAN | ✓ | true | - |
| uploaded_by | UUID | ✓ | NULL | FK → users |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `uploaded_by` → users(id)

**Indexes:**
- `idx_image_library_category` ON (category)
- `idx_image_library_active` ON (is_active)
- `idx_image_library_uploaded_by` ON (uploaded_by)
- `idx_image_library_created_at` ON (created_at)

---

## Events

### events

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| title | VARCHAR(255) | ✗ | - | - |
| description | TEXT | ✓ | NULL | - |
| featured_image_id | UUID | ✓ | NULL | FK → image_library |
| category | event_category | ✗ | - | ENUM |
| event_date | DATE | ✗ | - | - |
| start_time | TIME | ✗ | - | - |
| end_time | TIME | ✗ | - | - |
| location_id | UUID | ✓ | NULL | FK → locations |
| max_attendees | INTEGER | ✗ | - | - |
| contact_person | UUID | ✓ | NULL | FK → users |
| is_active | BOOLEAN | ✓ | true | - |
| created_by | UUID | ✓ | NULL | FK → users |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `featured_image_id` → image_library(id)
- `location_id` → locations(id)
- `contact_person` → users(id)
- `created_by` → users(id)

**Indexes:**
- `idx_events_date` ON (event_date)
- `idx_events_category` ON (category)
- `idx_events_active` ON (is_active)
- `idx_events_featured_image_id` ON (featured_image_id)

---

### event_registrations

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| event_id | UUID | ✗ | - | FK → events |
| household_id | UUID | ✓ | NULL | FK → households |
| registered_by_user_id | UUID | ✗ | - | FK → users |
| registered_for_user_id | UUID | ✓ | NULL | FK → users |
| registered_for_household_member_id | UUID | ✓ | NULL | FK → household_members |
| registered_date | TIMESTAMP | ✓ | now() | - |
| status | registration_status | ✓ | 'registered' | ENUM |
| check_in_time | TIMESTAMP | ✓ | NULL | - |
| check_out_time | TIMESTAMP | ✓ | NULL | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Unique Constraints:**
- (event_id, registered_for_user_id)
- (event_id, registered_for_household_member_id)

**Foreign Keys:**
- `event_id` → events(id)
- `household_id` → households(id)
- `registered_by_user_id` → users(id)
- `registered_for_user_id` → users(id)
- `registered_for_household_member_id` → household_members(id)

**Indexes:**
- `idx_event_registrations_event_id` ON (event_id)
- `idx_event_registrations_household_id` ON (household_id)
- `idx_event_registrations_registered_by` ON (registered_by_user_id)
- `idx_event_registrations_registered_for_user` ON (registered_for_user_id)
- `idx_event_registrations_registered_for_member` ON (registered_for_household_member_id)
- `idx_event_registrations_status` ON (status)

---

### event_requirements

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| event_id | UUID | ✗ | - | FK → events |
| requirement_id | UUID | ✗ | - | FK → requirements |
| created_by | UUID | ✓ | NULL | FK → users |
| updated_by | UUID | ✓ | NULL | FK → users |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Unique Constraints:**
- (event_id, requirement_id)

**Foreign Keys:**
- `event_id` → events(id)
- `requirement_id` → requirements(id)
- `created_by` → users(id)
- `updated_by` → users(id)

**Indexes:**
- `idx_event_req_event_id` ON (event_id)
- `idx_event_req_requirement_id` ON (requirement_id)

---

## Pantry Services

### pantry_services

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| type | pantry_type | ✗ | - | ENUM |
| location_id | UUID | ✓ | NULL | FK → locations |
| max_appointments_per_slot | INTEGER | ✗ | - | - |
| visit_limit_days | INTEGER | ✗ | - | - |
| appointment_duration_minutes | INTEGER | ✗ | - | - |
| is_active | BOOLEAN | ✓ | true | - |
| contact_person | UUID | ✓ | NULL | FK → users |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `location_id` → locations(id)
- `contact_person` → users(id)

**Indexes:**
- `idx_pantry_services_type` ON (type)
- `idx_pantry_services_active` ON (is_active)

---

### pantry_schedules

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| service_id | UUID | ✗ | - | FK → pantry_services |
| day_of_week | day_of_week | ✗ | - | ENUM |
| start_time | TIME | ✗ | - | - |
| end_time | TIME | ✗ | - | - |
| is_active | BOOLEAN | ✓ | true | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Unique Constraints:**
- (service_id, day_of_week)

**Foreign Keys:**
- `service_id` → pantry_services(id)

**Indexes:**
- `idx_pantry_schedules_service_id` ON (service_id)
- `idx_pantry_schedules_day` ON (day_of_week)

---

### pantry_appointments

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| service_id | UUID | ✓ | NULL | FK → pantry_services |
| schedule_id | UUID | ✓ | NULL | FK → pantry_schedules |
| user_id | UUID | ✗ | - | FK → users |
| appointment_date | DATE | ✗ | - | - |
| appointment_time | TIME | ✗ | - | - |
| status | appointment_status | ✓ | 'scheduled' | ENUM |
| household_size | INTEGER | ✗ | - | - |
| check_in_time | TIMESTAMP | ✓ | NULL | - |
| check_out_time | TIMESTAMP | ✓ | NULL | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Unique Constraints:**
- (service_id, appointment_date, appointment_time, user_id)

**Foreign Keys:**
- `service_id` → pantry_services(id)
- `schedule_id` → pantry_schedules(id)
- `user_id` → users(id)

**Indexes:**
- `idx_pantry_appointments_date` ON (appointment_date)
- `idx_pantry_appointments_user_id` ON (user_id)
- `idx_pantry_appointments_status` ON (status)
- `idx_pantry_appointments_service_id` ON (service_id)

---

### pantry_service_requirements

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| service_id | UUID | ✗ | - | FK → pantry_services |
| requirement_id | UUID | ✗ | - | FK → requirements |
| created_by | UUID | ✓ | NULL | FK → users |
| updated_by | UUID | ✓ | NULL | FK → users |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Unique Constraints:**
- (service_id, requirement_id)

**Foreign Keys:**
- `service_id` → pantry_services(id)
- `requirement_id` → requirements(id)
- `created_by` → users(id)
- `updated_by` → users(id)

**Indexes:**
- `idx_pantry_req_service_id` ON (service_id)
- `idx_pantry_req_requirement_id` ON (requirement_id)

---

## Volunteer Management

### volunteer_opportunities

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| title | VARCHAR(255) | ✗ | - | - |
| description | TEXT | ✓ | NULL | - |
| featured_image_id | UUID | ✓ | NULL | FK → image_library |
| category | volunteer_category | ✗ | - | ENUM |
| location_id | UUID | ✓ | NULL | FK → locations |
| minimum_age | INTEGER | ✓ | 0 | - |
| is_transportation_required | BOOLEAN | ✓ | false | - |
| contact_person | UUID | ✓ | NULL | FK → users |
| is_active | BOOLEAN | ✓ | true | - |
| created_by | UUID | ✓ | NULL | FK → users |
| updated_by | UUID | ✓ | NULL | FK → users |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `featured_image_id` → image_library(id)
- `location_id` → locations(id)
- `contact_person` → users(id)
- `created_by` → users(id)
- `updated_by` → users(id)

**Indexes:**
- `idx_volunteer_opportunities_category` ON (category)
- `idx_volunteer_opportunities_active` ON (is_active)
- `idx_volunteer_opportunities_featured_image` ON (featured_image_id)

---

### requirements

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| requirement | VARCHAR(255) | ✗ | - | UNIQUE |
| created_by | UUID | ✓ | NULL | FK → users |
| updated_by | UUID | ✓ | NULL | FK → users |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `created_by` → users(id)
- `updated_by` → users(id)

---

### recurrence_rules

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| entity_type | VARCHAR(50) | ✗ | - | - |
| entity_id | UUID | ✗ | - | - |
| rrule | TEXT | ✗ | - | - |
| dtstart | TIMESTAMP | ✗ | - | - |
| dtend | TIMESTAMP | ✓ | NULL | - |
| timezone | VARCHAR(50) | ✓ | 'America/Chicago' | - |
| exceptions | TIMESTAMP[] | ✓ | NULL | - |
| created_by | UUID | ✓ | NULL | FK → users |
| updated_by | UUID | ✓ | NULL | FK → users |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `created_by` → users(id)
- `updated_by` → users(id)

**Indexes:**
- `idx_recurrence_rules_entity` ON (entity_type, entity_id)
- `idx_recurrence_rules_dtstart` ON (dtstart)

---

### volunteer_opportunity_occurrences

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| opportunity_id | UUID | ✗ | - | FK → volunteer_opportunities |
| recurrence_rule_id | UUID | ✓ | NULL | FK → recurrence_rules |
| occurrence_datetime | TIMESTAMP | ✗ | - | - |
| end_datetime | TIMESTAMP | ✗ | - | - |
| timezone | VARCHAR(50) | ✓ | 'America/Chicago' | - |
| max_volunteers | INTEGER | ✗ | - | - |
| is_cancelled | BOOLEAN | ✓ | false | - |
| cancellation_reason | TEXT | ✓ | NULL | - |
| is_individually_modified | BOOLEAN | ✓ | false | - |
| override_title | VARCHAR(255) | ✓ | NULL | - |
| override_description | TEXT | ✓ | NULL | - |
| override_location_id | UUID | ✓ | NULL | FK → locations |
| override_minimum_age | INTEGER | ✓ | NULL | - |
| override_transportation_required | BOOLEAN | ✓ | NULL | - |
| override_featured_image_id | UUID | ✓ | NULL | FK → image_library |
| created_by | UUID | ✓ | NULL | FK → users |
| updated_by | UUID | ✓ | NULL | FK → users |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Unique Constraints:**
- (opportunity_id, occurrence_datetime)

**Foreign Keys:**
- `opportunity_id` → volunteer_opportunities(id)
- `recurrence_rule_id` → recurrence_rules(id)
- `override_location_id` → locations(id)
- `override_featured_image_id` → image_library(id)
- `created_by` → users(id)
- `updated_by` → users(id)

**Indexes:**
- `idx_volunteer_occurrences_opportunity_id` ON (opportunity_id)
- `idx_volunteer_occurrences_datetime` ON (occurrence_datetime)
- `idx_volunteer_occurrences_recurrence` ON (recurrence_rule_id)
- `idx_volunteer_occurrences_override_image` ON (override_featured_image_id)

---

### volunteer_registrations

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| occurrence_id | UUID | ✗ | - | FK → volunteer_opportunity_occurrences |
| household_id | UUID | ✓ | NULL | FK → households |
| registered_by_user_id | UUID | ✗ | - | FK → users |
| registered_for_user_id | UUID | ✓ | NULL | FK → users |
| registered_for_household_member_id | UUID | ✓ | NULL | FK → household_members |
| registered_date | TIMESTAMP | ✓ | now() | - |
| status | volunteer_status | ✓ | 'registered' | ENUM |
| hours_served | DECIMAL(5,2) | ✓ | NULL | - |
| check_in_time | TIMESTAMP | ✓ | NULL | - |
| check_out_time | TIMESTAMP | ✓ | NULL | - |
| created_by | UUID | ✓ | NULL | FK → users |
| updated_by | UUID | ✓ | NULL | FK → users |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Unique Constraints:**
- (occurrence_id, registered_for_user_id)
- (occurrence_id, registered_for_household_member_id)

**Foreign Keys:**
- `occurrence_id` → volunteer_opportunity_occurrences(id)
- `household_id` → households(id)
- `registered_by_user_id` → users(id)
- `registered_for_user_id` → users(id)
- `registered_for_household_member_id` → household_members(id)
- `created_by` → users(id)
- `updated_by` → users(id)

**Indexes:**
- `idx_volunteer_registrations_occurrence_id` ON (occurrence_id)
- `idx_volunteer_registrations_household_id` ON (household_id)
- `idx_volunteer_registrations_registered_by` ON (registered_by_user_id)
- `idx_volunteer_registrations_registered_for_user` ON (registered_for_user_id)
- `idx_volunteer_registrations_registered_for_member` ON (registered_for_household_member_id)
- `idx_volunteer_registrations_status` ON (status)

---

### volunteer_opportunity_requirements

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| opportunity_id | UUID | ✗ | - | FK → volunteer_opportunities |
| requirement_id | UUID | ✗ | - | FK → requirements |
| created_by | UUID | ✓ | NULL | FK → users |
| updated_by | UUID | ✓ | NULL | FK → users |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Unique Constraints:**
- (opportunity_id, requirement_id)

**Foreign Keys:**
- `opportunity_id` → volunteer_opportunities(id)
- `requirement_id` → requirements(id)
- `created_by` → users(id)
- `updated_by` → users(id)

**Indexes:**
- `idx_vol_opp_req_opportunity_id` ON (opportunity_id)
- `idx_vol_opp_req_requirement_id` ON (requirement_id)

---

## Donations

### campaigns

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| title | VARCHAR(255) | ✗ | - | - |
| description | TEXT | ✓ | NULL | - |
| goal | DECIMAL(12,2) | ✗ | - | - |
| featured_image_id | UUID | ✓ | NULL | FK → image_library |
| start_date | DATE | ✗ | - | - |
| end_date | DATE | ✗ | - | - |
| is_active | BOOLEAN | ✓ | true | - |
| category | VARCHAR(100) | ✓ | NULL | - |
| created_by | UUID | ✓ | NULL | FK → users |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `featured_image_id` → image_library(id)
- `created_by` → users(id)

**Indexes:**
- `idx_campaigns_active` ON (is_active)
- `idx_campaigns_start_date` ON (start_date)
- `idx_campaigns_end_date` ON (end_date)
- `idx_campaigns_featured_image_id` ON (featured_image_id)

---

### payment_methods

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| user_id | UUID | ✗ | - | FK → users |
| stripe_payment_method_id | VARCHAR(255) | ✗ | - | UNIQUE |
| type | payment_method_type | ✗ | - | ENUM |
| last_four | VARCHAR(4) | ✓ | NULL | - |
| brand | VARCHAR(50) | ✓ | NULL | - |
| bank_name | VARCHAR(255) | ✓ | NULL | - |
| expiry_month | INTEGER | ✓ | NULL | - |
| expiry_year | INTEGER | ✓ | NULL | - |
| is_default | BOOLEAN | ✓ | false | - |
| is_active | BOOLEAN | ✓ | true | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `user_id` → users(id)

**Indexes:**
- `idx_payment_methods_user_id` ON (user_id)
- `idx_payment_methods_stripe_id` ON (stripe_payment_method_id)
- `idx_payment_methods_user_default` ON (user_id, is_default)

---

### recurring_donations

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| user_id | UUID | ✗ | - | FK → users |
| payment_method_id | UUID | ✗ | - | FK → payment_methods |
| campaign_id | UUID | ✓ | NULL | FK → campaigns |
| amount | DECIMAL(12,2) | ✗ | - | - |
| currency | VARCHAR(3) | ✓ | 'USD' | - |
| frequency | donation_frequency | ✗ | - | ENUM |
| stripe_subscription_id | VARCHAR(255) | ✗ | - | UNIQUE |
| stripe_customer_id | VARCHAR(255) | ✗ | - | - |
| next_payment_date | DATE | ✓ | NULL | - |
| started_at | TIMESTAMP | ✗ | now() | - |
| cancelled_at | TIMESTAMP | ✓ | NULL | - |
| is_active | BOOLEAN | ✓ | true | - |
| cancellation_reason | TEXT | ✓ | NULL | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `user_id` → users(id)
- `payment_method_id` → payment_methods(id)
- `campaign_id` → campaigns(id)

**Indexes:**
- `idx_recurring_donations_stripe_subscription` ON (stripe_subscription_id)
- `idx_recurring_donations_stripe_customer` ON (stripe_customer_id)
- `idx_recurring_donations_user_id` ON (user_id)
- `idx_recurring_donations_payment_method_id` ON (payment_method_id)
- `idx_recurring_donations_active` ON (is_active)
- `idx_recurring_donations_next_payment` ON (next_payment_date)

---

### donations

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| user_id | UUID | ✓ | NULL | FK → users |
| campaign_id | UUID | ✓ | NULL | FK → campaigns |
| recurring_donation_id | UUID | ✓ | NULL | FK → recurring_donations |
| amount | DECIMAL(12,2) | ✗ | - | - |
| currency | VARCHAR(3) | ✓ | 'USD' | - |
| type | donation_type | ✗ | - | ENUM |
| status | donation_status | ✓ | 'pending' | ENUM |
| payment_method_id | UUID | ✓ | NULL | FK → payment_methods |
| stripe_payment_intent_id | VARCHAR(255) | ✓ | NULL | - |
| stripe_charge_id | VARCHAR(255) | ✓ | NULL | - |
| stripe_invoice_id | VARCHAR(255) | ✓ | NULL | - |
| pledge_date | DATE | ✓ | NULL | - |
| pledge_fulfilled_date | DATE | ✓ | NULL | - |
| notes | TEXT | ✓ | NULL | - |
| anonymous | BOOLEAN | ✓ | false | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `user_id` → users(id)
- `campaign_id` → campaigns(id)
- `recurring_donation_id` → recurring_donations(id)
- `payment_method_id` → payment_methods(id)

**Indexes:**
- `idx_donations_user_id` ON (user_id)
- `idx_donations_campaign_id` ON (campaign_id)
- `idx_donations_recurring_donation_id` ON (recurring_donation_id)
- `idx_donations_payment_method_id` ON (payment_method_id)
- `idx_donations_status` ON (status)
- `idx_donations_type` ON (type)
- `idx_donations_created_at` ON (created_at)
- `idx_donations_stripe_payment_intent` ON (stripe_payment_intent_id)
- `idx_donations_stripe_charge` ON (stripe_charge_id)

---

### donation_receipts

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| donation_id | UUID | ✗ | - | FK → donations (UNIQUE) |
| receipt_number | VARCHAR(100) | ✗ | - | UNIQUE |
| receipt_document_id | UUID | ✗ | - | FK → documents |
| tax_year | INTEGER | ✗ | - | - |
| created_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `donation_id` → donations(id)
- `receipt_document_id` → documents(id)

**Indexes:**
- `idx_donation_receipts_tax_year` ON (tax_year)

---

### stripe_customers

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| user_id | UUID | ✗ | - | FK → users (UNIQUE) |
| stripe_customer_id | VARCHAR(255) | ✗ | - | UNIQUE |
| stripe_account_id | VARCHAR(255) | ✓ | NULL | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `user_id` → users(id)

**Indexes:**
- `idx_stripe_customers_stripe_id` ON (stripe_customer_id)

---

## Partners

### partners

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| name | VARCHAR(255) | ✗ | - | - |
| description | TEXT | ✓ | NULL | - |
| partner_logo_id | UUID | ✓ | NULL | FK → image_library |
| website | VARCHAR(500) | ✓ | NULL | - |
| partner_type | partner_type | ✓ | NULL | ENUM |
| is_active | BOOLEAN | ✓ | true | - |
| display_on_website | BOOLEAN | ✓ | false | - |
| display_order | INTEGER | ✓ | NULL | - |
| contact_name | UUID | ✓ | NULL | FK → persons |
| partnership_start_date | DATE | ✓ | NULL | - |
| partnership_end_date | DATE | ✓ | NULL | - |
| notes | TEXT | ✓ | NULL | - |
| created_by | UUID | ✓ | NULL | FK → users |
| updated_by | UUID | ✓ | NULL | FK → users |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `partner_logo_id` → image_library(id)
- `contact_name` → persons(id)
- `created_by` → users(id)
- `updated_by` → users(id)

**Indexes:**
- `idx_partners_active_display` ON (is_active, display_on_website)
- `idx_partners_logo_id` ON (partner_logo_id)

---

## Waivers

### waiver_settings

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| waiver_expiration_days | INTEGER | ✗ | 365 | - |
| send_expiration_reminder | BOOLEAN | ✓ | true | - |
| reminder_days_before_expiration | INTEGER | ✓ | 30 | - |
| updated_by | UUID | ✓ | NULL | FK → users |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `updated_by` → users(id)

---

### waiver_templates

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| waiver_type | waiver_type | ✗ | - | ENUM |
| title | VARCHAR(255) | ✗ | - | - |
| content | TEXT | ✗ | - | - |
| version | INTEGER | ✗ | 1 | - |
| is_active | BOOLEAN | ✓ | false | - |
| effective_date | DATE | ✗ | - | - |
| created_by | UUID | ✓ | NULL | FK → users |
| updated_by | UUID | ✓ | NULL | FK → users |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Unique Constraints:**
- (waiver_type, version)

**Foreign Keys:**
- `created_by` → users(id)
- `updated_by` → users(id)

**Indexes:**
- `idx_waiver_templates_type` ON (waiver_type)
- `idx_waiver_templates_active` ON (is_active)
- `idx_waiver_templates_type_active` ON (waiver_type, is_active)

---

### waiver_submissions

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| template_id | UUID | ✗ | - | FK → waiver_templates |
| user_id | UUID | ✗ | - | FK → users |
| household_member_id | UUID | ✓ | NULL | FK → household_members |
| signed_pdf_url | VARCHAR(500) | ✗ | - | - |
| signature_image_url | VARCHAR(500) | ✓ | NULL | - |
| signature_data | TEXT | ✓ | NULL | - |
| signed_at | TIMESTAMP | ✗ | now() | - |
| expires_at | TIMESTAMP | ✗ | - | - |
| is_expired | BOOLEAN | ✓ | false | - |
| ip_address | INET | ✓ | NULL | - |
| user_agent | TEXT | ✓ | NULL | - |
| created_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `template_id` → waiver_templates(id)
- `user_id` → users(id)
- `household_member_id` → household_members(id)

**Indexes:**
- `idx_waiver_submissions_user_id` ON (user_id)
- `idx_waiver_submissions_template_id` ON (template_id)
- `idx_waiver_submissions_household_member` ON (household_member_id)
- `idx_waiver_submissions_expires_at` ON (expires_at)
- `idx_waiver_submissions_is_expired` ON (is_expired)
- `idx_waiver_submissions_user_member_expired` ON (user_id, household_member_id, is_expired)

---

## Communications

### communication_settings

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| email_provider | VARCHAR(50) | ✓ | NULL | - |
| email_from_address | VARCHAR(255) | ✓ | NULL | - |
| email_from_name | VARCHAR(255) | ✓ | NULL | - |
| email_reply_to | VARCHAR(255) | ✓ | NULL | - |
| smtp_host | VARCHAR(255) | ✓ | NULL | - |
| smtp_port | INTEGER | ✓ | NULL | - |
| smtp_username | VARCHAR(255) | ✓ | NULL | - |
| smtp_password_encrypted | TEXT | ✓ | NULL | - |
| sms_provider | VARCHAR(50) | ✓ | NULL | - |
| sms_from_number | VARCHAR(20) | ✓ | NULL | - |
| sms_api_key_encrypted | TEXT | ✓ | NULL | - |
| push_notifications_enabled | BOOLEAN | ✓ | false | - |
| email_notifications_enabled | BOOLEAN | ✓ | true | - |
| sms_notifications_enabled | BOOLEAN | ✓ | false | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

---

## System Tables

### documents

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| entity_type | VARCHAR(50) | ✗ | - | - |
| entity_id | UUID | ✗ | - | - |
| document_type | VARCHAR(50) | ✗ | - | - |
| file_name | VARCHAR(255) | ✗ | - | - |
| file_size | INTEGER | ✓ | NULL | - |
| mime_type | VARCHAR(100) | ✓ | NULL | - |
| blob_url | VARCHAR(500) | ✗ | - | - |
| container_name | VARCHAR(100) | ✗ | - | - |
| uploaded_by | UUID | ✓ | NULL | FK → users |
| created_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `uploaded_by` → users(id)

**Indexes:**
- `idx_documents_entity` ON (entity_type, entity_id)

---

### audit_logs

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| table_name | VARCHAR(100) | ✗ | - | - |
| record_id | UUID | ✗ | - | - |
| action | VARCHAR(20) | ✗ | - | - |
| user_id | UUID | ✓ | NULL | FK → users |
| old_values | JSONB | ✓ | NULL | - |
| new_values | JSONB | ✓ | NULL | - |
| ip_address | INET | ✓ | NULL | - |
| user_agent | TEXT | ✓ | NULL | - |
| created_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `user_id` → users(id)

**Indexes:**
- `idx_audit_logs_table_record` ON (table_name, record_id)
- `idx_audit_logs_user_id` ON (user_id)
- `idx_audit_logs_created_at` ON (created_at)

---

### integrations

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| type | VARCHAR(50) | ✗ | - | - |
| name | VARCHAR(255) | ✗ | - | - |
| enabled | BOOLEAN | ✓ | false | - |
| status | VARCHAR(50) | ✓ | 'disconnected' | - |
| config | JSONB | ✓ | NULL | - |
| last_sync | TIMESTAMP | ✓ | NULL | - |
| sync_frequency | VARCHAR(50) | ✓ | NULL | - |
| error_message | TEXT | ✓ | NULL | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Indexes:**
- `idx_integrations_type` ON (type)
- `idx_integrations_enabled` ON (enabled)

---

### organization_settings

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|-------------|
| id | UUID | ✗ | uuid_generate_v4() | PRIMARY KEY |
| name | VARCHAR(255) | ✗ | - | - |
| logo_id | UUID | ✓ | NULL | FK → image_library |
| primary_color | VARCHAR(7) | ✓ | NULL | - |
| secondary_color | VARCHAR(7) | ✓ | NULL | - |
| accent_color | VARCHAR(7) | ✓ | NULL | - |
| font_family | VARCHAR(100) | ✓ | NULL | - |
| heading_font_family | VARCHAR(100) | ✓ | NULL | - |
| timezone | VARCHAR(50) | ✓ | 'America/Chicago' | - |
| date_format | VARCHAR(50) | ✓ | 'MM/DD/YYYY' | - |
| time_format | VARCHAR(50) | ✓ | '12h' | - |
| currency | VARCHAR(3) | ✓ | 'USD' | - |
| language | VARCHAR(20) | ✓ | 'en' | - |
| address_id | UUID | ✓ | NULL | FK → addresses |
| phone | VARCHAR(20) | ✓ | NULL | - |
| email | VARCHAR(255) | ✓ | NULL | - |
| website | VARCHAR(500) | ✓ | NULL | - |
| facebook_url | VARCHAR(500) | ✓ | NULL | - |
| twitter_url | VARCHAR(500) | ✓ | NULL | - |
| instagram_url | VARCHAR(500) | ✓ | NULL | - |
| youtube_url | VARCHAR(500) | ✓ | NULL | - |
| linkedin_url | VARCHAR(500) | ✓ | NULL | - |
| created_at | TIMESTAMP | ✓ | now() | - |
| updated_at | TIMESTAMP | ✓ | now() | - |

**Foreign Keys:**
- `logo_id` → image_library(id)
- `address_id` → addresses(id)

---

## Notes

- **Source of Truth**: `/backend/schema/schema.sql` and `/backend/schema/models_from_db.py`
- **Container**: `kcdc-postgres` running PostgreSQL 15
- **Access**: `localhost:5433` (mapped from container port 5432)
- **Database**: `kc_dreamcenter`
- **User**: `dbadmin`

To regenerate this documentation, run:
```bash
python backend/docs/generate_schema_doc.py > backend/docs/database-schema.md
```
