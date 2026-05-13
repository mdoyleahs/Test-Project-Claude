# Waivers API Documentation

**Version:** 2.0
**Last Updated:** 2025-10-16

---

## Table of Contents
1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Waiver Template Endpoints](#waiver-template-endpoints)
4. [Waiver Template Field Endpoints](#waiver-template-field-endpoints)
5. [Waiver Submission Endpoints](#waiver-submission-endpoints)
6. [Waiver Settings Endpoints](#waiver-settings-endpoints)
7. [Data Models](#data-models)
8. [Field Specifications](#field-specifications)
9. [Testing Examples](#testing-examples)
10. [Error Responses](#error-responses)
11. [Important Notes](#important-notes)
12. [Changelog](#changelog)

---

## Overview

The Waivers API provides endpoints for managing digital waiver templates, fillable PDF fields, submissions, and settings. It supports:

- **Waiver Templates**: Create and manage waiver templates with version control and PDF document references
- **Waiver Template Fields**: Define fillable form fields within PDF waiver templates with positioning and auto-fill capabilities
- **Waiver Submissions**: Submit signed waivers with legal compliance tracking (IP address, user agent)
- **Waiver Settings**: Configure global waiver expiration and reminder settings
- **User Waivers**: View all waivers for a specific user

**Key Features:**
- Full field-level granularity with PATCH support
- Version control for waiver templates
- PDF form field management with positioning and auto-fill
- Document reference support for waiver templates
- Legal compliance tracking (IP address, user agent, timestamps)
- Automatic expiration calculation based on settings
- Support for adult and minor waivers
- Household member waivers for families

**Base URL:** `http://localhost:8001/api/waivers/`

---

## Authentication

All endpoints require JWT authentication unless otherwise noted.

**Headers:**
```
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Get JWT Token:**
```bash
curl -X POST http://localhost:8001/api/auth/token/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "yourpassword"
  }'
```

**Response:**
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

---

## Waiver Template Endpoints

### 1. List Waiver Templates

**Endpoint:** `GET /api/waivers/templates/`  
**Permission:** Authenticated users  
**Description:** Get all waiver templates with optional filtering

**Query Parameters:**
- `waiver_type` (optional): Filter by type (`adult` or `minor`)
- `is_active` (optional): Filter by active status (`true` or `false`)

**Example Request:**
```bash
curl -X GET "http://localhost:8001/api/waivers/templates/?waiver_type=adult&is_active=true" \
  -H "Authorization: Bearer <access_token>"
```

**Example Response:**
```json
[
  {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "waiver_type": "adult",
    "title": "Adult Volunteer Waiver 2024",
    "version": 2,
    "is_active": true,
    "effective_date": "2024-01-01",
    "created_by_name": "John Admin",
    "created_at": "2024-01-01T10:00:00Z",
    "submission_count": 45
  }
]
```

---

### 2. Get Waiver Template Details

**Endpoint:** `GET /api/waivers/templates/<template_id>/`  
**Permission:** Authenticated users  
**Description:** Get full details of a specific waiver template

**Example Request:**
```bash
curl -X GET http://localhost:8001/api/waivers/templates/123e4567-e89b-12d3-a456-426614174000/ \
  -H "Authorization: Bearer <access_token>"
```

**Example Response:**
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "waiver_type": "adult",
  "title": "Adult Volunteer Waiver 2024",
  "content": "<h1>Volunteer Waiver</h1><p>I hereby agree to...</p>",
  "version": 2,
  "is_active": true,
  "effective_date": "2024-01-01",
  "created_by": "456e4567-e89b-12d3-a456-426614174001",
  "created_by_name": "John Admin",
  "updated_by": "456e4567-e89b-12d3-a456-426614174001",
  "updated_by_name": "John Admin",
  "created_at": "2024-01-01T10:00:00Z",
  "updated_at": "2024-01-15T14:30:00Z",
  "submission_count": 45
}
```

---

### 3. Create Waiver Template

**Endpoint:** `POST /api/waivers/templates/create/`  
**Permission:** Admin users only  
**Description:** Create a new waiver template

**Request Body:**
```json
{
  "waiver_type": "adult",
  "title": "Adult Volunteer Waiver 2025",
  "content": "<h1>Volunteer Waiver</h1><p>I hereby agree to...</p>",
  "version": 3,
  "is_active": false,
  "effective_date": "2025-01-01",
  "created_by": "456e4567-e89b-12d3-a456-426614174001",
  "updated_by": "456e4567-e89b-12d3-a456-426614174001"
}
```

**Required Fields:**
- `waiver_type`: Must be `adult` or `minor`
- `title`: Template title
- `content`: HTML/text content of the waiver
- `effective_date`: Date when template becomes effective

**Example Request:**
```bash
curl -X POST http://localhost:8001/api/waivers/templates/create/ \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "waiver_type": "adult",
    "title": "Adult Volunteer Waiver 2025",
    "content": "<h1>Volunteer Waiver</h1><p>I hereby agree to...</p>",
    "version": 3,
    "is_active": false,
    "effective_date": "2025-01-01",
    "created_by": "456e4567-e89b-12d3-a456-426614174001"
  }'
```

---

### 4. Update Waiver Template (Partial)

**Endpoint:** `PATCH /api/waivers/templates/<template_id>/update/`  
**Permission:** Admin users only  
**Description:** Update any field(s) of a waiver template

**Supports Partial Updates:** ✅ Yes (using `partial=True`)

**Modifiable Fields:**
- `title`: Template title
- `content`: HTML/text content
- `version`: Version number
- `is_active`: Active status
- `effective_date`: Effective date
- `updated_by`: User making the update

**Read-Only Fields:**
- `id`: System-generated UUID
- `waiver_type`: Cannot change after creation
- `created_by`: Original creator
- `created_at`: Creation timestamp
- `updated_at`: Auto-updated timestamp

**Example 1: Update only title**
```bash
curl -X PATCH http://localhost:8001/api/waivers/templates/123e4567-e89b-12d3-a456-426614174000/update/ \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Volunteer Waiver 2025"
  }'
```

**Example 2: Activate template**
```bash
curl -X PATCH http://localhost:8001/api/waivers/templates/123e4567-e89b-12d3-a456-426614174000/update/ \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "is_active": true
  }'
```

**Example 3: Update multiple fields**
```bash
curl -X PATCH http://localhost:8001/api/waivers/templates/123e4567-e89b-12d3-a456-426614174000/update/ \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Adult Volunteer Waiver v3",
    "version": 3,
    "is_active": true,
    "updated_by": "456e4567-e89b-12d3-a456-426614174001"
  }'
```

---

## Waiver Template Field Endpoints

### 5. List Waiver Template Fields

**Endpoint:** `GET /api/waivers/template-fields/`
**Permission:** Authenticated users
**Description:** Get all waiver template fields with optional filtering

**Query Parameters:**
- `template_id` (optional): Filter by template UUID

**Example Request:**
```bash
curl -X GET "http://localhost:8001/api/waivers/template-fields/?template_id=123e4567-e89b-12d3-a456-426614174000" \
  -H "Authorization: Bearer <access_token>"
```

**Example Response:**
```json
[
  {
    "id": "abc12345-e89b-12d3-a456-426614174000",
    "template": "123e4567-e89b-12d3-a456-426614174000",
    "template_title": "Adult Volunteer Waiver 2024",
    "field_name": "participant_full_name",
    "field_label": "Full Name",
    "field_type": "text",
    "page_number": 1,
    "required": true,
    "assigned_to": "user",
    "created_at": "2024-10-16T10:00:00Z"
  }
]
```

---

### 6. Get Waiver Template Field Details

**Endpoint:** `GET /api/waivers/template-fields/<field_id>/`
**Permission:** Authenticated users
**Description:** Get full details of a specific waiver template field

**Example Request:**
```bash
curl -X GET http://localhost:8001/api/waivers/template-fields/abc12345-e89b-12d3-a456-426614174000/ \
  -H "Authorization: Bearer <access_token>"
```

**Example Response:**
```json
{
  "id": "abc12345-e89b-12d3-a456-426614174000",
  "template": "123e4567-e89b-12d3-a456-426614174000",
  "template_title": "Adult Volunteer Waiver 2024",
  "field_name": "participant_full_name",
  "field_label": "Full Name",
  "field_type": "text",
  "page_number": 1,
  "x_position": "50.00",
  "y_position": "100.00",
  "width": "200.00",
  "height": "30.00",
  "required": true,
  "autofill_key": "full_name",
  "assigned_to": "user",
  "created_by": "456e4567-e89b-12d3-a456-426614174001",
  "created_by_name": "John Admin",
  "updated_by": "456e4567-e89b-12d3-a456-426614174001",
  "updated_by_name": "John Admin",
  "created_at": "2024-10-16T10:00:00Z",
  "updated_at": "2024-10-16T10:30:00Z"
}
```

---

### 7. Create Waiver Template Field

**Endpoint:** `POST /api/waivers/template-fields/create/`
**Permission:** Admin users only
**Description:** Create a new waiver template field

**Request Body:**
```json
{
  "template": "123e4567-e89b-12d3-a456-426614174000",
  "field_name": "participant_signature",
  "field_label": "Participant Signature",
  "field_type": "signature",
  "page_number": 2,
  "x_position": 50.00,
  "y_position": 500.00,
  "width": 300.00,
  "height": 100.00,
  "required": true,
  "autofill_key": null,
  "assigned_to": "user",
  "created_by": "456e4567-e89b-12d3-a456-426614174001",
  "updated_by": "456e4567-e89b-12d3-a456-426614174001"
}
```

**Required Fields:**
- `template`: UUID of waiver template
- `field_name`: Internal identifier for the field
- `field_label`: Display label shown to user
- `field_type`: Must be one of: `text`, `signature`, `date`, `checkbox`, `textarea`, `select`, `radio`
- `page_number`: PDF page number (default: 1)
- `x_position`: X coordinate on page
- `y_position`: Y coordinate on page

**Optional Fields:**
- `width`: Field width in points
- `height`: Field height in points
- `required`: Whether field is required (default: false)
- `autofill_key`: Key for auto-filling from user data (e.g., 'first_name', 'email')
- `assigned_to`: Who fills this field: `user`, `minor`, or `parent`

**Example Request:**
```bash
curl -X POST http://localhost:8001/api/waivers/template-fields/create/ \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "template": "123e4567-e89b-12d3-a456-426614174000",
    "field_name": "participant_signature",
    "field_label": "Participant Signature",
    "field_type": "signature",
    "page_number": 2,
    "x_position": 50.00,
    "y_position": 500.00,
    "width": 300.00,
    "height": 100.00,
    "required": true,
    "assigned_to": "user",
    "created_by": "456e4567-e89b-12d3-a456-426614174001"
  }'
```

---

### 8. Update Waiver Template Field (Partial)

**Endpoint:** `PATCH /api/waivers/template-fields/<field_id>/update/`
**Permission:** Admin users only
**Description:** Update any field(s) of a waiver template field

**Supports Partial Updates:** ✅ Yes (using `partial=True`)

**Modifiable Fields:**
- `field_name`: Internal identifier
- `field_label`: Display label
- `field_type`: Type of field (text, signature, date, checkbox, textarea, select, radio)
- `page_number`: PDF page number
- `x_position`: X coordinate on page
- `y_position`: Y coordinate on page
- `width`: Field width
- `height`: Field height
- `required`: Whether field is required
- `autofill_key`: Key for auto-filling
- `assigned_to`: Who fills this field (user, minor, parent)
- `updated_by`: User making the update

**Read-Only Fields:**
- `id`: System-generated UUID
- `template`: Cannot change template after creation
- `created_by`: Original creator
- `created_at`: Creation timestamp
- `updated_at`: Auto-updated timestamp

**Example 1: Update field position**
```bash
curl -X PATCH http://localhost:8001/api/waivers/template-fields/abc12345-e89b-12d3-a456-426614174000/update/ \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "x_position": 75.00,
    "y_position": 525.00
  }'
```

**Example 2: Update field label only**
```bash
curl -X PATCH http://localhost:8001/api/waivers/template-fields/abc12345-e89b-12d3-a456-426614174000/update/ \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "field_label": "Participant Legal Signature"
  }'
```

**Example 3: Make field required**
```bash
curl -X PATCH http://localhost:8001/api/waivers/template-fields/abc12345-e89b-12d3-a456-426614174000/update/ \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "required": true
  }'
```

---

### 9. Delete Waiver Template Field

**Endpoint:** `DELETE /api/waivers/template-fields/<field_id>/delete/`
**Permission:** Admin users only
**Description:** Delete a waiver template field

**Example Request:**
```bash
curl -X DELETE http://localhost:8001/api/waivers/template-fields/abc12345-e89b-12d3-a456-426614174000/delete/ \
  -H "Authorization: Bearer <access_token>"
```

**Example Response:**
```json
{
  "message": "Waiver template field deleted successfully"
}
```

**Response Status:** `204 No Content`

---

### 10. Get Template Fields

**Endpoint:** `GET /api/waivers/templates/<template_id>/fields/`
**Permission:** Authenticated users
**Description:** Get all fields for a specific waiver template, ordered by page and position

**Example Request:**
```bash
curl -X GET http://localhost:8001/api/waivers/templates/123e4567-e89b-12d3-a456-426614174000/fields/ \
  -H "Authorization: Bearer <access_token>"
```

**Example Response:**
```json
[
  {
    "id": "abc12345-e89b-12d3-a456-426614174000",
    "template": "123e4567-e89b-12d3-a456-426614174000",
    "template_title": "Adult Volunteer Waiver 2024",
    "field_name": "participant_full_name",
    "field_label": "Full Name",
    "field_type": "text",
    "page_number": 1,
    "required": true,
    "assigned_to": "user",
    "created_at": "2024-10-16T10:00:00Z"
  },
  {
    "id": "def67890-e89b-12d3-a456-426614174001",
    "template": "123e4567-e89b-12d3-a456-426614174000",
    "template_title": "Adult Volunteer Waiver 2024",
    "field_name": "participant_signature",
    "field_label": "Participant Signature",
    "field_type": "signature",
    "page_number": 2,
    "required": true,
    "assigned_to": "user",
    "created_at": "2024-10-16T10:05:00Z"
  }
]
```

---

## Waiver Submission Endpoints

### 11. Submit Waiver

**Endpoint:** `POST /api/waivers/submit/`  
**Permission:** Authenticated users  
**Description:** Submit a signed waiver (captures IP address and user agent for legal compliance)

**Request Body:**
```json
{
  "template": "123e4567-e89b-12d3-a456-426614174000",
  "user": "456e4567-e89b-12d3-a456-426614174001",
  "household_member": null,
  "signed_pdf_url": "https://storage.azure.com/waivers/signed_waiver_123.pdf",
  "signature_image_url": "https://storage.azure.com/waivers/signature_123.png",
  "signature_data": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA..."
}
```

**Required Fields:**
- `template`: UUID of waiver template
- `user`: UUID of user signing the waiver
- `signed_pdf_url`: URL to signed PDF document

**Optional Fields:**
- `household_member`: UUID of household member (for minor waivers)
- `signature_image_url`: URL to signature image
- `signature_data`: Base64-encoded signature data
- `expires_at`: Custom expiration date (defaults to settings)

**Auto-Captured Fields:**
- `ip_address`: Automatically captured from request
- `user_agent`: Automatically captured from request
- `expires_at`: Calculated from waiver settings if not provided

**Example Request:**
```bash
curl -X POST http://localhost:8001/api/waivers/submit/ \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "template": "123e4567-e89b-12d3-a456-426614174000",
    "user": "456e4567-e89b-12d3-a456-426614174001",
    "signed_pdf_url": "https://storage.azure.com/waivers/signed_waiver_123.pdf",
    "signature_image_url": "https://storage.azure.com/waivers/signature_123.png",
    "signature_data": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA..."
  }'
```

**Example Response:**
```json
{
  "id": "789e4567-e89b-12d3-a456-426614174002",
  "template": "123e4567-e89b-12d3-a456-426614174000",
  "template_title": "Adult Volunteer Waiver 2024",
  "template_type": "adult",
  "user": "456e4567-e89b-12d3-a456-426614174001",
  "user_name": "Jane Doe",
  "household_member": null,
  "household_member_name": null,
  "signed_pdf_url": "https://storage.azure.com/waivers/signed_waiver_123.pdf",
  "signature_image_url": "https://storage.azure.com/waivers/signature_123.png",
  "signature_data": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA...",
  "signed_at": "2024-10-13T15:30:00Z",
  "expires_at": "2025-10-13T15:30:00Z",
  "is_expired": false,
  "ip_address": "192.168.1.100",
  "user_agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)...",
  "created_at": "2024-10-13T15:30:00Z"
}
```

---

### 12. List Waiver Submissions

**Endpoint:** `GET /api/waivers/submissions/`  
**Permission:** Admin users only  
**Description:** Get all waiver submissions with optional filtering

**Query Parameters:**
- `template_id` (optional): Filter by template UUID
- `user_id` (optional): Filter by user UUID
- `is_expired` (optional): Filter by expiration status (`true` or `false`)

**Example Request:**
```bash
curl -X GET "http://localhost:8001/api/waivers/submissions/?is_expired=false" \
  -H "Authorization: Bearer <access_token>"
```

**Example Response:**
```json
[
  {
    "id": "789e4567-e89b-12d3-a456-426614174002",
    "template_title": "Adult Volunteer Waiver 2024",
    "template_type": "adult",
    "user": "456e4567-e89b-12d3-a456-426614174001",
    "user_name": "Jane Doe",
    "household_member": null,
    "household_member_name": null,
    "signed_at": "2024-10-13T15:30:00Z",
    "expires_at": "2025-10-13T15:30:00Z",
    "is_expired": false,
    "created_at": "2024-10-13T15:30:00Z"
  }
]
```

---

### 13. Get Waiver Submission Details

**Endpoint:** `GET /api/waivers/submissions/<submission_id>/`  
**Permission:** Authenticated users (own submissions) or Admin  
**Description:** Get full details of a specific waiver submission

**Example Request:**
```bash
curl -X GET http://localhost:8001/api/waivers/submissions/789e4567-e89b-12d3-a456-426614174002/ \
  -H "Authorization: Bearer <access_token>"
```

**Example Response:**
```json
{
  "id": "789e4567-e89b-12d3-a456-426614174002",
  "template": "123e4567-e89b-12d3-a456-426614174000",
  "template_title": "Adult Volunteer Waiver 2024",
  "template_type": "adult",
  "user": "456e4567-e89b-12d3-a456-426614174001",
  "user_name": "Jane Doe",
  "household_member": null,
  "household_member_name": null,
  "signed_pdf_url": "https://storage.azure.com/waivers/signed_waiver_123.pdf",
  "signature_image_url": "https://storage.azure.com/waivers/signature_123.png",
  "signature_data": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA...",
  "signed_at": "2024-10-13T15:30:00Z",
  "expires_at": "2025-10-13T15:30:00Z",
  "is_expired": false,
  "ip_address": "192.168.1.100",
  "user_agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)...",
  "created_at": "2024-10-13T15:30:00Z"
}
```

---

### 14. Update Waiver Submission (Partial)

**Endpoint:** `PATCH /api/waivers/submissions/<submission_id>/update/`  
**Permission:** Admin users only  
**Description:** Update administrative fields of a waiver submission

**Supports Partial Updates:** ✅ Yes (using `partial=True`)

**Modifiable Fields (Admin Only):**
- `is_expired`: Manually mark as expired
- `expires_at`: Update expiration date

**Read-Only Fields (Legal Compliance):**
- `id`: System-generated UUID
- `template`: Cannot change template after submission
- `user`: Cannot change user after submission
- `household_member`: Cannot change household member
- `signed_pdf_url`: Immutable signed document
- `signature_image_url`: Immutable signature image
- `signature_data`: Immutable signature data
- `signed_at`: Original signature timestamp
- `ip_address`: Immutable for legal compliance
- `user_agent`: Immutable for legal compliance
- `created_at`: Creation timestamp

**Example 1: Mark waiver as expired**
```bash
curl -X PATCH http://localhost:8001/api/waivers/submissions/789e4567-e89b-12d3-a456-426614174002/update/ \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "is_expired": true
  }'
```

**Example 2: Extend expiration date**
```bash
curl -X PATCH http://localhost:8001/api/waivers/submissions/789e4567-e89b-12d3-a456-426614174002/update/ \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "expires_at": "2026-10-13T15:30:00Z"
  }'
```

---

### 15. Get User Waivers

**Endpoint:** `GET /api/waivers/user/<user_id>/waivers/`  
**Permission:** Authenticated users (own waivers) or Admin  
**Description:** Get all waivers for a specific user

**Example Request:**
```bash
curl -X GET http://localhost:8001/api/waivers/user/456e4567-e89b-12d3-a456-426614174001/waivers/ \
  -H "Authorization: Bearer <access_token>"
```

**Example Response:**
```json
[
  {
    "id": "789e4567-e89b-12d3-a456-426614174002",
    "template_title": "Adult Volunteer Waiver 2024",
    "template_type": "adult",
    "user": "456e4567-e89b-12d3-a456-426614174001",
    "user_name": "Jane Doe",
    "household_member": null,
    "household_member_name": null,
    "signed_at": "2024-10-13T15:30:00Z",
    "expires_at": "2025-10-13T15:30:00Z",
    "is_expired": false,
    "created_at": "2024-10-13T15:30:00Z"
  }
]
```

---

## Waiver Settings Endpoints

### 16. Get Waiver Settings

**Endpoint:** `GET /api/waivers/settings/`  
**Permission:** Authenticated users  
**Description:** Get global waiver settings

**Example Request:**
```bash
curl -X GET http://localhost:8001/api/waivers/settings/ \
  -H "Authorization: Bearer <access_token>"
```

**Example Response:**
```json
{
  "id": "999e4567-e89b-12d3-a456-426614174003",
  "waiver_expiration_days": 365,
  "send_expiration_reminder": true,
  "reminder_days_before_expiration": 30,
  "updated_by": "456e4567-e89b-12d3-a456-426614174001",
  "updated_by_name": "John Admin",
  "updated_at": "2024-10-01T10:00:00Z"
}
```

---

### 17. Update Waiver Settings (Partial)

**Endpoint:** `PATCH /api/waivers/settings/update/`  
**Permission:** Admin users only  
**Description:** Update any field(s) of waiver settings

**Supports Partial Updates:** ✅ Yes (using `partial=True`)

**Modifiable Fields:**
- `waiver_expiration_days`: Number of days until waiver expires (minimum: 1)
- `send_expiration_reminder`: Whether to send expiration reminders
- `reminder_days_before_expiration`: Days before expiration to send reminder (minimum: 0)
- `updated_by`: User making the update

**Read-Only Fields:**
- `id`: System-generated UUID
- `updated_at`: Auto-updated timestamp

**Example 1: Update expiration days**
```bash
curl -X PATCH http://localhost:8001/api/waivers/settings/update/ \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "waiver_expiration_days": 730
  }'
```

**Example 2: Disable expiration reminders**
```bash
curl -X PATCH http://localhost:8001/api/waivers/settings/update/ \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "send_expiration_reminder": false
  }'
```

**Example 3: Update reminder timing**
```bash
curl -X PATCH http://localhost:8001/api/waivers/settings/update/ \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "reminder_days_before_expiration": 60
  }'
```

---

## Data Models

### WaiverTemplate

```typescript
interface WaiverTemplate {
  id: string;                      // UUID
  waiver_type: 'adult' | 'minor';  // Type of waiver
  title: string;                   // Template title
  content: string;                 // HTML/text content
  document: string | null;         // UUID of PDF document (optional)
  version: number;                 // Version number
  is_active: boolean;              // Active status
  effective_date: string;          // ISO 8601 date (YYYY-MM-DD)
  created_by: string;              // UUID of creator
  created_by_name: string;         // Computed field
  updated_by: string;              // UUID of updater
  updated_by_name: string;         // Computed field
  created_at: string;              // ISO 8601 datetime
  updated_at: string;              // ISO 8601 datetime
  submission_count: number;        // Computed field
  field_count: number;             // Computed field
}
```

### WaiverSubmission

```typescript
interface WaiverSubmission {
  id: string;                      // UUID
  template: string;                // UUID of template
  template_title: string;          // Computed field
  template_type: string;           // Computed field
  user: string;                    // UUID of user
  user_name: string;               // Computed field
  household_member: string | null; // UUID of household member (optional)
  household_member_name: string | null; // Computed field
  signed_pdf_url: string;          // URL to signed PDF
  signature_image_url: string;     // URL to signature image (optional)
  signature_data: string;          // Base64 signature data (optional)
  signed_at: string;               // ISO 8601 datetime
  expires_at: string;              // ISO 8601 datetime
  is_expired: boolean;             // Expiration status
  ip_address: string;              // IPv4/IPv6 address (legal compliance)
  user_agent: string;              // Browser user agent (legal compliance)
  created_at: string;              // ISO 8601 datetime
}
```

### WaiverTemplateField

```typescript
interface WaiverTemplateField {
  id: string;                      // UUID
  template: string;                // UUID of waiver template
  template_title: string;          // Computed field
  field_name: string;              // Internal identifier (e.g., 'participant_name')
  field_label: string;             // Display label (e.g., 'Full Name')
  field_type: string;              // Type: text, signature, date, checkbox, textarea, select, radio
  page_number: number;             // PDF page number (default: 1)
  x_position: string;              // X coordinate (decimal string)
  y_position: string;              // Y coordinate (decimal string)
  width: string | null;            // Field width (decimal string, optional)
  height: string | null;           // Field height (decimal string, optional)
  required: boolean;               // Whether field is required
  autofill_key: string | null;     // Auto-fill key (e.g., 'first_name', 'email')
  assigned_to: string | null;      // Who fills field: 'user', 'minor', 'parent'
  created_by: string;              // UUID of creator
  created_by_name: string;         // Computed field
  updated_by: string;              // UUID of updater
  updated_by_name: string;         // Computed field
  created_at: string;              // ISO 8601 datetime
  updated_at: string;              // ISO 8601 datetime
}
```

### WaiverSettings

```typescript
interface WaiverSettings {
  id: string;                            // UUID
  waiver_expiration_days: number;        // Days until expiration
  send_expiration_reminder: boolean;     // Send reminders flag
  reminder_days_before_expiration: number; // Days before to remind
  updated_by: string;                    // UUID of updater
  updated_by_name: string;               // Computed field
  updated_at: string;                    // ISO 8601 datetime
}
```

---

## Field Specifications

### Waiver Template Fields

| Field | Type | Modifiable | Required | Notes |
|-------|------|-----------|----------|-------|
| `id` | UUID | ❌ No | Auto | System-generated |
| `waiver_type` | String | ❌ No | Yes | `adult` or `minor` only |
| `title` | String | ✅ Yes | Yes | Max 255 characters |
| `content` | Text | ✅ Yes | Yes | HTML or plain text |
| `document` | UUID | ✅ Yes | No | Reference to PDF document |
| `version` | Integer | ✅ Yes | No | Defaults to 1 |
| `is_active` | Boolean | ✅ Yes | No | Defaults to false |
| `effective_date` | Date | ✅ Yes | Yes | ISO 8601 format |
| `created_by` | UUID | ❌ No | No | Set on creation |
| `updated_by` | UUID | ✅ Yes | No | User making update |
| `created_at` | DateTime | ❌ No | Auto | Auto timestamp |
| `updated_at` | DateTime | ❌ No | Auto | Auto timestamp |
| `submission_count` | Integer | ❌ No | Computed | Number of submissions |
| `field_count` | Integer | ❌ No | Computed | Number of template fields |

### Waiver Submission Fields

| Field | Type | Modifiable | Required | Notes |
|-------|------|-----------|----------|-------|
| `id` | UUID | ❌ No | Auto | System-generated |
| `template` | UUID | ❌ No | Yes | Waiver template reference |
| `user` | UUID | ❌ No | Yes | User signing waiver |
| `household_member` | UUID | ❌ No | No | For minor waivers |
| `signed_pdf_url` | String | ❌ No | Yes | Max 500 characters |
| `signature_image_url` | String | ❌ No | No | Max 500 characters |
| `signature_data` | Text | ❌ No | No | Base64 encoded |
| `signed_at` | DateTime | ❌ No | Auto | Auto timestamp |
| `expires_at` | DateTime | ✅ Yes | Auto | Calculated or custom |
| `is_expired` | Boolean | ✅ Yes | Auto | Admin can override |
| `ip_address` | IP | ❌ No | Auto | Legal compliance |
| `user_agent` | Text | ❌ No | Auto | Legal compliance |
| `created_at` | DateTime | ❌ No | Auto | Auto timestamp |

### Waiver Template Field Fields

| Field | Type | Modifiable | Required | Notes |
|-------|------|-----------|----------|-------|
| `id` | UUID | ❌ No | Auto | System-generated |
| `template` | UUID | ❌ No | Yes | Waiver template reference |
| `field_name` | String | ✅ Yes | Yes | Internal identifier, max 255 chars |
| `field_label` | String | ✅ Yes | Yes | Display label, max 255 chars |
| `field_type` | String | ✅ Yes | Yes | text, signature, date, checkbox, textarea, select, radio |
| `page_number` | Integer | ✅ Yes | Yes | PDF page number (default 1) |
| `x_position` | Decimal | ✅ Yes | Yes | X coordinate on page |
| `y_position` | Decimal | ✅ Yes | Yes | Y coordinate on page |
| `width` | Decimal | ✅ Yes | No | Field width in points |
| `height` | Decimal | ✅ Yes | No | Field height in points |
| `required` | Boolean | ✅ Yes | No | Defaults to false |
| `autofill_key` | String | ✅ Yes | No | Key for auto-filling, max 100 chars |
| `assigned_to` | String | ✅ Yes | No | user, minor, or parent |
| `created_by` | UUID | ❌ No | No | Set on creation |
| `updated_by` | UUID | ✅ Yes | No | User making update |
| `created_at` | DateTime | ❌ No | Auto | Auto timestamp |
| `updated_at` | DateTime | ❌ No | Auto | Auto timestamp |

### Waiver Settings Fields

| Field | Type | Modifiable | Required | Notes |
|-------|------|-----------|----------|-------|
| `id` | UUID | ❌ No | Auto | System-generated |
| `waiver_expiration_days` | Integer | ✅ Yes | No | Defaults to 365, minimum 1 |
| `send_expiration_reminder` | Boolean | ✅ Yes | No | Defaults to true |
| `reminder_days_before_expiration` | Integer | ✅ Yes | No | Defaults to 30, minimum 0 |
| `updated_by` | UUID | ✅ Yes | No | User making update |
| `updated_at` | DateTime | ❌ No | Auto | Auto timestamp |

---

## Testing Examples

### Test 1: Create Adult Waiver Template

```bash
# Get JWT token
TOKEN=$(curl -X POST http://localhost:8001/api/auth/token/ \
  -H "Content-Type: application/json" \
  -d '{"email": "testadmin@test.com", "password": "testpass123"}' \
  | jq -r '.access')

# Create template
curl -X POST http://localhost:8001/api/waivers/templates/create/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "waiver_type": "adult",
    "title": "Adult Volunteer Waiver 2025",
    "content": "<h1>Volunteer Waiver</h1><p>I hereby agree to release and hold harmless...</p>",
    "version": 1,
    "is_active": true,
    "effective_date": "2025-01-01"
  }'
```

### Test 2: Update Template Title Only

```bash
# Get template ID from previous response
TEMPLATE_ID="<template_id_from_response>"

# Update only title (single field update)
curl -X PATCH http://localhost:8001/api/waivers/templates/$TEMPLATE_ID/update/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Adult Volunteer Waiver 2025"
  }'
```

### Test 3: Activate Template

```bash
# Update only is_active field
curl -X PATCH http://localhost:8001/api/waivers/templates/$TEMPLATE_ID/update/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "is_active": true
  }'
```

### Test 4: Submit Waiver

```bash
# Get user ID (replace with actual user ID)
USER_ID="<your_user_id>"

# Submit waiver
curl -X POST http://localhost:8001/api/waivers/submit/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "template": "'$TEMPLATE_ID'",
    "user": "'$USER_ID'",
    "signed_pdf_url": "https://storage.azure.com/waivers/test_waiver.pdf",
    "signature_image_url": "https://storage.azure.com/waivers/test_signature.png"
  }'
```

### Test 5: List Active Templates

```bash
# Filter by active templates
curl -X GET "http://localhost:8001/api/waivers/templates/?is_active=true" \
  -H "Authorization: Bearer $TOKEN"
```

### Test 6: List User Waivers

```bash
# Get all waivers for a user
curl -X GET http://localhost:8001/api/waivers/user/$USER_ID/waivers/ \
  -H "Authorization: Bearer $TOKEN"
```

### Test 7: Update Waiver Settings

```bash
# Update expiration days only
curl -X PATCH http://localhost:8001/api/waivers/settings/update/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "waiver_expiration_days": 730
  }'
```

### Test 8: Extend Waiver Expiration

```bash
# Get submission ID from previous response
SUBMISSION_ID="<submission_id_from_response>"

# Extend expiration date
curl -X PATCH http://localhost:8001/api/waivers/submissions/$SUBMISSION_ID/update/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "expires_at": "2026-10-13T15:30:00Z"
  }'
```

### Test 9: Mark Waiver as Expired

```bash
# Manually expire a waiver
curl -X PATCH http://localhost:8001/api/waivers/submissions/$SUBMISSION_ID/update/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "is_expired": true
  }'
```

### Test 10: Filter Expired Waivers

```bash
# Get all expired waivers
curl -X GET "http://localhost:8001/api/waivers/submissions/?is_expired=true" \
  -H "Authorization: Bearer $TOKEN"
```

---

## Error Responses

### 400 Bad Request

**Cause:** Invalid input data or validation error

```json
{
  "waiver_type": ["Invalid waiver_type. Must be one of: adult, minor"]
}
```

### 401 Unauthorized

**Cause:** Missing or invalid JWT token

```json
{
  "detail": "Authentication credentials were not provided."
}
```

### 403 Forbidden

**Cause:** Insufficient permissions

```json
{
  "error": "You do not have permission to view this waiver submission"
}
```

### 404 Not Found

**Cause:** Resource not found

```json
{
  "detail": "Not found."
}
```

---

## Important Notes

### 1. Field-Level Granularity
All PATCH endpoints use `partial=True` in serializers, enabling updates to:
- Single field only
- Multiple fields simultaneously
- Any combination of modifiable fields

### 2. Legal Compliance
Waiver submissions automatically capture:
- **IP Address**: From request headers (`X-Forwarded-For` or `REMOTE_ADDR`)
- **User Agent**: Browser/client identification
- **Timestamps**: Immutable `signed_at` timestamp

These fields are **read-only** after creation to preserve legal integrity.

### 3. Immutable Signature Data
Once a waiver is submitted, the following fields cannot be modified:
- `signed_pdf_url`
- `signature_image_url`
- `signature_data`
- `ip_address`
- `user_agent`
- `signed_at`

### 4. Expiration Calculation
- Default expiration is calculated from `waiver_expiration_days` in settings
- Can be overridden by providing custom `expires_at` on submission
- Admins can manually update `expires_at` or `is_expired` after submission

### 5. Version Control
- Each waiver template has a `version` number
- Unique constraint on (`waiver_type`, `version`)
- Only one template per type should be active at a time

### 6. Waiver Types
Two types supported:
- **adult**: For participants 18+ years
- **minor**: For participants under 18 (requires `household_member`)

### 7. Household Members
- Minor waivers should include `household_member` reference
- Links waiver to a specific child in family
- Adult waivers typically have `household_member` as `null`

### 8. Permission Levels
- **Admin**: Full access to all endpoints
- **Authenticated Users**: Can submit waivers and view their own
- **Public**: No access to waiver endpoints

### 9. Template Activation
- Set `is_active: true` to make template available for use
- Deactivate old versions when activating new ones
- Filter templates by `is_active=true` to get current versions

### 10. Settings Singleton
- Waiver settings is a singleton (only one record)
- Use `WaiverSettings.objects.first()` to retrieve
- Configure global expiration and reminder behavior

---

## Changelog

### Version 2.0 (2025-10-16)
- **NEW**: Waiver Template Fields system for PDF form field management
  - Create, read, update, and delete fillable PDF form fields
  - Field positioning with x/y coordinates and dimensions
  - Auto-fill capabilities with user data mapping
  - Assignee support (user, minor, parent)
  - Field types: text, signature, date, checkbox, textarea, select, radio
- **NEW**: Template field endpoints:
  - `GET /api/waivers/template-fields/` - List all template fields
  - `GET /api/waivers/template-fields/<field_id>/` - Get field details
  - `POST /api/waivers/template-fields/create/` - Create new field
  - `PATCH /api/waivers/template-fields/<field_id>/update/` - Update field
  - `DELETE /api/waivers/template-fields/<field_id>/delete/` - Delete field
  - `GET /api/waivers/templates/<template_id>/fields/` - Get all fields for template
- **ENHANCED**: Waiver Template model
  - Added `document` field for PDF document references
  - Added `field_count` computed field for number of template fields
- **DOCUMENTATION**: Complete field specifications for WaiverTemplateField
- **DOCUMENTATION**: Updated all endpoint numbering to accommodate new field endpoints

### Version 1.0 (2025-10-13)
- Initial API implementation
- Waiver templates with version control
- Waiver submissions with legal compliance tracking
- Global waiver settings management
- Full field-level granularity with PATCH support
- User waiver history endpoint
- IP address and user agent capture
- Automatic expiration calculation

---

**End of Documentation**
