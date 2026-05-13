# Volunteer Opportunities API Documentation

**Base URL:** `/api/volunteers/`

**Authentication:** All endpoints require JWT authentication via `Authorization: Bearer <token>` header

---

## Table of Contents

1. [Volunteer Opportunities](#volunteer-opportunities)
2. [Volunteer Opportunity Occurrences](#volunteer-opportunity-occurrences)
3. [Volunteer Registrations](#volunteer-registrations)
4. [Requirements](#requirements)
5. [Recurrence Rules](#recurrence-rules)
6. [Field-Level Granularity](#field-level-granularity)
7. [Database Schema Reference](#database-schema-reference)

---

## Volunteer Opportunities

### 1. List All Volunteer Opportunities

**Endpoint:** `GET /api/volunteers/opportunities/`

**Description:** Retrieve all volunteer opportunities

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "id": "uuid",
      "title": "Food Pantry Volunteer",
      "description": "Help distribute food to families in need",
      "featured_image_id": "uuid",
      "category": "pantry",
      "location_id": "uuid",
      "minimum_age": 16,
      "is_transportation_required": false,
      "contact_person": "uuid",
      "is_active": true,
      "created_by": "uuid",
      "updated_by": "uuid",
      "created_at": "2025-01-15T10:00:00",
      "updated_at": "2025-01-15T10:00:00"
    }
  ],
  "count": 1
}
```

**Category Enum Values:**
- `street_outreach`
- `pantry`
- `community_outreach`
- `mobile_food_distribution`
- `kidz`
- `adopt_a_block`

---

### 2. Create Volunteer Opportunity

**Endpoint:** `POST /api/volunteers/opportunities/`

**Required Fields:**
- `title` (string, max 255 chars)
- `category` (enum: see values above)

**Optional Fields:**
- `description` (text)
- `featured_image_id` (uuid)
- `location_id` (uuid)
- `minimum_age` (integer, default: 0)
- `is_transportation_required` (boolean, default: false)
- `contact_person` (uuid)
- `is_active` (boolean, default: true)
- `created_by` (uuid)
- `updated_by` (uuid)

**Request Body:**
```json
{
  "title": "Food Pantry Volunteer",
  "category": "pantry",
  "description": "Help distribute food to families in need",
  "minimum_age": 16,
  "is_transportation_required": false,
  "is_active": true
}
```

**Response:** `201 Created`
```json
{
  "status": "success",
  "data": { /* full opportunity object */ },
  "message": "Volunteer opportunity created successfully"
}
```

---

### 3. Get Volunteer Opportunity Details

**Endpoint:** `GET /api/volunteers/opportunities/{opp_id}/`

**Response:**
```json
{
  "status": "success",
  "data": { /* full opportunity object */ }
}
```

**Error Response:** `404 Not Found`

---

### 4. Update Volunteer Opportunity (Partial Update)

**Endpoint:** `PATCH /api/volunteers/opportunities/{opp_id}/update/`

**Method:** PATCH (supports partial updates)

**Modifiable Fields:**
- ✅ `title`
- ✅ `description`
- ✅ `featured_image_id`
- ✅ `category`
- ✅ `location_id`
- ✅ `minimum_age`
- ✅ `is_transportation_required`
- ✅ `contact_person`
- ✅ `is_active`
- ✅ `updated_by`

**Read-Only Fields:**
- ❌ `id` (system-generated)
- ❌ `created_at` (system-generated)
- ❌ `created_by` (set on creation)

**Example: Update Single Field**
```json
{
  "title": "Updated Title"
}
```

**Example: Update Multiple Fields**
```json
{
  "title": "Updated Title",
  "minimum_age": 18,
  "is_active": false
}
```

**Response:** `200 OK`
```json
{
  "status": "success",
  "data": { /* full updated opportunity object */ },
  "message": "Volunteer opportunity updated successfully"
}
```

---

### 5. Delete Volunteer Opportunity

**Endpoint:** `DELETE /api/volunteers/opportunities/{opp_id}/delete/`

**Response:** `200 OK`
```json
{
  "status": "success",
  "message": "Volunteer opportunity \"Food Pantry Volunteer\" deleted successfully"
}
```

**Note:** Cascades to delete all related occurrences and requirements

---

## Volunteer Opportunity Occurrences

### 6. List Occurrences for an Opportunity

**Endpoint:** `GET /api/volunteers/opportunities/{opp_id}/occurrences/`

**Description:** Get all occurrences for a specific volunteer opportunity

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "id": "uuid",
      "opportunity_id": "uuid",
      "recurrence_rule_id": "uuid",
      "occurrence_datetime": "2025-01-20T09:00:00",
      "end_datetime": "2025-01-20T12:00:00",
      "timezone": "America/Chicago",
      "max_volunteers": 10,
      "is_cancelled": false,
      "cancellation_reason": null,
      "is_individually_modified": false,
      "override_title": null,
      "override_description": null,
      "override_location_id": null,
      "override_minimum_age": null,
      "override_transportation_required": null,
      "override_featured_image_id": null,
      "created_by": "uuid",
      "updated_by": "uuid",
      "created_at": "2025-01-15T10:00:00",
      "updated_at": "2025-01-15T10:00:00"
    }
  ],
  "count": 1
}
```

---

### 7. Create Occurrence

**Endpoint:** `POST /api/volunteers/opportunities/{opp_id}/occurrences/create/`

**Required Fields:**
- `occurrence_datetime` (datetime)
- `end_datetime` (datetime)
- `max_volunteers` (integer)

**Optional Fields:**
- `recurrence_rule_id` (uuid)
- `timezone` (string, default: "America/Chicago")
- `is_cancelled` (boolean, default: false)
- `cancellation_reason` (text)
- `is_individually_modified` (boolean, default: false)
- `override_title` (string, max 255 chars)
- `override_description` (text)
- `override_location_id` (uuid)
- `override_minimum_age` (integer)
- `override_transportation_required` (boolean)
- `override_featured_image_id` (uuid)
- `created_by` (uuid)
- `updated_by` (uuid)

**Request Body:**
```json
{
  "occurrence_datetime": "2025-01-20T09:00:00",
  "end_datetime": "2025-01-20T12:00:00",
  "max_volunteers": 10,
  "timezone": "America/Chicago"
}
```

**Response:** `201 Created`

---

### 8. Update Occurrence (Partial Update)

**Endpoint:** `PATCH /api/volunteers/occurrences/{occurrence_id}/update/`

**Method:** PATCH (supports partial updates)

**Modifiable Fields:**
- ✅ `occurrence_datetime`
- ✅ `end_datetime`
- ✅ `timezone`
- ✅ `max_volunteers`
- ✅ `is_cancelled`
- ✅ `cancellation_reason`
- ✅ `is_individually_modified`
- ✅ `override_title`
- ✅ `override_description`
- ✅ `override_location_id`
- ✅ `override_minimum_age`
- ✅ `override_transportation_required`
- ✅ `override_featured_image_id`
- ✅ `updated_by`

**Read-Only Fields:**
- ❌ `id`
- ❌ `opportunity_id` (set on creation)
- ❌ `created_at`
- ❌ `created_by`

**Example: Cancel Occurrence**
```json
{
  "is_cancelled": true,
  "cancellation_reason": "Weather conditions"
}
```

**Example: Update Max Volunteers**
```json
{
  "max_volunteers": 20
}
```

**Example: Override Occurrence Details**
```json
{
  "is_individually_modified": true,
  "override_title": "Special Holiday Food Distribution",
  "override_minimum_age": 18
}
```

**Response:** `200 OK`

---

### 9. Delete Occurrence

**Endpoint:** `DELETE /api/volunteers/occurrences/{occurrence_id}/delete/`

**Response:** `200 OK`

**Note:** Cascades to delete all registrations for this occurrence

---

## Volunteer Registrations

### 10. Register for Occurrence

**Endpoint:** `POST /api/volunteers/register/`

**Required Fields:**
- `occurrence_id` (uuid)
- `registered_by_user_id` (uuid)
- **ONE OF:**
  - `registered_for_user_id` (uuid) - Register a user account
  - `registered_for_household_member_id` (uuid) - Register a household member

**Optional Fields:**
- `household_id` (uuid)
- `status` (enum, default: "registered")
- `hours_served` (decimal, max 5 digits, 2 decimal places)
- `check_in_time` (datetime)
- `check_out_time` (datetime)
- `created_by` (uuid)
- `updated_by` (uuid)

**Status Enum Values:**
- `registered`
- `attended`
- `no_show`
- `cancelled`

**Request Body:**
```json
{
  "occurrence_id": "uuid",
  "registered_by_user_id": "uuid",
  "registered_for_user_id": "uuid",
  "status": "registered"
}
```

**Response:** `201 Created`

**Validation Error:**
```json
{
  "status": "error",
  "errors": {
    "non_field_errors": [
      "Either registered_for_user_id or registered_for_household_member_id must be provided"
    ]
  }
}
```

---

### 11. List Registrations

**Endpoint:** `GET /api/volunteers/registrations/`

**Query Parameters:**
- `occurrence_id` (uuid) - Filter by occurrence
- `user_id` (uuid) - Filter by registered_for_user_id or registered_by_user_id
- `status` (enum) - Filter by status

**Examples:**
- `/api/volunteers/registrations/?occurrence_id=<uuid>`
- `/api/volunteers/registrations/?user_id=<uuid>`
- `/api/volunteers/registrations/?status=attended`

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "id": "uuid",
      "occurrence_id": "uuid",
      "household_id": "uuid",
      "registered_by_user_id": "uuid",
      "registered_for_user_id": "uuid",
      "registered_for_household_member_id": null,
      "registered_date": "2025-01-15T10:00:00",
      "status": "registered",
      "hours_served": null,
      "check_in_time": null,
      "check_out_time": null,
      "created_by": "uuid",
      "updated_by": "uuid",
      "created_at": "2025-01-15T10:00:00",
      "updated_at": "2025-01-15T10:00:00"
    }
  ],
  "count": 1
}
```

---

### 12. Update Registration (Partial Update)

**Endpoint:** `PATCH /api/volunteers/registrations/{reg_id}/update/`

**Method:** PATCH (supports partial updates)

**Modifiable Fields:**
- ✅ `status`
- ✅ `hours_served`
- ✅ `check_in_time`
- ✅ `check_out_time`
- ✅ `updated_by`

**Read-Only Fields:**
- ❌ `id`
- ❌ `occurrence_id` (set on creation)
- ❌ `household_id` (set on creation)
- ❌ `registered_by_user_id` (set on creation)
- ❌ `registered_for_user_id` (set on creation)
- ❌ `registered_for_household_member_id` (set on creation)
- ❌ `registered_date` (system-generated)
- ❌ `created_at`
- ❌ `created_by`

**Example: Check In Volunteer**
```json
{
  "check_in_time": "2025-01-20T09:05:00"
}
```

**Example: Check Out and Record Hours**
```json
{
  "check_out_time": "2025-01-20T12:00:00",
  "hours_served": 2.92,
  "status": "attended"
}
```

**Example: Mark as No Show**
```json
{
  "status": "no_show"
}
```

**Response:** `200 OK`

---

### 13. Cancel Registration

**Endpoint:** `DELETE /api/volunteers/registrations/{reg_id}/cancel/`

**Response:** `200 OK`
```json
{
  "status": "success",
  "message": "Registration cancelled successfully"
}
```

---

## Requirements

### 14. List Requirements for Opportunity

**Endpoint:** `GET /api/volunteers/opportunities/{opp_id}/requirements/`

**Description:** Get all requirements associated with a specific volunteer opportunity

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "id": "uuid",
      "requirement": "Background Check",
      "created_by": "uuid",
      "updated_by": "uuid",
      "created_at": "2025-01-15T10:00:00",
      "updated_at": "2025-01-15T10:00:00"
    }
  ],
  "count": 1
}
```

---

### 15. List All Requirements

**Endpoint:** `GET /api/volunteers/requirements/`

**Description:** Get all requirements in the system (shared across volunteers, events, pantry)

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "id": "uuid",
      "requirement": "Background Check",
      "created_by": "uuid",
      "updated_by": "uuid",
      "created_at": "2025-01-15T10:00:00",
      "updated_at": "2025-01-15T10:00:00"
    }
  ],
  "count": 1
}
```

---

### 16. Create Requirement

**Endpoint:** `POST /api/volunteers/requirements/`

**Required Fields:**
- `requirement` (string, max 255 chars, unique)

**Optional Fields:**
- `created_by` (uuid)
- `updated_by` (uuid)

**Request Body:**
```json
{
  "requirement": "CPR Certification"
}
```

**Response:** `201 Created`

---

### 17. Add Requirement to Opportunity

**Endpoint:** `POST /api/volunteers/opportunity-requirements/add/`

**Required Fields:**
- `opportunity_id` (uuid)
- `requirement_id` (uuid)

**Optional Fields:**
- `created_by` (uuid)
- `updated_by` (uuid)

**Request Body:**
```json
{
  "opportunity_id": "uuid",
  "requirement_id": "uuid"
}
```

**Response:** `201 Created`

---

### 18. Remove Requirement from Opportunity

**Endpoint:** `DELETE /api/volunteers/opportunities/{opp_id}/requirements/{req_id}/remove/`

**Response:** `200 OK`
```json
{
  "status": "success",
  "message": "Requirement removed from opportunity successfully"
}
```

---

## Recurrence Rules

**Note:** See [backend/recurrence_rules_guide.md](../../recurrence_rules_guide.md) for complete RRULE implementation details

### 19. List Recurrence Rules

**Endpoint:** `GET /api/volunteers/recurrence-rules/`

**Query Parameters:**
- `entity_type` (string) - Filter by entity type (e.g., "volunteer_opportunity")

**Example:**
- `/api/volunteers/recurrence-rules/?entity_type=volunteer_opportunity`

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "id": "uuid",
      "entity_type": "volunteer_opportunity",
      "entity_id": "uuid",
      "rrule": "FREQ=WEEKLY;BYDAY=MO,WE,FR",
      "dtstart": "2025-01-15T09:00:00",
      "dtend": "2025-12-31T23:59:59",
      "timezone": "America/Chicago",
      "exceptions": ["2025-07-04T09:00:00", "2025-12-25T09:00:00"],
      "created_by": "uuid",
      "updated_by": "uuid",
      "created_at": "2025-01-15T10:00:00",
      "updated_at": "2025-01-15T10:00:00"
    }
  ],
  "count": 1
}
```

