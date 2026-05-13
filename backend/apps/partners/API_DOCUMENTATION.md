# Partners API Documentation

Complete API reference for the KC Dream Center Partners system with full field-level granularity.

## Table of Contents

1. [Overview](#overview)
2. [Database Schema](#database-schema)
3. [Partner CRUD Operations](#partner-crud-operations)
4. [Partner Relationships](#partner-relationships)
5. [Field-Level Granularity](#field-level-granularity)

---

## Overview

The Partners API manages partner organizations that support the KC Dream Center through donations, event sponsorships, and volunteer programs.

### Key Features

- **Full field-level granularity**: Update any single field independently
- **Partner Types**: Corporate, Nonprofit, Government, Community, Faith-Based, Other
- **Website Display**: Control which partners appear on the public website
- **Display Ordering**: Manage the order partners appear on the website
- **Partnership Tracking**: Track start/end dates and partnership status
- **Soft Delete**: Partners are deactivated rather than deleted
- **Relationship Tracking**: Track donations, events, and volunteers from partners

### Authentication

All endpoints require JWT authentication. Include the access token in the Authorization header:

```
Authorization: Bearer <access_token>
```

---

## Database Schema

### partners Table

| Column | Type | Nullable | Description |
|--------|------|----------|-------------|
| `id` | UUID | NOT NULL | Primary key |
| `name` | VARCHAR(255) | NOT NULL | Partner organization name |
| `description` | TEXT | NULL | Partner description/bio |
| `partner_logo_id` | UUID | NULL | FK to image_library table |
| `website` | VARCHAR(500) | NULL | Partner website URL |
| `partner_type` | ENUM | NULL | Type: corporate, nonprofit, government, community, faith_based, other |
| `is_active` | BOOLEAN | NULL | Active status (default: true) |
| `display_on_website` | BOOLEAN | NULL | Show on public website (default: false) |
| `display_order` | INTEGER | NULL | Order on website (NULL = last) |
| `contact_name_id` | UUID | NULL | FK to persons table |
| `partnership_start_date` | DATE | NULL | Partnership start date |
| `partnership_end_date` | DATE | NULL | Partnership end date |
| `notes` | TEXT | NULL | Internal notes about partner |
| `created_by` | UUID | NULL | FK to users table |
| `updated_by` | UUID | NULL | FK to users table |
| `created_at` | TIMESTAMP | NULL | Creation timestamp |
| `updated_at` | TIMESTAMP | NULL | Last update timestamp |

### Indexes

- PRIMARY KEY on `id`
- Index on `(is_active, display_on_website)`
- Index on `partner_logo_id`

### Foreign Keys

- `partner_logo_id` → `image_library(id)` ON DELETE SET NULL
- `contact_name_id` → `persons(id)` ON DELETE SET NULL
- `created_by` → `users(id)` ON DELETE SET NULL
- `updated_by` → `users(id)` ON DELETE SET NULL

---

## Partner CRUD Operations

### List/Create Partners

**Endpoint**: `GET/POST /api/partners/`

#### GET Request (List)

**Query Parameters**:
- `type` (optional) - Filter by partner type (corporate, nonprofit, government, community, faith_based, other)
- `is_active` (optional) - Filter by active status (true/false)
- `display_on_website` (optional) - Filter by website display (true/false)

**Response** (200 OK):
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Acme Corporation",
    "description": "A leading corporate partner supporting our mission",
    "partner_logo_id": "660e8400-e29b-41d4-a716-446655440000",
    "website": "https://www.acmecorp.com",
    "partner_type": "corporate",
    "is_active": true,
    "display_on_website": true,
    "display_order": 1,
    "contact_name_id": "770e8400-e29b-41d4-a716-446655440000",
    "partnership_start_date": "2024-01-01",
    "partnership_end_date": null,
    "notes": "Annual sponsorship of $10,000",
    "created_by": "880e8400-e29b-41d4-a716-446655440000",
    "updated_by": null,
    "created_at": "2025-01-01T10:00:00Z",
    "updated_at": "2025-01-01T10:00:00Z"
  }
]
```

**Note**: Results are sorted by `display_order` (nulls last), then by `name`.

#### POST Request (Create)

**Request Body**:
```json
{
  "name": "Community Church",
  "description": "Local church partnering with our food pantry",
  "partner_logo_id": null,
  "website": "https://www.communitychurch.org",
  "partner_type": "faith_based",
  "is_active": true,
  "display_on_website": true,
  "display_order": 5,
  "contact_name_id": "990e8400-e29b-41d4-a716-446655440000",
  "partnership_start_date": "2025-01-01",
  "partnership_end_date": null,
  "notes": "Provides volunteers every Saturday"
}
```

**Required Fields**:
- `name` - Partner organization name

**Optional Fields**:
- All other fields are optional

**Response** (201 Created): Full partner object

---

### Get Partner Details

**Endpoint**: `GET /api/partners/<partner_id>/`

**Response** (200 OK):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Acme Corporation",
  "description": "A leading corporate partner supporting our mission",
  "partner_logo_id": "660e8400-e29b-41d4-a716-446655440000",
  "website": "https://www.acmecorp.com",
  "partner_type": "corporate",
  "is_active": true,
  "display_on_website": true,
  "display_order": 1,
  "contact_name_id": "770e8400-e29b-41d4-a716-446655440000",
  "partnership_start_date": "2024-01-01",
  "partnership_end_date": null,
  "notes": "Annual sponsorship of $10,000",
  "created_by": "880e8400-e29b-41d4-a716-446655440000",
  "updated_by": "880e8400-e29b-41d4-a716-446655440000",
  "created_at": "2025-01-01T10:00:00Z",
  "updated_at": "2025-10-13T15:30:00Z"
}
```

---

### Update Partner

**Endpoint**: `PATCH /api/partners/<partner_id>/update/`

**Method**: PATCH (partial updates supported)

**Modifiable Fields**:
- `name` - Partner organization name
- `description` - Partner description/bio
- `partner_logo_id` - Logo image reference
- `website` - Website URL
- `partner_type` - Partner type (corporate, nonprofit, government, community, faith_based, other)
- `is_active` - Active status
- `display_on_website` - Website visibility
- `display_order` - Display position on website
- `contact_name_id` - Primary contact person
- `partnership_start_date` - Partnership start date
- `partnership_end_date` - Partnership end date
- `notes` - Internal notes

**Read-Only Fields**:
- `id` - System generated
- `created_by` - System managed
- `updated_by` - System managed (auto-set to current user)
- `created_at` - System managed
- `updated_at` - System managed (auto-set to NOW())

**Example: Update Single Field (Name)**
```json
{
  "name": "Acme Corporation (Platinum Sponsor)"
}
```

**Example: Update Website Display**
```json
{
  "display_on_website": true,
  "display_order": 1
}
```

**Example: Update Multiple Fields**
```json
{
  "partner_type": "corporate",
  "partnership_start_date": "2025-01-01",
  "partnership_end_date": "2025-12-31",
  "notes": "Renewed for 2025 with increased commitment"
}
```

**Response** (200 OK): Full partner object with updates applied

**Note**: The `updated_by` field is automatically set to the current authenticated user's ID, and `updated_at` is automatically set to the current timestamp.

---

### Delete Partner (Soft Delete)

**Endpoint**: `DELETE /api/partners/<partner_id>/delete/`

**Response** (200 OK): Partner object with `is_active` set to `false`

**Note**: This is a soft delete. The partner record is preserved but marked as inactive. To permanently remove a partner, use direct database operations.

**Example Response**:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Acme Corporation",
  "is_active": false,
  ...
}
```

---

## Partner Relationships

### Get Partner Donations

**Endpoint**: `GET /api/partners/<partner_id>/donations/`

**Purpose**: Retrieve all donations made by or through this partner organization.

**Response** (501 Not Implemented):
```json
{
  "message": "Partner donations feature not yet implemented",
  "note": "The donations table does not have a partner_id column"
}
```

**Future Implementation**: When the donations table includes a `partner_id` column, this endpoint will return:

```json
[
  {
    "id": "aa0e8400-e29b-41d4-a716-446655440000",
    "partner_id": "550e8400-e29b-41d4-a716-446655440000",
    "amount": 10000.00,
    "donation_date": "2025-01-15",
    "donation_type": "one_time",
    ...
  }
]
```

---

### Get Partner Events

**Endpoint**: `GET /api/partners/<partner_id>/events/`

**Purpose**: Retrieve all events sponsored or co-hosted by this partner.

**Response** (501 Not Implemented):
```json
{
  "message": "Partner events feature not yet implemented",
  "note": "The events table does not have a partner_id column"
}
```

**Future Implementation**: When the events table includes a `partner_id` column or an `event_partners` junction table exists, this endpoint will return:

```json
[
  {
    "id": "bb0e8400-e29b-41d4-a716-446655440000",
    "partner_id": "550e8400-e29b-41d4-a716-446655440000",
    "event_name": "Community Health Fair",
    "event_date": "2025-08-15",
    ...
  }
]
```

---

### Get Partner Volunteers

**Endpoint**: `GET /api/partners/<partner_id>/volunteers/`

**Purpose**: Retrieve all volunteers affiliated with this partner organization.

**Response** (501 Not Implemented):
```json
{
  "message": "Partner volunteers feature not yet implemented",
  "note": "The volunteer_signups table does not have a partner_id column"
}
```

**Future Implementation**: When the volunteer system includes partner affiliation, this endpoint will return:

```json
[
  {
    "id": "cc0e8400-e29b-41d4-a716-446655440000",
    "user_id": "dd0e8400-e29b-41d4-a716-446655440000",
    "partner_id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "volunteer@acmecorp.com",
    "first_name": "John",
    "last_name": "Doe",
    ...
  }
]
```

---

## Field-Level Granularity

This API implements full field-level granularity for all update operations.

### Principles

1. **PATCH Method**: All updates use PATCH (not PUT)
2. **Partial Updates**: Use `partial=True` in serializers
3. **Independent Fields**: Each field can be updated without affecting others
4. **No Required Fields**: Only ID (from URL) is required for updates
5. **Single-Field Updates**: Can update just one column at a time
6. **Read-Only Protection**: System fields cannot be modified by users

### Modifiable vs Read-Only Fields

#### Modifiable Fields
- `name` - Partner organization name
- `description` - Partner description/bio
- `partner_logo_id` - Logo image reference
- `website` - Website URL
- `partner_type` - Partner type enum
- `is_active` - Active status
- `display_on_website` - Website visibility
- `display_order` - Display position
- `contact_name_id` - Primary contact
- `partnership_start_date` - Start date
- `partnership_end_date` - End date
- `notes` - Internal notes

#### Read-Only Fields
- `id` - System generated (UUID)
- `created_by` - Set on creation
- `updated_by` - Auto-set to current user on update
- `created_at` - Set on creation
- `updated_at` - Auto-set to NOW() on update

### Update Examples

#### Single Field Update
```bash
# Update only the partner type
curl -X PATCH http://localhost:8001/api/partners/<id>/update/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"partner_type": "corporate"}'
```

#### Multiple Field Update
```bash
# Update website visibility and order together
curl -X PATCH http://localhost:8001/api/partners/<id>/update/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "display_on_website": true,
    "display_order": 1
  }'
```

#### Update Partnership Dates
```bash
# Update only the partnership dates
curl -X PATCH http://localhost:8001/api/partners/<id>/update/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "partnership_start_date": "2025-01-01",
    "partnership_end_date": "2025-12-31"
  }'
