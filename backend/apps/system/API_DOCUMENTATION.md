# System Administration API Documentation

**Base URL**: `/api/system/`
**Authentication**: JWT Bearer Token (Admin/Superuser only)
**All endpoints require `IsAuthenticated` and `IsAdminUser` permissions**

---

## Table of Contents
1. [Organization Settings](#organization-settings)
2. [Communication Settings](#communication-settings)
3. [Integrations](#integrations)
4. [Audit Logs](#audit-logs)
5. [System Stats](#system-stats)

---

## Organization Settings

### Get Organization Settings
Retrieve the organization's settings (single record).

**Endpoint**: `GET /api/system/settings/`

**Response**: `200 OK`
```json
{
  "id": "uuid",
  "name": "KC Dream Center",
  "logo_id": "uuid | null",
  "primary_color": "#hexcolor | null",
  "secondary_color": "#hexcolor | null",
  "accent_color": "#hexcolor | null",
  "font_family": "string | null",
  "heading_font_family": "string | null",
  "timezone": "America/Chicago",
  "date_format": "MM/DD/YYYY",
  "time_format": "12h",
  "currency": "USD",
  "language": "en",
  "address_id": "uuid | null",
  "phone": "string | null",
  "email": "string | null",
  "website": "string | null",
  "facebook_url": "string | null",
  "twitter_url": "string | null",
  "instagram_url": "string | null",
  "youtube_url": "string | null",
  "linkedin_url": "string | null",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

**Error Responses**:
- `404 Not Found`: Organization settings not found
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: User is not an admin

---

### Update Organization Settings
Update organization settings with partial field updates.

**Endpoint**: `PATCH /api/system/settings/update/`

**Request Body** (all fields optional):
```json
{
  "name": "New Organization Name",
  "primary_color": "#FF5733",
  "secondary_color": "#33FF57",
  "accent_color": "#3357FF",
  "font_family": "Roboto",
  "heading_font_family": "Montserrat",
  "timezone": "America/New_York",
  "date_format": "DD/MM/YYYY",
  "time_format": "24h",
  "currency": "EUR",
  "language": "es",
  "phone": "+1-555-1234",
  "email": "contact@example.com",
  "website": "https://example.com",
  "facebook_url": "https://facebook.com/example",
  "twitter_url": "https://twitter.com/example",
  "instagram_url": "https://instagram.com/example",
  "youtube_url": "https://youtube.com/example",
  "linkedin_url": "https://linkedin.com/company/example"
}
```

**Response**: `200 OK`
```json
{
  "id": "uuid",
  "name": "New Organization Name",
  ... // All organization fields
  "updated_at": "datetime"
}
```

**Error Responses**:
- `400 Bad Request`: Invalid field values
- `404 Not Found`: Organization settings not found
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: User is not an admin

---

## Communication Settings

### Get Communication Settings
Retrieve email/SMS provider settings (single record).

**Endpoint**: `GET /api/system/communication/`

**Response**: `200 OK`
```json
{
  "id": "uuid",
  "email_provider": "smtp | sendgrid | mailgun | null",
  "email_from_address": "string | null",
  "email_from_name": "string | null",
  "email_reply_to": "string | null",
  "smtp_host": "string | null",
  "smtp_port": "integer | null",
  "smtp_username": "string | null",
  "smtp_password_encrypted": "encrypted_text | null",
  "sms_provider": "twilio | nexmo | null",
  "sms_from_number": "string | null",
  "sms_api_key_encrypted": "encrypted_text | null",
  "push_notifications_enabled": false,
  "email_notifications_enabled": true,
  "sms_notifications_enabled": false,
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

**Error Responses**:
- `404 Not Found`: Communication settings not found
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: User is not an admin

---

### Update Communication Settings
Update communication settings with partial field updates.

**Endpoint**: `PATCH /api/system/communication/update/`

**Request Body** (all fields optional):
```json
{
  "email_provider": "smtp",
  "email_from_address": "noreply@example.com",
  "email_from_name": "KC Dream Center",
  "email_reply_to": "support@example.com",
  "smtp_host": "smtp.gmail.com",
  "smtp_port": 587,
  "smtp_username": "user@gmail.com",
  "smtp_password_encrypted": "encrypted_password_here",
  "sms_provider": "twilio",
  "sms_from_number": "+15551234567",
  "sms_api_key_encrypted": "encrypted_api_key_here",
  "push_notifications_enabled": true,
  "email_notifications_enabled": true,
  "sms_notifications_enabled": true
}
```

**Response**: `200 OK`
```json
{
  "id": "uuid",
  "email_provider": "smtp",
  ... // All communication fields
  "updated_at": "datetime"
}
```

**Error Responses**:
- `400 Bad Request`: Invalid field values
- `404 Not Found`: Communication settings not found
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: User is not an admin

---

## Integrations

### List All Integrations
Retrieve all third-party integrations.

**Endpoint**: `GET /api/system/integrations/`

**Query Parameters**:
- `type` (optional): Filter by integration type (e.g., `stripe`, `quickbooks`, `mailchimp`)
- `enabled` (optional): Filter by enabled status (`true` or `false`)

**Response**: `200 OK`
```json
[
  {
    "id": "uuid",
    "type": "stripe",
    "name": "Stripe Payment Gateway",
    "enabled": true,
    "status": "connected | disconnected | error",
    "config": {
      "api_key": "encrypted_key",
      "webhook_secret": "encrypted_secret"
    },
    "last_sync": "datetime | null",
    "sync_frequency": "hourly | daily | weekly | null",
    "error_message": "string | null",
    "created_at": "datetime",
    "updated_at": "datetime"
  }
]
```

**Error Responses**:
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: User is not an admin

---

### Get Integration Details
Retrieve details for a specific integration.

**Endpoint**: `GET /api/system/integrations/{integration_id}/`

**Response**: `200 OK`
```json
{
  "id": "uuid",
  "type": "stripe",
  "name": "Stripe Payment Gateway",
  "enabled": true,
  "status": "connected",
  "config": {
    "api_key": "encrypted_key",
    "webhook_secret": "encrypted_secret"
  },
  "last_sync": "datetime",
  "sync_frequency": "daily",
  "error_message": null,
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

**Error Responses**:
- `404 Not Found`: Integration not found
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: User is not an admin

---

### Update Integration
Update an integration with partial field updates.

**Endpoint**: `PATCH /api/system/integrations/{integration_id}/update/`

**Request Body** (all fields optional):
```json
{
  "name": "Updated Integration Name",
  "enabled": true,
  "status": "connected",
  "config": {
    "api_key": "new_encrypted_key",
    "webhook_secret": "new_encrypted_secret"
  },
  "sync_frequency": "weekly",
  "error_message": null
}
```

**Response**: `200 OK`
```json
{
  "id": "uuid",
  "type": "stripe",
  ... // All integration fields
  "updated_at": "datetime"
}
```

**Error Responses**:
- `400 Bad Request`: Invalid field values
- `404 Not Found`: Integration not found
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: User is not an admin

---

## Audit Logs

### List Audit Logs
Retrieve audit logs with filtering (read-only).

**Endpoint**: `GET /api/system/audit-logs/`

**Query Parameters**:
- `table` (optional): Filter by table name (e.g., `users`, `events`)
- `action` (optional): Filter by action (`INSERT`, `UPDATE`, `DELETE`)
- `user_id` (optional): Filter by user UUID
- `limit` (optional): Number of records to return (default: 100, max: 1000)

**Response**: `200 OK`
```json
[
  {
    "id": "uuid",
    "table_name": "users",
    "record_id": "uuid",
    "action": "UPDATE",
    "user_id": "uuid | null",
    "old_values": {
      "email": "old@example.com"
    },
    "new_values": {
      "email": "new@example.com"
    },
    "ip_address": "192.168.1.1",
    "user_agent": "Mozilla/5.0...",
    "created_at": "datetime"
  }
]
```

**Error Responses**:
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: User is not an admin

---

### Get Audit Logs by User
Retrieve audit logs for a specific user.

**Endpoint**: `GET /api/system/audit-logs/user/{user_id}/`

**Query Parameters**:
- `limit` (optional): Number of records to return (default: 100)

**Response**: `200 OK` - Same format as List Audit Logs

---

### Get Audit Logs by Resource
Retrieve audit logs for a specific resource.

**Endpoint**: `GET /api/system/audit-logs/resource/{resource_table}/{resource_id}/`

**Query Parameters**:
- `limit` (optional): Number of records to return (default: 100)

**Example**: `GET /api/system/audit-logs/resource/events/123e4567-e89b-12d3-a456-426614174000/`

**Response**: `200 OK` - Same format as List Audit Logs

---

## System Stats

### Get System Statistics
Retrieve system-wide statistics.

**Endpoint**: `GET /api/system/stats/`

**Response**: `200 OK`
```json
{
  "total_users": 150,
  "total_events": 45,
  "total_donations": 320,
  "active_partners": 12,
  "scheduled_appointments": 8,
  "audit_logs_24h": 237,
  "active_integrations": 3
}
```

**Error Responses**:
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: User is not an admin

---

## Authentication

All System API endpoints require:
1. Valid JWT access token in Authorization header
2. User must have admin privileges (`is_staff=true` or `is_superuser=true`)

**Example Request**:
```bash
curl -X GET http://localhost:8001/api/system/settings/ \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

**Getting a JWT Token**:
```bash
curl -X POST http://localhost:8001/api/auth/token/ \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "your_password"}'
```

Response:
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbG...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbG..."
}
```

---

## Notes

1. **Singleton Records**: `organization_settings` and `communication_settings` are singleton tables (only one record exists)
2. **Partial Updates**: All `PATCH` endpoints support partial updates - send only the fields you want to change
3. **Read-Only**: Audit logs are read-only and automatically populated by database triggers
4. **Encryption**: Sensitive fields like `smtp_password_encrypted` and `sms_api_key_encrypted` should be encrypted before storage
5. **Validation**: All endpoints validate data types and constraints defined in the serializers