---

### 20. Create Recurrence Rule

**Endpoint:** `POST /api/volunteers/recurrence-rules/`

**Required Fields:**
- `entity_type` (string, max 50 chars) - "volunteer_opportunity"
- `entity_id` (uuid) - ID of the volunteer opportunity
- `rrule` (text) - RRULE string (e.g., "FREQ=WEEKLY;BYDAY=MO,WE,FR")
- `dtstart` (datetime) - Start date for recurrence

**Optional Fields:**
- `dtend` (datetime) - End date for recurrence
- `timezone` (string, default: "America/Chicago")
- `exceptions` (array of datetimes) - Dates to exclude from recurrence
- `created_by` (uuid)
- `updated_by` (uuid)

**Request Body:**
```json
{
  "entity_type": "volunteer_opportunity",
  "entity_id": "uuid",
  "rrule": "FREQ=WEEKLY;BYDAY=MO,WE,FR",
  "dtstart": "2025-01-15T09:00:00",
  "dtend": "2025-12-31T23:59:59",
  "timezone": "America/Chicago",
  "exceptions": ["2025-07-04T09:00:00", "2025-12-25T09:00:00"]
}
```

**Common RRULE Examples:**
- Weekly on Mondays: `FREQ=WEEKLY;BYDAY=MO`
- Daily: `FREQ=DAILY`
- Every other week on Monday and Wednesday: `FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE`
- First Saturday of each month: `FREQ=MONTHLY;BYDAY=1SA`

