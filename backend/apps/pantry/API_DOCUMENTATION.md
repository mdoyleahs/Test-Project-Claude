# Pantry Services API Documentation

Complete API reference for the KC Dream Center Pantry Services system with full field-level granularity.

## Table of Contents

1. [Overview](#overview)
2. [Database Schema](#database-schema)
3. [Pantry Services](#pantry-services)
4. [Pantry Schedules](#pantry-schedules)
5. [Available Slots](#available-slots)
6. [Pantry Appointments](#pantry-appointments)
7. [Service Requirements](#service-requirements)
8. [Field-Level Granularity](#field-level-granularity)

---

## Overview

The Pantry Services API manages food and clothing pantry operations, including:

- **Pantry Services**: Configuration for food and clothing pantries
- **Pantry Schedules**: Weekly operating schedules
- **Appointments**: Household-based appointment bookings
- **Requirements**: Service-specific requirements (ID, proof of address, etc.)
- **Available Slots**: Real-time availability checking

### Key Features

- **Household-based appointments**: Track household size for resource planning
- **Visit limits**: Enforce waiting periods between visits
- **Capacity management**: Control appointments per time slot
- **Real-time availability**: Calculate available slots based on schedules and bookings
- **Full field-level granularity**: Update any single field independently

### Authentication

All endpoints require JWT authentication. Include the access token in the Authorization header:

```
Authorization: Bearer <access_token>
```

---

## Database Schema

### Tables Overview

#### pantry_services
- `id` (UUID, PK) - Unique service identifier
- `type` (enum: food, clothing) - Type of pantry service
- `location_id` (UUID, FK → locations) - Physical location
- `max_appointments_per_slot` (integer) - Maximum concurrent appointments
- `visit_limit_days` (integer) - Days between visits
- `appointment_duration_minutes` (integer) - Slot duration
- `is_active` (boolean) - Service status
- `contact_person` (UUID, FK → users) - Service manager
- `created_at` (timestamp) - Creation time
- `updated_at` (timestamp) - Last update time

#### pantry_schedules
- `id` (UUID, PK) - Unique schedule identifier
- `service_id` (UUID, FK → pantry_services) - Parent service
- `day_of_week` (enum: monday-sunday) - Operating day
- `start_time` (time) - Opening time
- `end_time` (time) - Closing time
- `is_active` (boolean) - Schedule status
- `created_at` (timestamp) - Creation time
- `updated_at` (timestamp) - Last update time
- **Constraint**: Unique(service_id, day_of_week)

#### pantry_appointments
- `id` (UUID, PK) - Unique appointment identifier
- `service_id` (UUID, FK → pantry_services) - Pantry service
- `schedule_id` (UUID, FK → pantry_schedules) - Schedule reference
- `user_id` (UUID, FK → users) - Household representative
- `appointment_date` (date) - Appointment date
- `appointment_time` (time) - Appointment time
- `status` (enum: scheduled, completed, cancelled, no_show) - Status
- `household_size` (integer) - Number of people in household
- `check_in_time` (timestamp) - Actual check-in time
- `check_out_time` (timestamp) - Actual check-out time
- `created_at` (timestamp) - Creation time
- `updated_at` (timestamp) - Last update time
- **Constraint**: Unique(service_id, appointment_date, appointment_time, user_id)

#### pantry_service_requirements
- `id` (UUID, PK) - Unique link identifier
- `service_id` (UUID, FK → pantry_services) - Pantry service
- `requirement_id` (UUID, FK → requirements) - Requirement
- `created_by` (UUID, FK → users) - Creator
- `updated_by` (UUID, FK → users) - Last updater
- `created_at` (timestamp) - Creation time
- `updated_at` (timestamp) - Last update time
- **Constraint**: Unique(service_id, requirement_id)

#### requirements (shared table)
- `id` (UUID, PK) - Unique requirement identifier
- `requirement` (varchar 255) - Requirement description
- `created_by` (UUID, FK → users) - Creator
- `updated_by` (UUID, FK → users) - Last updater
- `created_at` (timestamp) - Creation time
- `updated_at` (timestamp) - Last update time

---

## Pantry Services

### List/Create Pantry Services

**Endpoint**: `GET/POST /api/pantry/services/`

#### GET Request (List)

**Query Parameters**:
- `type` (optional) - Filter by pantry type (food, clothing)
- `location_id` (optional) - Filter by location
- `is_active` (optional) - Filter by active status (true/false)

**Response** (200 OK):
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "type": "food",
    "location_id": "650e8400-e29b-41d4-a716-446655440000",
    "max_appointments_per_slot": 5,
    "visit_limit_days": 30,
    "appointment_duration_minutes": 30,
    "is_active": true,
    "contact_person": "750e8400-e29b-41d4-a716-446655440000",
    "created_at": "2025-10-01T10:00:00Z",
    "updated_at": "2025-10-01T10:00:00Z"
  }
]
```

#### POST Request (Create)

**Request Body**:
```json
{
  "type": "food",
  "location_id": "650e8400-e29b-41d4-a716-446655440000",
  "max_appointments_per_slot": 5,
  "visit_limit_days": 30,
  "appointment_duration_minutes": 30,
  "is_active": true,
  "contact_person": "750e8400-e29b-41d4-a716-446655440000"
}
```

**Response** (201 Created): Same as GET detail response

---

### Get Pantry Service Details

**Endpoint**: `GET /api/pantry/services/<service_id>/`

**Response** (200 OK):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "type": "food",
  "location_id": "650e8400-e29b-41d4-a716-446655440000",
  "max_appointments_per_slot": 5,
  "visit_limit_days": 30,
  "appointment_duration_minutes": 30,
  "is_active": true,
  "contact_person": "750e8400-e29b-41d4-a716-446655440000",
  "created_at": "2025-10-01T10:00:00Z",
  "updated_at": "2025-10-01T10:00:00Z"
}
```

---

### Update Pantry Service

**Endpoint**: `PATCH /api/pantry/services/<service_id>/update/`

**Method**: PATCH (partial updates supported)

**Modifiable Fields**:
- `type` - Service type
- `location_id` - Location reference
- `max_appointments_per_slot` - Capacity limit
- `visit_limit_days` - Days between visits
- `appointment_duration_minutes` - Slot duration
- `is_active` - Active status
- `contact_person` - Manager reference

**Read-Only Fields**:
- `id` - System generated
- `created_at` - System managed
- `updated_at` - System managed

**Example: Update Single Field**
```json
{
  "is_active": false
}
```

**Example: Update Multiple Fields**
```json
{
  "max_appointments_per_slot": 8,
  "appointment_duration_minutes": 45,
  "is_active": true
}
```

**Response** (200 OK): Full service object with updates applied

---

### Delete Pantry Service

**Endpoint**: `DELETE /api/pantry/services/<service_id>/delete/`

**Response** (204 No Content): Service deleted successfully

**Note**: This will cascade delete all associated schedules and set appointments to NULL service_id.

---

## Pantry Schedules

### List Service Schedules

**Endpoint**: `GET /api/pantry/services/<service_id>/schedules/`

**Response** (200 OK):
```json
[
  {
    "id": "660e8400-e29b-41d4-a716-446655440000",
    "service_id": "550e8400-e29b-41d4-a716-446655440000",
    "day_of_week": "monday",
    "start_time": "09:00:00",
    "end_time": "12:00:00",
    "is_active": true,
    "created_at": "2025-10-01T10:00:00Z",
    "updated_at": "2025-10-01T10:00:00Z"
  },
  {
    "id": "670e8400-e29b-41d4-a716-446655440000",
    "service_id": "550e8400-e29b-41d4-a716-446655440000",
    "day_of_week": "wednesday",
    "start_time": "13:00:00",
    "end_time": "16:00:00",
    "is_active": true,
    "created_at": "2025-10-01T10:00:00Z",
    "updated_at": "2025-10-01T10:00:00Z"
  }
]
```

**Note**: Results are sorted by day of week (Monday-Sunday), then by start time.

---

### Create Schedule

**Endpoint**: `POST /api/pantry/schedules/create/`

**Request Body**:
```json
{
  "service_id": "550e8400-e29b-41d4-a716-446655440000",
  "day_of_week": "friday",
  "start_time": "10:00:00",
  "end_time": "14:00:00",
  "is_active": true
}
```

**Response** (201 Created): Full schedule object

**Validation**:
- Cannot create duplicate schedules for same service + day_of_week
- start_time must be before end_time

---

### Update Schedule

**Endpoint**: `PATCH /api/pantry/schedules/<schedule_id>/update/`

**Method**: PATCH (partial updates supported)

**Modifiable Fields**:
- `day_of_week` - Operating day
- `start_time` - Opening time
- `end_time` - Closing time
- `is_active` - Active status

**Read-Only Fields**:
- `id` - System generated
- `service_id` - Cannot change parent service
- `created_at` - System managed
- `updated_at` - System managed

**Example: Change Hours**
```json
{
  "start_time": "08:00:00",
  "end_time": "13:00:00"
}
```

**Example: Deactivate Schedule**
```json
{
  "is_active": false
}
```

**Response** (200 OK): Full schedule object with updates applied

---

### Delete Schedule

**Endpoint**: `DELETE /api/pantry/schedules/<schedule_id>/delete/`

**Response** (204 No Content): Schedule deleted successfully

---

## Available Slots

### Get Available Appointment Slots

**Endpoint**: `GET /api/pantry/available-slots/`

**Query Parameters**:
- `service_id` (required) - Pantry service ID
- `start_date` (optional) - Start date (defaults to today, format: YYYY-MM-DD)
- `end_date` (optional) - End date (defaults to start_date + 30 days, format: YYYY-MM-DD)

**Response** (200 OK):
```json
[
  {
    "service_id": "550e8400-e29b-41d4-a716-446655440000",
    "schedule_id": "660e8400-e29b-41d4-a716-446655440000",
    "date": "2025-10-13",
    "time": "09:00:00",
    "available_capacity": 5,
    "day_of_week": "monday"
  },
  {
    "service_id": "550e8400-e29b-41d4-a716-446655440000",
    "schedule_id": "660e8400-e29b-41d4-a716-446655440000",
    "date": "2025-10-13",
    "time": "09:30:00",
    "available_capacity": 3,
    "day_of_week": "monday"
  }
]
```

**Algorithm**:
1. Retrieves service configuration (duration, max per slot)
2. Finds active schedules for the service
3. Generates time slots based on schedules and duration
4. Checks existing appointments for each slot
5. Returns only slots with available capacity

**Use Case**: Display available booking times to users

---

## Pantry Appointments

### List Appointments

**Endpoint**: `GET /api/pantry/appointments/`

**Query Parameters**:
- `user_id` (optional) - Filter by user
- `service_id` (optional) - Filter by service
- `status` (optional) - Filter by status (scheduled, completed, cancelled, no_show)
- `start_date` (optional) - Filter by appointment_date >= start_date
- `end_date` (optional) - Filter by appointment_date <= end_date

**Response** (200 OK):
```json
[
  {
    "id": "770e8400-e29b-41d4-a716-446655440000",
    "service_id": "550e8400-e29b-41d4-a716-446655440000",
    "schedule_id": "660e8400-e29b-41d4-a716-446655440000",
    "user_id": "880e8400-e29b-41d4-a716-446655440000",
    "appointment_date": "2025-10-15",
    "appointment_time": "10:00:00",
    "status": "scheduled",
    "household_size": 4,
    "check_in_time": null,
    "check_out_time": null,
    "created_at": "2025-10-13T12:00:00Z",
    "updated_at": "2025-10-13T12:00:00Z"
  }
]
```

---

### Book Appointment

**Endpoint**: `POST /api/pantry/appointments/book/`

**Request Body**:
```json
{
  "service_id": "550e8400-e29b-41d4-a716-446655440000",
  "schedule_id": "660e8400-e29b-41d4-a716-446655440000",
  "user_id": "880e8400-e29b-41d4-a716-446655440000",
  "appointment_date": "2025-10-15",
  "appointment_time": "10:00:00",
  "household_size": 4
}
```

**Response** (201 Created): Full appointment object

**Validation**:
- Checks slot capacity (max_appointments_per_slot)
- Enforces visit limits (visit_limit_days)
- Prevents duplicate appointments (same service, date, time, user)
- Service must be active

**Error Responses**:
- 400: "Visit limit exceeded. Must wait X days between appointments"
- 400: "This time slot is fully booked"
- 400: "Appointment already exists for this user at this time"
- 404: "Active pantry service not found"

---

### Get Appointment Details

**Endpoint**: `GET /api/pantry/appointments/<appointment_id>/`

**Response** (200 OK): Full appointment object

---

### Update Appointment

**Endpoint**: `PATCH /api/pantry/appointments/<appointment_id>/update/`

**Method**: PATCH (partial updates supported)

**Modifiable Fields**:
- `service_id` - Move to different service
- `schedule_id` - Update schedule reference
- `appointment_date` - Reschedule date
- `appointment_time` - Reschedule time
- `status` - Update status (scheduled, completed, cancelled, no_show)
- `household_size` - Update household count
- `check_in_time` - Record check-in
- `check_out_time` - Record check-out

**Read-Only Fields**:
- `id` - System generated
- `user_id` - Cannot change appointment owner
- `created_at` - System managed
- `updated_at` - System managed

**Example: Check In**
```json
{
  "check_in_time": "2025-10-15T10:05:00Z"
}
```

**Example: Complete Appointment**
```json
{
  "status": "completed",
  "check_out_time": "2025-10-15T10:35:00Z"
}
```

**Example: Reschedule**
```json
{
  "appointment_date": "2025-10-20",
  "appointment_time": "14:00:00"
}
```

**Example: Update Household Size**
```json
{
  "household_size": 5
}
```

**Response** (200 OK): Full appointment object with updates applied

---

### Cancel Appointment

**Endpoint**: `DELETE /api/pantry/appointments/<appointment_id>/cancel/`

**Response** (200 OK): Appointment with status set to 'cancelled'

**Note**: This is a soft delete that changes status to 'cancelled'. The appointment record is preserved for reporting.

---

## Service Requirements

### List Service Requirements

**Endpoint**: `GET /api/pantry/services/<service_id>/requirements/`

**Response** (200 OK):
```json
[
  {
    "id": "990e8400-e29b-41d4-a716-446655440000",
    "service_id": "550e8400-e29b-41d4-a716-446655440000",
    "requirement_id": "aa0e8400-e29b-41d4-a716-446655440000",
    "requirement_detail": {
      "id": "aa0e8400-e29b-41d4-a716-446655440000",
      "requirement": "Valid ID",
      "created_by": "bb0e8400-e29b-41d4-a716-446655440000",
      "updated_by": null,
      "created_at": "2025-10-01T10:00:00Z",
      "updated_at": "2025-10-01T10:00:00Z"
    },
    "created_by": "bb0e8400-e29b-41d4-a716-446655440000",
    "updated_by": null,
    "created_at": "2025-10-01T10:30:00Z",
    "updated_at": "2025-10-01T10:30:00Z"
  }
]
```

---

### Add Requirement to Service

**Endpoint**: `POST /api/pantry/services/<service_id>/requirements/add/`

**Request Body**:
```json
{
  "requirement_id": "aa0e8400-e29b-41d4-a716-446655440000"
}
```

**Response** (201 Created): Service requirement link object

**Validation**:
- Prevents duplicate requirement assignments
- Requirement must exist

---

### Remove Requirement from Service

**Endpoint**: `DELETE /api/pantry/services/<service_id>/requirements/<requirement_id>/remove/`

**Response** (204 No Content): Requirement removed successfully

---

## Field-Level Granularity

This API implements full field-level granularity for all update operations.

### Principles

1. **PATCH Method**: All updates use PATCH (not PUT)
2. **Partial Updates**: Use `partial=True` in serializers
3. **Independent Fields**: Each field can be updated without affecting others
4. **No Required Fields**: Only ID (from URL) is required for updates
5. **Single-Field Updates**: Can update just one column at a time
6. **Read-Only Protection**: System fields cannot be modified

### Modifiable vs Read-Only Fields

#### Pantry Services
**Modifiable**:
- type, location_id, max_appointments_per_slot, visit_limit_days
- appointment_duration_minutes, is_active, contact_person

**Read-Only**:
- id, created_at, updated_at

#### Pantry Schedules
**Modifiable**:
- day_of_week, start_time, end_time, is_active

**Read-Only**:
- id, service_id, created_at, updated_at

#### Pantry Appointments
**Modifiable**:
- service_id, schedule_id, appointment_date, appointment_time
- status, household_size, check_in_time, check_out_time

**Read-Only**:
- id, user_id, created_at, updated_at

### Update Examples

#### Single Field Update
```bash
# Update just the status
curl -X PATCH http://localhost:8001/api/pantry/appointments/<id>/update/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"status": "completed"}'
```

#### Multiple Field Update
```bash
# Update status and check-out time together
curl -X PATCH http://localhost:8001/api/pantry/appointments/<id>/update/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "completed",
    "check_out_time": "2025-10-15T10:35:00Z"
  }'
```

#### Selective Update
```bash
# Update only capacity, leaving all other fields unchanged
curl -X PATCH http://localhost:8001/api/pantry/services/<id>/update/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"max_appointments_per_slot": 10}'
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
- `200 OK` - Successful GET/PATCH request
- `201 Created` - Successful POST request
- `204 No Content` - Successful DELETE request
- `400 Bad Request` - Invalid data or validation error
- `404 Not Found` - Resource not found
- `401 Unauthorized` - Missing or invalid authentication

### Validation Errors
```json
{
  "field_name": ["Error message for this field"]
}
```

---

## Complete API Endpoint List

### Pantry Services
- `GET/POST /api/pantry/services/` - List/Create services
- `GET /api/pantry/services/<service_id>/` - Get service details
- `PATCH /api/pantry/services/<service_id>/update/` - Update service (partial)
- `DELETE /api/pantry/services/<service_id>/delete/` - Delete service

### Pantry Schedules
- `GET /api/pantry/services/<service_id>/schedules/` - List schedules for service
- `POST /api/pantry/schedules/create/` - Create schedule
- `PATCH /api/pantry/schedules/<schedule_id>/update/` - Update schedule (partial)
- `DELETE /api/pantry/schedules/<schedule_id>/delete/` - Delete schedule

### Available Slots
- `GET /api/pantry/available-slots/` - Get available appointment slots

### Pantry Appointments
- `GET /api/pantry/appointments/` - List appointments
- `POST /api/pantry/appointments/book/` - Book appointment
- `GET /api/pantry/appointments/<appointment_id>/` - Get appointment details
- `PATCH /api/pantry/appointments/<appointment_id>/update/` - Update appointment (partial)
- `DELETE /api/pantry/appointments/<appointment_id>/cancel/` - Cancel appointment

### Service Requirements
- `GET /api/pantry/services/<service_id>/requirements/` - List service requirements
- `POST /api/pantry/services/<service_id>/requirements/add/` - Add requirement to service
- `DELETE /api/pantry/services/<service_id>/requirements/<requirement_id>/remove/` - Remove requirement from service

---

## Data Model Summary

```
pantry_services (1) ──< (∞) pantry_schedules
                 │
                 └──< (∞) pantry_appointments
                 │
                 └──< (∞) pantry_service_requirements >──< (∞) requirements

users (1) ──< (∞) pantry_appointments
locations (1) ──< (∞) pantry_services
```

---

## Usage Patterns

### Typical Workflow

1. **Admin creates service**
   - POST /api/pantry/services/
   - Configure type, location, capacity, visit limits

2. **Admin creates schedules**
   - POST /api/pantry/schedules/create/
   - Set operating days and hours

3. **Admin adds requirements**
   - POST /api/pantry/services/<id>/requirements/add/
   - Specify what users need to bring

4. **User checks availability**
   - GET /api/pantry/available-slots/?service_id=<id>&start_date=2025-10-15

5. **User books appointment**
   - POST /api/pantry/appointments/book/
   - Includes household size

6. **Check-in on appointment day**
   - PATCH /api/pantry/appointments/<id>/update/
   - Set check_in_time

7. **Complete appointment**
   - PATCH /api/pantry/appointments/<id>/update/
   - Set status=completed, check_out_time

### Administrative Updates

**Temporarily close a service**:
```json
PATCH /api/pantry/services/<id>/update/
{"is_active": false}
```

**Change operating hours**:
```json
PATCH /api/pantry/schedules/<id>/update/
{
  "start_time": "10:00:00",
  "end_time": "15:00:00"
}
```

**Increase capacity**:
```json
PATCH /api/pantry/services/<id>/update/
{"max_appointments_per_slot": 10}
```

---

## Notes

- All timestamps are in UTC
- All UUIDs are version 4
- Date format: YYYY-MM-DD
- Time format: HH:MM:SS
- DateTime format: ISO 8601 (YYYY-MM-DDTHH:MM:SSZ)
- Enum values are lowercase strings

---

## Implementation Details

### Database Access
- All views use raw SQL queries via `django.db.connection.cursor()`
- Models have `managed = False` to prevent Django from managing schema
- Direct database access ensures exact field-level control

### Partial Update Pattern
```python
# Serializer configured with partial=True
serializer = ServiceUpdateSerializer(data=request.data, partial=True)

# Dynamic SQL generation from validated fields
for field, value in serializer.validated_data.items():
    update_fields.append(f"{field} = %s")
    params.append(value)
```

This pattern ensures:
- Only provided fields are updated
- No accidental overwrites of unmentioned fields
- Precise SQL generation matching the request

---

**Generated**: 2025-10-13
**Version**: 1.0
**Contact**: KC Dream Center Development Team
