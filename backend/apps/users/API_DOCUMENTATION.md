# User Management API Documentation

**Version:** 1.0
**Last Updated:** 2025-10-13 (Emergency contact system verified - uses UserEmergencyContact junction table)
**Base URL:** `/api/users/`

## Overview

The User Management API provides comprehensive endpoints for managing users, profiles, roles, emergency contacts, and communication preferences. All update endpoints support **full field-level granularity** with `partial=True`, allowing updates to any single field or combination of fields via PATCH requests.

## Table of Contents

1. [Authentication](#authentication)
2. [Users API](#users-api)
3. [Profiles API](#profiles-api)
4. [Person Data API](#person-data-api)
5. [Address API](#address-api)
6. [User Roles API](#user-roles-api)
7. [Emergency Contacts API](#emergency-contacts-api)
8. [Communication Preferences API](#communication-preferences-api)
9. [Roles API (Lookup)](#roles-api-lookup)
10. [Data Models](#data-models)
11. [Enum Types](#enum-types)
12. [Error Responses](#error-responses)

---

## Authentication

All endpoints require JWT authentication via Bearer token:

```http
Authorization: Bearer <your_jwt_token>
```

### Permission Levels

- **Owner or Staff**: Can view and update their own user data
- **Staff Only**: Can manage all users, assign roles
- **Authenticated**: Can view their own data

---

## Users API

### 1. List Users

**Endpoint:** `GET /api/users/users/`
**Permission:** Authenticated (staff can see all, users see only themselves)

**Response:**
```json
[
  {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "John Doe",
    "is_active": true,
    "is_staff": false,
    "is_superuser": false,
    "email_verified": true,
    "created_at": "2024-01-15T10:00:00Z"
  }
]
```

---

### 2. Get User Detail

**Endpoint:** `GET /api/users/users/{user_id}/`
**Permission:** Owner or Staff

**Response:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "full_name": "John Doe",
  "email_verified": true,
  "household_id": "uuid",
  "is_active": true,
  "is_staff": false,
  "is_superuser": false,
  "last_login": "2024-01-15T10:00:00Z",
  "created_at": "2024-01-15T10:00:00Z",
  "updated_at": "2024-01-15T10:00:00Z",
  "profile": {
    "id": "uuid",
    "user_id": "uuid",
    "person_id": "uuid",
    "address_id": "uuid",
    "person": {
      "id": "uuid",
      "first_name": "John",
      "last_name": "Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "date_of_birth": "1990-01-01",
      "gender": "male",
      "created_at": "2024-01-15T10:00:00Z",
      "updated_at": "2024-01-15T10:00:00Z"
    },
    "address": {
      "id": "uuid",
      "address_type": "persons_address",
      "street": "123 Main St",
      "line_2": "Apt 4B",
      "city": "Kansas City",
      "state": "MO",
      "zip": "64111",
      "country": "USA",
      "created_at": "2024-01-15T10:00:00Z",
      "updated_at": "2024-01-15T10:00:00Z"
    },
    "preferred_language": "english",
    "volunteer_availability": "weekly",
    "has_volunteered_before": true,
    "profile_complete": true,
    "days_available": ["monday", "wednesday", "friday"],
    "created_at": "2024-01-15T10:00:00Z",
    "updated_at": "2024-01-15T10:00:00Z"
  }
}
```

---

### 3. Get Current User

**Endpoint:** `GET /api/users/users/me/`
**Permission:** Authenticated

**Response:** Same as Get User Detail for the current user.

---

### 4. Create User

**Endpoint:** `POST /api/users/users/`
**Permission:** Authenticated

**Request Body:**
```json
{
  "email": "newuser@example.com",
  "password": "secure_password_123",
  "first_name": "John",      // optional - creates Person record
  "last_name": "Doe",        // optional - creates Person record
  "household_id": "uuid",    // optional
  "is_active": true,         // optional, default: true
  "is_staff": false          // optional, default: false
}
```

**Note:** If `first_name` or `last_name` is provided, a Person record and Profile record are automatically created for the user.

**Response:** Created user object (201 Created)

---

### 5. Update User (Partial)

**Endpoint:** `PATCH /api/users/users/{user_id}/update/`
**Permission:** Owner or Staff
**Supports:** Single-field updates with `partial=True`

#### Modifiable Fields:
- `email` (string, must be unique)
- `email_verified` (boolean)
- `household_id` (uuid, nullable)
- `is_active` (boolean)
- `is_staff` (boolean, staff only)
- `is_superuser` (boolean, staff only)

#### Read-Only Fields:
- `id`
- `password` (use password reset endpoints)
- `created_at`
- `updated_at`
- `last_login`

#### Examples:

**Update single field (email):**
```json
{
  "email": "newemail@example.com"
}
```

**Update multiple fields:**
```json
{
  "email_verified": true,
  "is_active": true
}
```

**Response:** Updated user object (200 OK)

---

### 6. Delete User

**Endpoint:** `DELETE /api/users/users/{user_id}/`
**Permission:** Staff Only

**Response:** 204 No Content

---

## Profiles API

### 1. Get User Profile

**Endpoint:** `GET /api/users/users/{user_id}/profile/`
**Permission:** Owner or Staff

**Response:** Profile object with nested person and address

---

### 2. Update Profile (Partial)

**Endpoint:** `PATCH /api/users/users/{user_id}/profile/update/`
**Permission:** Owner or Staff
**Supports:** Single-field updates with `partial=True`

#### Modifiable Fields:
- `address_id` (uuid, nullable)
- `preferred_language` (enum: "english", "spanish")
- `volunteer_availability` (enum: "daily", "weekly", "monthly", "quarterly", "never")
- `has_volunteered_before` (boolean)
- `profile_complete` (boolean)
- `days_available` (array of day_of_week enums)

#### Read-Only Fields:
- `id`
- `user_id`
- `person_id`
- `created_at`
- `updated_at`

#### Examples:

**Update single field (preferred language):**
```json
{
  "preferred_language": "spanish"
}
```

**Update volunteer availability:**
```json
{
  "volunteer_availability": "weekly",
  "days_available": ["monday", "wednesday", "friday"],
  "has_volunteered_before": true
}
```

**Response:** Updated profile object (200 OK)

---

## Person Data API

Person data contains the user's personal information (name, contact, demographics).

### 1. Get Person Data

**Endpoint:** `GET /api/users/users/{user_id}/person/`
**Permission:** Owner or Staff

**Response:**
```json
{
  "id": "uuid",
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "date_of_birth": "1990-01-01",
  "gender": "male",
  "created_at": "2024-01-15T10:00:00Z",
  "updated_at": "2024-01-15T10:00:00Z"
}
```

---

### 2. Update Person Data (Partial)

**Endpoint:** `PATCH /api/users/users/{user_id}/person/update/`
**Permission:** Owner or Staff
**Supports:** Single-field updates with `partial=True`

#### Modifiable Fields:
- `first_name` (string, max 100 chars)
- `last_name` (string, max 100 chars)
- `email` (email string, nullable)
- `phone` (string, max 20 chars, nullable)
- `date_of_birth` (date, nullable)
- `gender` (enum: "male", "female", nullable)

#### Read-Only Fields:
- `id`
- `created_at`
- `updated_at`

#### Examples:

**Update single field (phone):**
```json
{
  "phone": "+1-555-0123"
}
```

**Update name:**
```json
{
  "first_name": "Jane",
  "last_name": "Smith"
}
```

**Response:** Updated person object (200 OK)

---

## Address API

### 1. Get User Address

**Endpoint:** `GET /api/users/users/{user_id}/address/`
**Permission:** Owner or Staff

**Response:**
```json
{
  "id": "uuid",
  "address_type": "persons_address",
  "street": "123 Main St",
  "line_2": "Apt 4B",
  "city": "Kansas City",
  "state": "MO",
  "zip": "64111",
  "country": "USA",
  "created_at": "2024-01-15T10:00:00Z",
  "updated_at": "2024-01-15T10:00:00Z"
}
```

---

### 2. Create Address

**Endpoint:** `POST /api/users/users/{user_id}/address/`
**Permission:** Owner or Staff

**Request Body:**
```json
{
  "address_type": "persons_address",  // optional
  "street": "123 Main St",
  "line_2": "Apt 4B",                 // optional
  "city": "Kansas City",
  "state": "MO",
  "zip": "64111",
  "country": "USA"                    // optional, default: "USA"
}
```

**Response:** Created address object (201 Created)

---

### 3. Update Address (Partial)

**Endpoint:** `PATCH /api/users/users/{user_id}/address/update/`
**Permission:** Owner or Staff
**Supports:** Single-field updates with `partial=True`

#### Modifiable Fields:
- `address_type` (enum: "ministry_location", "persons_address")
- `street` (string, max 255 chars)
- `line_2` (string, max 255 chars, nullable)
- `city` (string, max 100 chars)
- `state` (string, max 50 chars)
- `zip` (string, max 20 chars)
- `country` (string, max 100 chars)

#### Read-Only Fields:
- `id`
- `created_at`
- `updated_at`

#### Examples:

**Update single field (street):**
```json
{
  "street": "456 Oak Avenue"
}
```

**Update city and zip:**
```json
{
  "city": "Overland Park",
  "zip": "66212"
}
```

**Response:** Updated address object (200 OK)

---

## User Roles API

### 1. List User Roles

**Endpoint:** `GET /api/users/users/{user_id}/roles/`
**Permission:** Owner or Staff

**Response:**
```json
[
  {
    "id": "uuid",
    "user_id": "uuid",
    "role_id": "uuid",
    "role": {
      "id": "uuid",
      "name": "volunteer",
      "description": "Volunteer user",
      "is_active": true,
      "created_at": "2024-01-15T10:00:00Z",
      "updated_at": "2024-01-15T10:00:00Z"
    },
    "assigned_by": "uuid",
    "assigned_at": "2024-01-15T10:00:00Z",
    "is_active": true,
    "created_at": "2024-01-15T10:00:00Z",
    "updated_at": "2024-01-15T10:00:00Z"
  }
]
```

---

### 2. Assign Role to User

**Endpoint:** `POST /api/users/users/{user_id}/roles/`
**Permission:** Staff Only

**Request Body:**
```json
{
  "role_id": "uuid",
  "is_active": true  // optional, default: true
}
```

**Note:** `user_id` and `assigned_by` are automatically set from the URL and current user.

**Response:** Created user role object (201 Created)

---

### 3. Update User Role (Partial)

**Endpoint:** `PATCH /api/users/users/{user_id}/roles/{role_assignment_id}/`
**Permission:** Staff Only
**Supports:** Single-field updates with `partial=True`

#### Modifiable Fields:
- `is_active` (boolean)

#### Read-Only Fields:
- `id`
- `user_id`
- `role_id`
- `assigned_by`
- `assigned_at`
- `created_at`
- `updated_at`

#### Example:

**Deactivate role:**
```json
{
  "is_active": false
}
```

**Response:** Updated user role object (200 OK)

---

## Emergency Contacts API

### 1. List Emergency Contacts

**Endpoint:** `GET /api/users/users/{user_id}/emergency-contacts/`
**Permission:** Owner or Staff

**Response:**
```json
[
  {
    "id": "uuid",
    "user_id": "uuid",
    "emergency_contact_id": "uuid",
    "emergency_contact": {
      "id": "uuid",
      "person_id": "uuid",
      "person": {
        "id": "uuid",
        "first_name": "Mary",
        "last_name": "Johnson",
        "email": "mary@example.com",
        "phone": "+1234567890",
        "date_of_birth": null,
        "gender": null,
        "created_at": "2024-01-15T10:00:00Z",
        "updated_at": "2024-01-15T10:00:00Z"
      },
      "relationship": "spouse",
      "other_relationship_description": null,
      "created_at": "2024-01-15T10:00:00Z",
      "updated_at": "2024-01-15T10:00:00Z"
    },
    "priority": 1,
    "created_at": "2024-01-15T10:00:00Z",
    "updated_at": "2024-01-15T10:00:00Z"
  }
]
```

---

### 2. Create Emergency Contact

**Endpoint:** `POST /api/users/users/{user_id}/emergency-contacts/`
**Permission:** Owner or Staff

**Request Body:**
```json
{
  "person": {
    "first_name": "Mary",
    "last_name": "Johnson",
    "email": "mary@example.com",
    "phone": "+1234567890",
    "date_of_birth": null,    // optional
    "gender": null            // optional
  },
  "relationship": "spouse",
  "other_relationship_description": null,  // required if relationship is "other"
  "priority": 1                            // optional, default: 1
}
```

**Response:** Created emergency contact link object (201 Created)

---

### 3. Get Emergency Contact

**Endpoint:** `GET /api/users/users/{user_id}/emergency-contacts/{contact_id}/`
**Permission:** Owner or Staff

**Response:** Emergency contact link object with nested data

---

### 4. Update Emergency Contact Priority (Partial)

**Endpoint:** `PATCH /api/users/users/{user_id}/emergency-contacts/{contact_id}/update/`
**Permission:** Owner or Staff
**Supports:** Single-field updates with `partial=True`

#### Modifiable Fields:
- `priority` (integer)

#### Read-Only Fields:
- `id`
- `user_id`
- `emergency_contact_id`
- `created_at`
- `updated_at`

#### Example:

**Update priority:**
```json
{
  "priority": 2
}
```

**Response:** Updated emergency contact link object (200 OK)

---

### 5. Delete Emergency Contact

**Endpoint:** `DELETE /api/users/users/{user_id}/emergency-contacts/{contact_id}/`
**Permission:** Owner or Staff

**Response:** 204 No Content

---

## Communication Preferences API

### 1. Get Communication Preferences

**Endpoint:** `GET /api/users/users/{user_id}/preferences/`
**Permission:** Owner or Staff

**Response:**
```json
{
  "id": "uuid",
  "user_id": "uuid",
  "email_enabled": true,
  "sms_enabled": false,
  "phone_enabled": false,
  "newsletter_enabled": false,
  "created_at": "2024-01-15T10:00:00Z",
  "updated_at": "2024-01-15T10:00:00Z"
}
```

**Note:** If preferences don't exist, they are automatically created with defaults.

---

### 2. Update Communication Preferences (Partial)

**Endpoint:** `PATCH /api/users/users/{user_id}/preferences/update/`
**Permission:** Owner or Staff
**Supports:** Single-field updates with `partial=True`

#### Modifiable Fields:
- `email_enabled` (boolean)
- `sms_enabled` (boolean)
- `phone_enabled` (boolean)
- `newsletter_enabled` (boolean)

#### Read-Only Fields:
- `id`
- `user_id`
- `created_at`
- `updated_at`

#### Examples:

**Update single field (newsletter):**
```json
{
  "newsletter_enabled": true
}
```

**Update multiple preferences:**
```json
{
  "email_enabled": true,
  "sms_enabled": true,
  "newsletter_enabled": true
}
```

**Response:** Updated preferences object (200 OK)

---

## Roles API (Lookup)

### List Available Roles

**Endpoint:** `GET /api/roles/`
**Permission:** Staff Only

**Response:**
```json
[
  {
    "id": "uuid",
    "name": "admin",
    "description": "Administrator with full access",
    "is_active": true,
    "created_at": "2024-01-15T10:00:00Z",
    "updated_at": "2024-01-15T10:00:00Z"
  },
  {
    "id": "uuid",
    "name": "volunteer",
    "description": "Volunteer user",
    "is_active": true,
    "created_at": "2024-01-15T10:00:00Z",
    "updated_at": "2024-01-15T10:00:00Z"
  }
]
```

---

## Data Models

### User Model

| Field | Type | Constraints | Modifiable |
|-------|------|-------------|------------|
| id | uuid | Primary Key | ❌ Read-only |
| email | string | Unique, Max 255 | ✅ Yes |
| password | string | Max 255 | ❌ Use auth endpoints |
| email_verified | boolean | Default: false | ✅ Yes |
| household_id | uuid | Nullable, FK | ✅ Yes |
| is_active | boolean | Default: true | ✅ Yes |
| is_staff | boolean | Default: false | ✅ Staff only |
| is_superuser | boolean | Default: false | ✅ Staff only |
| last_login | timestamp | Auto-managed | ❌ Read-only |
| created_at | timestamp | Auto-managed | ❌ Read-only |
| updated_at | timestamp | Auto-managed | ❌ Read-only |

---

### Profile Model

| Field | Type | Constraints | Modifiable |
|-------|------|-------------|------------|
| id | uuid | Primary Key | ❌ Read-only |
| user_id | uuid | FK to users, Unique | ❌ Read-only |
| person_id | uuid | FK to persons | ❌ Read-only |
| address_id | uuid | FK to addresses, Nullable | ✅ Yes |
| preferred_language | enum | user_language | ✅ Yes |
| volunteer_availability | enum | volunteer_availability | ✅ Yes |
| has_volunteered_before | boolean | Default: false | ✅ Yes |
| profile_complete | boolean | Default: false | ✅ Yes |
| days_available | jsonb | Array of day_of_week | ✅ Yes |
| created_at | timestamp | Auto-managed | ❌ Read-only |
| updated_at | timestamp | Auto-managed | ❌ Read-only |

---

### Person Model

| Field | Type | Constraints | Modifiable |
|-------|------|-------------|------------|
| id | uuid | Primary Key | ❌ Read-only |
| first_name | string | Max 100 | ✅ Yes |
| last_name | string | Max 100 | ✅ Yes |
| email | string | Max 255, Nullable | ✅ Yes |
| phone | string | Max 20, Nullable | ✅ Yes |
| date_of_birth | date | Nullable | ✅ Yes |
| gender | enum | gender, Nullable | ✅ Yes |
| created_at | timestamp | Auto-managed | ❌ Read-only |
| updated_at | timestamp | Auto-managed | ❌ Read-only |

---

### Address Model

| Field | Type | Constraints | Modifiable |
|-------|------|-------------|------------|
| id | uuid | Primary Key | ❌ Read-only |
| address_type | enum | address_type, Nullable | ✅ Yes |
| street | string | Max 255 | ✅ Yes |
| line_2 | string | Max 255, Nullable | ✅ Yes |
| city | string | Max 100 | ✅ Yes |
| state | string | Max 50 | ✅ Yes |
| zip | string | Max 20 | ✅ Yes |
| country | string | Max 100, Default: "USA" | ✅ Yes |
| created_at | timestamp | Auto-managed | ❌ Read-only |
| updated_at | timestamp | Auto-managed | ❌ Read-only |

---

### UserRole Model

| Field | Type | Constraints | Modifiable |
|-------|------|-------------|------------|
| id | uuid | Primary Key | ❌ Read-only |
| user_id | uuid | FK to users | ❌ Read-only |
| role_id | uuid | FK to roles | ❌ Read-only |
| assigned_by | uuid | FK to users, Nullable | ❌ Read-only |
| assigned_at | timestamp | Default: now() | ❌ Read-only |
| is_active | boolean | Default: true | ✅ Yes |
| created_at | timestamp | Auto-managed | ❌ Read-only |
| updated_at | timestamp | Auto-managed | ❌ Read-only |

---

### EmergencyContact Model

| Field | Type | Constraints | Modifiable |
|-------|------|-------------|------------|
| id | uuid | Primary Key | ❌ Read-only |
| person_id | uuid | FK to persons | ❌ Read-only |
| relationship | enum | emergency_contact_relationship | ✅ Yes |
| other_relationship_description | string | Max 255, Nullable | ✅ Yes |
| created_at | timestamp | Auto-managed | ❌ Read-only |
| updated_at | timestamp | Auto-managed | ❌ Read-only |

---

### UserEmergencyContact Model

| Field | Type | Constraints | Modifiable |
|-------|------|-------------|------------|
| id | uuid | Primary Key | ❌ Read-only |
| user_id | uuid | FK to users | ❌ Read-only |
| emergency_contact_id | uuid | FK to emergency_contacts | ❌ Read-only |
| priority | integer | Default: 1 | ✅ Yes |
| created_at | timestamp | Auto-managed | ❌ Read-only |
| updated_at | timestamp | Auto-managed | ❌ Read-only |

---

### CommunicationPreference Model

| Field | Type | Constraints | Modifiable |
|-------|------|-------------|------------|
| id | uuid | Primary Key | ❌ Read-only |
| user_id | uuid | FK to users, Unique | ❌ Read-only |
| email_enabled | boolean | Default: true | ✅ Yes |
| sms_enabled | boolean | Default: false | ✅ Yes |
| phone_enabled | boolean | Default: false | ✅ Yes |
| newsletter_enabled | boolean | Default: false | ✅ Yes |
| created_at | timestamp | Auto-managed | ❌ Read-only |
| updated_at | timestamp | Auto-managed | ❌ Read-only |

---

## Enum Types

### user_language
- `english`
- `spanish`

### volunteer_availability
- `daily`
- `weekly`
- `monthly`
- `quarterly`
- `never`

### day_of_week
- `monday`
- `tuesday`
- `wednesday`
- `thursday`
- `friday`
- `saturday`
- `sunday`

### gender
- `male`
- `female`

### address_type
- `ministry_location`
- `persons_address`

### emergency_contact_relationship
- `spouse`
- `sibling`
- `child`
- `friend`
- `aunt`
- `uncle`
- `mother`
- `father`
- `pastor`
- `other` (requires `other_relationship_description`)

---

## Error Responses

### 400 Bad Request
```json
{
  "field_name": ["Error message"],
  "another_field": ["Another error message"]
}
```

### 401 Unauthorized
```json
{
  "detail": "Authentication credentials were not provided."
}
```

### 403 Forbidden
```json
{
  "error": "Permission denied"
}
```

### 404 Not Found
```json
{
  "error": "User not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error message"
}
```

---

## Testing Single-Field Updates

All PATCH endpoints support updating individual fields without affecting others:

### Example: Update Just Email Verified Status
```http
PATCH /api/users/users/{user_id}/update/
Content-Type: application/json
Authorization: Bearer <token>

{
  "email_verified": true
}
```

### Example: Update Just Newsletter Preference
```http
PATCH /api/users/users/{user_id}/preferences/update/
Content-Type: application/json
Authorization: Bearer <token>

{
  "newsletter_enabled": true
}
```

### Example: Update Just Emergency Contact Priority
```http
PATCH /api/users/users/{user_id}/emergency-contacts/{contact_id}/update/
Content-Type: application/json
Authorization: Bearer <token>

{
  "priority": 1
}
```

---

## Notes

1. **UUIDs:** All IDs are UUIDs (e.g., `"a1b2c3d4-e5f6-7890-abcd-ef1234567890"`)
2. **Timestamps:** All timestamps are in ISO 8601 format with UTC timezone
3. **Partial Updates:** All PATCH endpoints use `partial=True` serializers
4. **Nested Resources:** Most user-related resources are nested under `/api/users/users/{user_id}/`
5. **Auto-Creation:** Communication preferences are auto-created if they don't exist
6. **Cascading:** Deleting a user will cascade delete their profile, roles, and emergency contacts

---

## Version History

- **1.0** (2025-10-13): Initial API documentation with full field-level granularity support