**Response:** `201 Created`

---

### 21. Get Recurrence Rule Details

**Endpoint:** `GET /api/volunteers/recurrence-rules/{rule_id}/`

**Response:**
```json
{
  "status": "success",
  "data": { /* full recurrence rule object */ }
}
```

---

### 22. Update Recurrence Rule (Partial Update)

**Endpoint:** `PATCH /api/volunteers/recurrence-rules/{rule_id}/update/`

**Method:** PATCH (supports partial updates)

**Modifiable Fields:**
- ✅ `rrule`
- ✅ `dtstart`
- ✅ `dtend`
- ✅ `timezone`
- ✅ `exceptions`
- ✅ `updated_by`

**Read-Only Fields:**
- ❌ `id`
- ❌ `entity_type` (set on creation)
- ❌ `entity_id` (set on creation)
- ❌ `created_at`
- ❌ `created_by`

**Example: Add Exception Date**
```json
{
  "exceptions": ["2025-07-04T09:00:00", "2025-12-25T09:00:00", "2025-11-28T09:00:00"]
}
```

**Example: Change Recurrence Pattern**
```json
{
  "rrule": "FREQ=WEEKLY;BYDAY=TU,TH"
}
```

**Response:** `200 OK`

---

### 23. Delete Recurrence Rule