```

#### Update Contact Information
```bash
# Update website and contact person
curl -X PATCH http://localhost:8001/api/partners/<id>/update/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "website": "https://www.newwebsite.com",
    "contact_name_id": "new-contact-uuid"
  }'
```

### Benefits

1. **Flexibility**: Update any field combination
2. **Efficiency**: Send only changed fields
3. **Safety**: Cannot accidentally reset unmodified fields
4. **Precision**: Surgical updates to specific columns
5. **Integration**: Easy for frontend partial form updates

---

## Error Responses

### Standard Error Format
```json
{
  "error": "Error message describing what went wrong"
}
```

### Common Status Codes
- `200 OK` - Successful GET/PATCH/DELETE request
- `201 Created` - Successful POST request
- `400 Bad Request` - Invalid data or validation error
- `404 Not Found` - Partner not found
- `401 Unauthorized` - Missing or invalid authentication
- `501 Not Implemented` - Feature not yet available

### Validation Errors
```json
{
  "field_name": ["Error message for this field"]
}
```

---

## Complete API Endpoint List

### Partner CRUD
- `GET/POST /api/partners/` - List/Create partners
- `GET /api/partners/<partner_id>/` - Get partner details
- `PATCH /api/partners/<partner_id>/update/` - Update partner (partial)
- `DELETE /api/partners/<partner_id>/delete/` - Soft delete partner

### Partner Relationships
- `GET /api/partners/<partner_id>/donations/` - Get partner donations (501)
- `GET /api/partners/<partner_id>/events/` - Get partner events (501)
- `GET /api/partners/<partner_id>/volunteers/` - Get partner volunteers (501)

---

## Usage Patterns

### Typical Workflow

1. **Admin creates partner**
   - POST /api/partners/
   - Provide name and basic details

2. **Set up partner profile**
   - PATCH /api/partners/<id>/update/
   - Add description, logo, website, contact

3. **Configure website display**
   - PATCH /api/partners/<id>/update/
   - Set display_on_website=true, display_order

4. **Track partnership dates**
   - PATCH /api/partners/<id>/update/
   - Set partnership_start_date, partnership_end_date

5. **Update as needed**
   - Use PATCH to update any single field
   - Examples: change type, update contact, add notes

### Administrative Updates

**Show partner on website**:
```json
PATCH /api/partners/<id>/update/
{
  "display_on_website": true,
  "display_order": 1
}
```

**Update partnership status**:
```json
PATCH /api/partners/<id>/update/
{
  "partnership_end_date": "2025-12-31",
  "notes": "Partnership ending at year end"
}
```

**Change partner type**:
```json
PATCH /api/partners/<id>/update/
{"partner_type": "corporate"}
```

**Deactivate partner**:
```json
DELETE /api/partners/<id>/delete/
```

---

## Notes

- All timestamps are in UTC
- All UUIDs are version 4
- Date format: YYYY-MM-DD
- DateTime format: ISO 8601 (YYYY-MM-DDTHH:MM:SSZ)
- Enum values are lowercase strings with underscores
- Soft deletes preserve data while marking partners as inactive
- Partner relationships (donations, events, volunteers) return 501 until database schema includes necessary foreign keys

---

## Implementation Details

### Database Access
- All views use raw SQL queries via `django.db.connection.cursor()`
- Models have `managed = False` to prevent Django from managing schema
- Direct database access ensures exact field-level control

### Partial Update Pattern
```python
# Serializer configured with partial=True
serializer = PartnerUpdateSerializer(data=request.data, partial=True)

# Dynamic SQL generation from validated fields
for field, value in serializer.validated_data.items():
    update_fields.append(f"{field} = %s")
    params.append(value)

# Auto-add updated_by and updated_at
update_fields.append("updated_by = %s")
params.append(str(request.user.id))
update_fields.append("updated_at = NOW()")
```

This pattern ensures:
- Only provided fields are updated
- No accidental overwrites of unmentioned fields
- Precise SQL generation matching the request
- Automatic audit trail (updated_by, updated_at)

---

## Partner Types

| Type | Description | Use Case |
|------|-------------|----------|
| `corporate` | Corporate/business partners | Sponsorships, donations, employee volunteers |
| `nonprofit` | Other nonprofit organizations | Collaborative programs, resource sharing |
| `government` | Government agencies | Grants, official partnerships |
| `community` | Community organizations | Local groups, neighborhood associations |
| `faith_based` | Religious organizations | Churches, faith-based nonprofits |
| `other` | Other types | Catch-all for unique partnerships |

---

**Generated**: 2025-10-13
**Version**: 1.0
**Contact**: KC Dream Center Development Team
