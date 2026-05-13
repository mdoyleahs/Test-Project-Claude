# Contact Management API Documentation

**Version:** 1.0
**Base URL:** `/api/contact/`
**Last Updated:** 2025-10-13

## Overview

The Contact Management API provides endpoints for handling contact form submissions from the public and managing communication settings. The API supports:

- **Public Contact Form Submission** - No authentication required
- **Admin Contact Inquiry Management** - View, update, respond to, and delete inquiries
- **Communication Settings** - Configure email, SMS, and notification settings
- **Field-Level Granularity** - All update endpoints support partial updates via PATCH

## Table of Contents

1. [Authentication](#authentication)
2. [Contact Inquiry Endpoints](#contact-inquiry-endpoints)
3. [Communication Settings Endpoints](#communication-settings-endpoints)
4. [Data Models](#data-models)
5. [Field Specifications](#field-specifications)
6. [Testing Examples](#testing-examples)

---

## Authentication

### Public Endpoints (No Auth Required)
- `POST /api/contact/submit/` - Submit contact inquiry

### Admin Endpoints (JWT Required)
All other endpoints require admin authentication. Include JWT token in Authorization header:

```
Authorization: Bearer <access_token>
```

---

## Contact Inquiry Endpoints

### 1. Submit Contact Inquiry (Public)

**Endpoint:** `POST /api/contact/submit/`
**Authentication:** None (Public endpoint)
**Description:** Submit a contact form inquiry from the public website.

#### Request Body

```json
{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john.doe@example.com",
  "phone": "(555) 123-4567",
  "date_of_birth": "1990-01-15",
  "gender": "male",
  "street": "123 Main St",
  "line_2": "Apt 4B",
  "city": "Kansas City",
  "state": "MO",
  "zip": "64101",
  "country": "USA",
  "preferred_contact_method": "email",
  "best_time_to_contact": "morning",
  "message": "I would like to learn more about your services.",
  "consent_given": true,
  "captcha_verified": false
}
```

#### Required Fields
- `first_name`, `last_name`
- `street`, `city`, `state`, `zip`
- `preferred_contact_method` (enum: phone, email, text)
- `best_time_to_contact` (enum: morning, afternoon, evening, anytime, weekdays_only, weekends_only)
- `message`
- `consent_given` (must be true)

#### Optional Fields
- `email`, `phone` (at least one required)
- `date_of_birth`, `gender`
- `line_2` (address line 2)
- `country` (defaults to "USA")
- `captcha_verified`

#### Response (201 Created)

```json
{
  "message": "Thank you for contacting us. We will respond to your inquiry soon.",
  "inquiry_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

#### Response (400 Bad Request)

```json
{
  "consent_given": ["You must consent to being contacted to submit this form."],
  "non_field_errors": ["You must provide at least an email address or phone number."]
}
```

---

### 2. List Contact Inquiries (Admin)

**Endpoint:** `GET /api/contact/inquiries/`
**Authentication:** Admin JWT required
**Description:** Retrieve all contact inquiries with optional filtering.

#### Query Parameters
- `status` (optional): Filter by status (new, in_progress, responded, closed)
- `preferred_contact_method` (optional): Filter by contact method (phone, email, text)

#### Example Request

```bash
GET /api/contact/inquiries/?status=new
Authorization: Bearer <access_token>
```

#### Response (200 OK)

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "full_name": "John Doe",
    "email": "john.doe@example.com",
    "phone": "(555) 123-4567",
    "full_address": "123 Main St, Apt 4B, Kansas City, MO 64101, USA",
    "preferred_contact_method": "email",
    "best_time_to_contact": "morning",
    "message": "I would like to learn more about your services.",
    "status": "new",
    "contacted_by_name": null,
    "contacted_at": null,
    "created_at": "2025-10-13T10:30:00Z"
  }
]
```

---

### 3. Get Contact Inquiry Detail (Admin)

**Endpoint:** `GET /api/contact/inquiries/<inquiry_id>/`
**Authentication:** Admin JWT required
**Description:** Retrieve detailed information about a specific inquiry.

#### Response (200 OK)

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "person": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@example.com",
    "phone": "(555) 123-4567",
    "date_of_birth": "1990-01-15",
    "gender": "male",
    "created_at": "2025-10-13T10:30:00Z",
    "updated_at": "2025-10-13T10:30:00Z"
  },
  "address": {
    "id": "770e8400-e29b-41d4-a716-446655440002",
    "address_type": null,
    "street": "123 Main St",
    "line_2": "Apt 4B",
    "city": "Kansas City",
    "state": "MO",
    "zip": "64101",
    "country": "USA",
    "created_at": "2025-10-13T10:30:00Z",
    "updated_at": "2025-10-13T10:30:00Z"
  },
  "preferred_contact_method": "email",
  "best_time_to_contact": "morning",
  "message": "I would like to learn more about your services.",
  "consent_given": true,
  "status": "new",
  "captcha_verified": false,
  "notes": null,
  "contacted_by": null,
  "contacted_by_name": null,
  "contacted_at": null,
  "created_at": "2025-10-13T10:30:00Z",
  "updated_at": "2025-10-13T10:30:00Z"
}
```

#### Response (404 Not Found)

```json
{
  "detail": "Not found."
}
```

---

### 4. Update Contact Inquiry (Admin)

**Endpoint:** `PATCH /api/contact/inquiries/<inquiry_id>/update/`
**Authentication:** Admin JWT required
**Description:** Update specific fields of a contact inquiry.

#### Supported HTTP Method
- **PATCH** (partial updates)

#### Modifiable Fields
| Field | Type | Description | Validation |
|-------|------|-------------|------------|
| `status` | string | Inquiry status | Enum: new, in_progress, responded, closed |
| `notes` | text | Internal notes | Optional |
| `contacted_by` | uuid | User ID who handled inquiry | Valid user ID |
| `contacted_at` | datetime | Timestamp of contact | ISO 8601 format |

#### Read-Only Fields
- `id`, `created_at`, `updated_at` (system fields)
- `person`, `address` (linked records - modify via person/address endpoints)
- `preferred_contact_method`, `best_time_to_contact`, `message` (original submission data)
- `consent_given`, `captcha_verified` (submission verification)

#### Example 1: Update Status Only

```bash
PATCH /api/contact/inquiries/550e8400-e29b-41d4-a716-446655440000/update/
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "status": "in_progress"
}
```

#### Example 2: Update Notes Only

```bash
PATCH /api/contact/inquiries/550e8400-e29b-41d4-a716-446655440000/update/
Content-Type: application/json

{
  "notes": "Called customer, left voicemail"
}
```

#### Example 3: Update Multiple Fields

```bash
PATCH /api/contact/inquiries/550e8400-e29b-41d4-a716-446655440000/update/
Content-Type: application/json

{
  "status": "in_progress",
  "notes": "Customer requested callback tomorrow morning",
  "contacted_by": "880e8400-e29b-41d4-a716-446655440003",
  "contacted_at": "2025-10-13T14:30:00Z"
}
```

#### Response (200 OK)

Returns the complete inquiry object with updated fields.

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "person": { ... },
  "address": { ... },
  "status": "in_progress",
  "notes": "Called customer, left voicemail",
  "contacted_by": "880e8400-e29b-41d4-a716-446655440003",
  "contacted_by_name": "Jane Smith",
  "contacted_at": "2025-10-13T14:30:00Z",
  "created_at": "2025-10-13T10:30:00Z",
  "updated_at": "2025-10-13T14:35:00Z"
}
```

#### Response (400 Bad Request)

```json
{
  "status": ["Invalid status. Must be one of: new, in_progress, responded, closed"]
}
```

---

### 5. Respond to Inquiry (Admin)

**Endpoint:** `POST /api/contact/inquiries/<inquiry_id>/respond/`
**Authentication:** Admin JWT required
**Description:** Mark an inquiry as responded and automatically record who responded and when.

#### Automatic Actions
- Sets `status` to "responded"
- Sets `contacted_by` to current user
- Sets `contacted_at` to current timestamp

#### Request Body (Optional)

```json
{
  "notes": "Provided information about volunteer opportunities"
}
```

#### Response (200 OK)

Returns the complete inquiry object with updated fields.

---

### 6. Delete Contact Inquiry (Admin)

**Endpoint:** `DELETE /api/contact/inquiries/<inquiry_id>/delete/`
**Authentication:** Admin JWT required
**Description:** Delete a contact inquiry and its associated person/address records.

**⚠️ Warning:** This action CASCADE deletes:
- The contact inquiry
- Associated person record
- Associated address record

#### Response (204 No Content)

```json
{
  "message": "Contact inquiry deleted successfully"
}
```

---

## Communication Settings Endpoints

### 1. Get Communication Settings (Admin)

**Endpoint:** `GET /api/contact/settings/`
**Authentication:** Admin JWT required
**Description:** Retrieve communication settings (email, SMS, notifications).

#### Response (200 OK)

```json
{
  "id": "990e8400-e29b-41d4-a716-446655440004",
  "email_provider": "sendgrid",
  "email_from_address": "noreply@kcdreamcenter.org",
  "email_from_name": "KC Dream Center",
  "email_reply_to": "info@kcdreamcenter.org",
  "smtp_host": "smtp.sendgrid.net",
  "smtp_port": 587,
  "smtp_username": "apikey",
  "smtp_password_encrypted": "encrypted_password_here",
  "sms_provider": "twilio",
  "sms_from_number": "+18162984487",
  "sms_api_key_encrypted": "encrypted_api_key_here",
  "push_notifications_enabled": false,
  "email_notifications_enabled": true,
  "sms_notifications_enabled": false,
  "created_at": "2025-10-01T00:00:00Z",
  "updated_at": "2025-10-13T15:00:00Z"
}
```

#### Response (404 Not Found)

```json
{
  "message": "No communication settings found"
}
```

---

### 2. Update Communication Settings (Admin)

**Endpoint:** `PATCH /api/contact/settings/update/`
**Authentication:** Admin JWT required
**Description:** Update any communication settings field(s).

#### Supported HTTP Method
- **PATCH** (partial updates)

#### Modifiable Fields

| Field | Type | Description | Validation |
|-------|------|-------------|------------|
| `email_provider` | string | Email service provider | Max 50 chars |
| `email_from_address` | string | From email address | Valid email format |
| `email_from_name` | string | From display name | Max 255 chars |
| `email_reply_to` | string | Reply-to email | Valid email format |
| `smtp_host` | string | SMTP server host | Max 255 chars |
| `smtp_port` | integer | SMTP port | 1-65535 |
| `smtp_username` | string | SMTP username | Max 255 chars |
| `smtp_password_encrypted` | text | Encrypted SMTP password | Encrypted |
| `sms_provider` | string | SMS service provider | Max 50 chars |
| `sms_from_number` | string | SMS from number | Max 20 chars |
| `sms_api_key_encrypted` | text | Encrypted SMS API key | Encrypted |
| `push_notifications_enabled` | boolean | Enable push notifications | true/false |
| `email_notifications_enabled` | boolean | Enable email notifications | true/false |
| `sms_notifications_enabled` | boolean | Enable SMS notifications | true/false |

#### Read-Only Fields
- `id`, `created_at`, `updated_at` (system fields)

#### Example 1: Update Email From Address Only

```bash
PATCH /api/contact/settings/update/
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "email_from_address": "contact@kcdreamcenter.org"
}
```

#### Example 2: Update SMTP Configuration

```bash
PATCH /api/contact/settings/update/
Content-Type: application/json

{
  "smtp_host": "smtp.gmail.com",
  "smtp_port": 465,
  "smtp_username": "notifications@kcdreamcenter.org"
}
```

#### Example 3: Update Notification Toggles

```bash
PATCH /api/contact/settings/update/
Content-Type: application/json

{
  "email_notifications_enabled": true,
  "sms_notifications_enabled": true,
  "push_notifications_enabled": false
}
```

#### Response (200 OK)

Returns the complete settings object with updated fields.

```json
{
  "id": "990e8400-e29b-41d4-a716-446655440004",
  "email_from_address": "contact@kcdreamcenter.org",
  "smtp_host": "smtp.gmail.com",
  "smtp_port": 465,
  "email_notifications_enabled": true,
  "sms_notifications_enabled": true,
  ...
}
```

#### Response (400 Bad Request)

```json
{
  "smtp_port": ["SMTP port must be between 1 and 65535."],
  "email_from_address": ["Enter a valid email address."]
}
```

---

## Data Models

### ContactInquiry Model

```python
{
  "id": "uuid",                           # Primary key (read-only)
  "person_id": "uuid",                    # Foreign key to persons table
  "address_id": "uuid",                   # Foreign key to addresses table
  "preferred_contact_method": "string",   # Enum: phone, email, text
  "best_time_to_contact": "string",       # Enum: morning, afternoon, evening, anytime, weekdays_only, weekends_only
  "message": "text",                      # Inquiry message
  "consent_given": "boolean",             # Must be true to submit
  "status": "string",                     # Enum: new, in_progress, responded, closed
  "captcha_verified": "boolean",          # Captcha verification status
  "notes": "text",                        # Internal admin notes
  "contacted_by": "uuid",                 # Foreign key to users table
  "contacted_at": "datetime",             # When contacted
  "created_at": "datetime",               # Auto-generated (read-only)
  "updated_at": "datetime"                # Auto-updated (read-only)
}
```

### Person Model

```python
{
  "id": "uuid",
  "first_name": "string",
  "last_name": "string",
  "email": "string",
  "phone": "string",
  "date_of_birth": "date",
  "gender": "string",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### Address Model

```python
{
  "id": "uuid",
  "address_type": "string",
  "street": "string",       # address_line1
  "line_2": "string",       # address_line2
  "city": "string",
  "state": "string",
  "zip": "string",
  "country": "string",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### CommunicationSettings Model

```python
{
  "id": "uuid",
  "email_provider": "string",
  "email_from_address": "string",
  "email_from_name": "string",
  "email_reply_to": "string",
  "smtp_host": "string",
  "smtp_port": "integer",
  "smtp_username": "string",
  "smtp_password_encrypted": "text",
  "sms_provider": "string",
  "sms_from_number": "string",
  "sms_api_key_encrypted": "text",
  "push_notifications_enabled": "boolean",
  "email_notifications_enabled": "boolean",
  "sms_notifications_enabled": "boolean",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

---

## Field Specifications

### Enum Values

#### preferred_contact_method
- `phone` - Contact by phone
- `email` - Contact by email
- `text` - Contact by text message

#### best_time_to_contact
- `morning` - Morning hours (8am-12pm)
- `afternoon` - Afternoon hours (12pm-5pm)
- `evening` - Evening hours (5pm-8pm)
- `anytime` - No preference
- `weekdays_only` - Weekdays only
- `weekends_only` - Weekends only

#### status (Inquiry Status)
- `new` - New inquiry, not yet reviewed
- `in_progress` - Currently being handled
- `responded` - Staff has responded to inquiry
- `closed` - Inquiry resolved and closed

---

## Testing Examples

### Test 1: Submit Public Contact Form

```bash
curl -X POST http://localhost:8001/api/contact/submit/ \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Test",
    "last_name": "User",
    "email": "test@example.com",
    "phone": "5551234567",
    "street": "123 Test St",
    "city": "Kansas City",
    "state": "MO",
    "zip": "64101",
    "preferred_contact_method": "email",
    "best_time_to_contact": "morning",
    "message": "Test inquiry message",
    "consent_given": true
  }'
```

### Test 2: Get Admin Token and List Inquiries

```bash
# Login as admin
TOKEN=$(curl -X POST http://localhost:8001/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@kcdreamcenter.org", "password": "admin123"}' \
  | jq -r '.access')

# List all inquiries
curl -X GET http://localhost:8001/api/contact/inquiries/ \
  -H "Authorization: Bearer $TOKEN"
```

### Test 3: Update Single Field (Status Only)

```bash
INQUIRY_ID="550e8400-e29b-41d4-a716-446655440000"

curl -X PATCH http://localhost:8001/api/contact/inquiries/$INQUIRY_ID/update/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "in_progress"}'
```

### Test 4: Update Single Field (Notes Only)

```bash
curl -X PATCH http://localhost:8001/api/contact/inquiries/$INQUIRY_ID/update/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"notes": "Customer called back, resolved issue"}'
```

### Test 5: Update Multiple Fields

```bash
curl -X PATCH http://localhost:8001/api/contact/inquiries/$INQUIRY_ID/update/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "responded",
    "notes": "Provided volunteer information and schedule"
  }'
```

### Test 6: Mark as Responded (Convenience Endpoint)

```bash
curl -X POST http://localhost:8001/api/contact/inquiries/$INQUIRY_ID/respond/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"notes": "Sent detailed email with program info"}'
```

### Test 7: Update Communication Settings (Single Field)

```bash
curl -X PATCH http://localhost:8001/api/contact/settings/update/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email_from_address": "newcontact@kcdreamcenter.org"}'
```

### Test 8: Update Communication Settings (Multiple Fields)

```bash
curl -X PATCH http://localhost:8001/api/contact/settings/update/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "smtp_host": "smtp.gmail.com",
    "smtp_port": 587,
    "smtp_username": "notifications@kcdreamcenter.org",
    "email_notifications_enabled": true
  }'
```

### Test 9: Filter Inquiries by Status

```bash
curl -X GET "http://localhost:8001/api/contact/inquiries/?status=new" \
  -H "Authorization: Bearer $TOKEN"
```

### Test 10: Delete Inquiry

```bash
curl -X DELETE http://localhost:8001/api/contact/inquiries/$INQUIRY_ID/delete/ \
  -H "Authorization: Bearer $TOKEN"
```

---

## Error Responses

### 400 Bad Request
Invalid input data or validation errors.

```json
{
  "status": ["Invalid status. Must be one of: new, in_progress, responded, closed"],
  "email_from_address": ["Enter a valid email address."]
}
```

### 401 Unauthorized
Missing or invalid JWT token.

```json
{
  "detail": "Authentication credentials were not provided."
}
```

### 403 Forbidden
User lacks required permissions (not admin).

```json
{
  "detail": "You do not have permission to perform this action."
}
```

### 404 Not Found
Resource not found.

```json
{
  "detail": "Not found."
}
```

### 500 Internal Server Error
Server-side error.

```json
{
  "error": "An error occurred while processing your request."
}
```

---

## Notes

1. **Partial Updates**: All PATCH endpoints support updating any single field or combination of fields independently.

2. **Public Endpoint**: The `/api/contact/submit/` endpoint is intentionally public (no authentication) to allow website visitors to submit contact forms.

3. **Email Notifications**: The submission endpoint automatically sends:
   - Notification email to configured admin addresses
   - Confirmation email to the submitter (if email provided)

4. **Cascade Deletion**: Deleting a contact inquiry will CASCADE delete associated person and address records.

5. **Settings Singleton**: The communication settings typically has only one record. The update endpoint will create one if none exists.

6. **Field Validation**: Enum fields (status, contact_method, etc.) are validated against allowed values.

7. **DateTime Format**: All datetime fields use ISO 8601 format: `YYYY-MM-DDTHH:MM:SSZ`

8. **UUID Format**: All IDs are UUID v4 format.