**Endpoint:** `DELETE /api/volunteers/recurrence-rules/{rule_id}/delete/`

**Response:** `200 OK`
```json
{
  "status": "success",
  "message": "Recurrence rule deleted successfully"
}
```

**Note:** This does NOT delete existing occurrences, only the recurrence rule

---

## Field-Level Granularity

All update endpoints support **field-level granularity** via PATCH requests with `partial=True`.

### Key Principles:

1. **Partial Updates**: You can update a single field without affecting others
2. **Any Combination**: Update multiple fields in one request
3. **Read-Only Protection**: System fields (id, created_at, created_by) cannot be modified
4. **Full Response**: After update, the full updated object is returned

### Examples:

**Update Only Title:**
```bash
PATCH /api/volunteers/opportunities/{opp_id}/update/
{
  "title": "New Title"
}
```

**Update Only Status:**
```bash
PATCH /api/volunteers/registrations/{reg_id}/update/
{
  "status": "attended"
}
```

**Update Multiple Fields:**
```bash
PATCH /api/volunteers/opportunities/{opp_id}/update/
{
  "minimum_age": 18,
  "is_transportation_required": true,
  "is_active": false
}
```

---

## Database Schema Reference

### volunteer_opportunities
| Column | Type | Constraints | Modifiable |
|--------|------|-------------|------------|
| id | uuid | PK, default: uuid_generate_v4() | ❌ No (system) |
| title | varchar(255) | NOT NULL | ✅ Yes |
| description | text | nullable | ✅ Yes |
| featured_image_id | uuid | FK → image_library, nullable | ✅ Yes |
| category | volunteer_category | NOT NULL | ✅ Yes |
| location_id | uuid | FK → locations, nullable | ✅ Yes |
| minimum_age | integer | default: 0 | ✅ Yes |
| is_transportation_required | boolean | default: false | ✅ Yes |
| contact_person | uuid | FK → users, nullable | ✅ Yes |
| is_active | boolean | default: true | ✅ Yes |
| created_by | uuid | FK → users, nullable | ❌ No (set on create) |
| updated_by | uuid | FK → users, nullable | ✅ Yes |
| created_at | timestamp | default: now() | ❌ No (system) |
| updated_at | timestamp | default: now() | ❌ No (system) |

### volunteer_opportunity_occurrences
| Column | Type | Constraints | Modifiable |
|--------|------|-------------|------------|
| id | uuid | PK, default: uuid_generate_v4() | ❌ No (system) |
| opportunity_id | uuid | FK → volunteer_opportunities, NOT NULL | ❌ No (set on create) |
| recurrence_rule_id | uuid | FK → recurrence_rules, nullable | ✅ Yes |
| occurrence_datetime | timestamp | NOT NULL, UNIQUE with opportunity_id | ✅ Yes |
| end_datetime | timestamp | NOT NULL | ✅ Yes |
| timezone | varchar(50) | default: 'America/Chicago' | ✅ Yes |
| max_volunteers | integer | NOT NULL | ✅ Yes |
| is_cancelled | boolean | default: false | ✅ Yes |
| cancellation_reason | text | nullable | ✅ Yes |
| is_individually_modified | boolean | default: false | ✅ Yes |
| override_title | varchar(255) | nullable | ✅ Yes |
| override_description | text | nullable | ✅ Yes |
| override_location_id | uuid | FK → locations, nullable | ✅ Yes |
| override_minimum_age | integer | nullable | ✅ Yes |
| override_transportation_required | boolean | nullable | ✅ Yes |
| override_featured_image_id | uuid | FK → image_library, nullable | ✅ Yes |
| created_by | uuid | FK → users, nullable | ❌ No (set on create) |
| updated_by | uuid | FK → users, nullable | ✅ Yes |
| created_at | timestamp | default: now() | ❌ No (system) |
| updated_at | timestamp | default: now() | ❌ No (system) |

### volunteer_registrations
| Column | Type | Constraints | Modifiable |
|--------|------|-------------|------------|
| id | uuid | PK, default: uuid_generate_v4() | ❌ No (system) |
| occurrence_id | uuid | FK → volunteer_opportunity_occurrences, NOT NULL | ❌ No (set on create) |
| household_id | uuid | FK → households, nullable | ❌ No (set on create) |
| registered_by_user_id | uuid | FK → users, NOT NULL | ❌ No (set on create) |
| registered_for_user_id | uuid | FK → users, nullable, UNIQUE with occurrence_id | ❌ No (set on create) |
| registered_for_household_member_id | uuid | FK → household_members, nullable, UNIQUE with occurrence_id | ❌ No (set on create) |
| registered_date | timestamp | default: now() | ❌ No (system) |
| status | volunteer_status | default: 'registered' | ✅ Yes |
| hours_served | decimal(5,2) | nullable | ✅ Yes |
| check_in_time | timestamp | nullable | ✅ Yes |
| check_out_time | timestamp | nullable | ✅ Yes |
| created_by | uuid | FK → users, nullable | ❌ No (set on create) |
| updated_by | uuid | FK → users, nullable | ✅ Yes |
| created_at | timestamp | default: now() | ❌ No (system) |
| updated_at | timestamp | default: now() | ❌ No (system) |

### volunteer_opportunity_requirements (Junction Table)
| Column | Type | Constraints | Modifiable |
|--------|------|-------------|------------|
| id | uuid | PK, default: uuid_generate_v4() | ❌ No (system) |
| opportunity_id | uuid | FK → volunteer_opportunities, NOT NULL, UNIQUE with requirement_id | ❌ No (set on create) |
| requirement_id | uuid | FK → requirements, NOT NULL | ❌ No (set on create) |
| created_by | uuid | FK → users, nullable | ❌ No (set on create) |
| updated_by | uuid | FK → users, nullable | ✅ Yes |
| created_at | timestamp | default: now() | ❌ No (system) |
| updated_at | timestamp | default: now() | ❌ No (system) |

### requirements (Shared Table)
| Column | Type | Constraints | Modifiable |
|--------|------|-------------|------------|
| id | uuid | PK, default: uuid_generate_v4() | ❌ No (system) |
| requirement | varchar(255) | NOT NULL, UNIQUE | ✅ Yes |
| created_by | uuid | FK → users, nullable | ❌ No (set on create) |
| updated_by | uuid | FK → users, nullable | ✅ Yes |
| created_at | timestamp | default: now() | ❌ No (system) |
| updated_at | timestamp | default: now() | ❌ No (system) |

### recurrence_rules (Shared Table)
| Column | Type | Constraints | Modifiable |
|--------|------|-------------|------------|
| id | uuid | PK, default: uuid_generate_v4() | ❌ No (system) |
| entity_type | varchar(50) | NOT NULL | ❌ No (set on create) |
| entity_id | uuid | NOT NULL | ❌ No (set on create) |
| rrule | text | NOT NULL | ✅ Yes |
| dtstart | timestamp | NOT NULL | ✅ Yes |
| dtend | timestamp | nullable | ✅ Yes |
| timezone | varchar(50) | default: 'America/Chicago' | ✅ Yes |
| exceptions | timestamp[] | nullable (array) | ✅ Yes |
| created_by | uuid | FK → users, nullable | ❌ No (set on create) |
| updated_by | uuid | FK → users, nullable | ✅ Yes |
| created_at | timestamp | default: now() | ❌ No (system) |
| updated_at | timestamp | default: now() | ❌ No (system) |

---

## Testing Notes

### Recommended Test Scenarios:

1. **Volunteer Opportunities**
   - Create opportunity with all required fields
   - Update single field (title only)
   - Update multiple fields (minimum_age + is_active)
   - Toggle is_active flag
   - Delete opportunity

2. **Occurrences**
   - Create occurrence for opportunity
   - Update max_volunteers only
   - Cancel occurrence (is_cancelled + cancellation_reason)
   - Override occurrence details (override_title + override_minimum_age)
   - Delete occurrence

3. **Registrations**
   - Register volunteer for occurrence
   - Check in volunteer (check_in_time only)
   - Check out and record hours (check_out_time + hours_served + status)
   - Mark as no_show (status only)
   - Cancel registration

4. **Requirements**
   - Create requirement
   - Add requirement to opportunity
   - List requirements for opportunity
   - Remove requirement from opportunity

5. **Recurrence Rules**
   - Create weekly recurrence rule
   - Add exception dates
   - Update RRULE pattern
   - Delete recurrence rule

---

## Common Error Responses

**400 Bad Request - Validation Error**
```json
{
  "status": "error",
  "errors": {
    "field_name": ["Error message"]
  }
}
```

**404 Not Found**
```json
{
  "status": "error",
  "message": "Resource not found"
}
```

**401 Unauthorized - Missing or Invalid Token**
```json
{
  "detail": "Authentication credentials were not provided."
}
```

---

## Notes

- All timestamps use the timezone specified (default: America/Chicago)
- UUID fields are automatically generated for primary keys
- Foreign key relationships are enforced at the database level
- Cascade deletes: Deleting an opportunity deletes all its occurrences and requirements
- Unique constraints prevent duplicate registrations for the same user/occurrence
- The requirements table is shared across volunteers, events, and pantry services
- The recurrence_rules table is shared across volunteers, events, and pantry services
