# Households API Documentation

## Overview
The Households API manages households, household members, persons, and emergency contacts. This system allows managing family units, their members, demographic information, and emergency contact details.

**Emergency Contact System:** This API uses a proper many-to-many relationship via the `user_emergency_contacts` junction table. Each user can have multiple emergency contacts with priority levels. Emergency contacts link `Person` records to users via `EmergencyContact` and `UserEmergencyContact` records.

**Last Updated:** 2025-10-13 (Synchronized with actual Docker database schema - emergency contact system verified)

**Database Connection:** PostgreSQL @ `db:5432` (Docker container: `kcdc-postgres`)

## Base URL
All endpoints are prefixed with: `/api/households/`

---

## Table of Contents
1. [Household Endpoints](#household-endpoints)
2. [Household Member Endpoints](#household-member-endpoints)
3. [Person Endpoints](#person-endpoints)
4. [Emergency Contact Endpoints](#emergency-contact-endpoints)
5. [User Emergency Contact Link Endpoints](#user-emergency-contact-link-endpoints)
6. [Data Models](#data-models)
7. [Field-Level Granularity](#field-level-granularity)

---

## Household Endpoints

### 1. GET `/api/households/`

**Purpose:** List all households

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/`, {
  method: 'GET',
  headers: await getAuthHeaders()
});
```

**Response (200 OK):**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Smith Family",
    "primary_contact_user_id": "650e8400-e29b-41d4-a716-446655440001",
    "primary_contact_email": "john.smith@example.com",
    "member_count": 4,
    "created_at": "2025-01-15T10:00:00Z",
    "updated_at": "2025-01-15T10:00:00Z"
  }
]
```

---

### 2. POST `/api/households/`

**Purpose:** Create a new household

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/`, {
  method: 'POST',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    name: "Johnson Family",
    primary_contact_user_id: "750e8400-e29b-41d4-a716-446655440002"
  })
});
```

**Required Fields:**
- `primary_contact_user_id` (UUID) - Must be a valid user ID

**Optional Fields:**
- `name` (string, max 255 chars) - Household name

**Response (201 Created):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "name": "Johnson Family",
  "primary_contact_user_id": "750e8400-e29b-41d4-a716-446655440002",
  "primary_contact_email": "jane.johnson@example.com",
  "member_count": 0,
  "created_at": "2025-01-20T14:30:00Z",
  "updated_at": "2025-01-20T14:30:00Z"
}
```

**Response (400 Bad Request):**
```json
{
  "primary_contact_user_id": ["User with this ID does not exist."]
}
```

---

### 3. GET `/api/households/{household_id}/`

**Purpose:** Retrieve a specific household

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/${householdId}/`, {
  method: 'GET',
  headers: await getAuthHeaders()
});
```

**Response (200 OK):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Smith Family",
  "primary_contact_user_id": "650e8400-e29b-41d4-a716-446655440001",
  "primary_contact_email": "john.smith@example.com",
  "member_count": 4,
  "created_at": "2025-01-15T10:00:00Z",
  "updated_at": "2025-01-15T10:00:00Z"
}
```

**Response (404 Not Found):**
```json
{
  "detail": "Not found."
}
```

---

### 4. PATCH `/api/households/{household_id}/update/`

**Purpose:** Partially update a household (supports single-field updates)

**Authentication:** Required (JWT Bearer token)

**Modifiable Fields:**
- `name` (string, max 255 chars) - Optional
- `primary_contact_user_id` (UUID) - Optional

**Read-Only Fields:**
- `id`
- `created_at`
- `updated_at`
- `member_count` (computed)

**Request (Update name only):**
```javascript
const response = await fetch(`${apiUrl}/api/households/${householdId}/update/`, {
  method: 'PATCH',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    name: "Smith-Jones Family"
  })
});
```

**Request (Update primary contact only):**
```javascript
const response = await fetch(`${apiUrl}/api/households/${householdId}/update/`, {
  method: 'PATCH',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    primary_contact_user_id: "850e8400-e29b-41d4-a716-446655440005"
  })
});
```

**Response (200 OK):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Smith-Jones Family",
  "primary_contact_user_id": "650e8400-e29b-41d4-a716-446655440001",
  "primary_contact_email": "john.smith@example.com",
  "member_count": 4,
  "created_at": "2025-01-15T10:00:00Z",
  "updated_at": "2025-01-20T16:45:00Z"
}
```

---

### 5. DELETE `/api/households/{household_id}/delete/`

**Purpose:** Delete a household

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/${householdId}/delete/`, {
  method: 'DELETE',
  headers: await getAuthHeaders()
});
```

**Response (204 No Content):**
No body returned

---

### 6. GET `/api/households/{household_id}/members/`

**Purpose:** List all members of a specific household

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/${householdId}/members/`, {
  method: 'GET',
  headers: await getAuthHeaders()
});
```

**Response (200 OK):**
```json
[
  {
    "id": "950e8400-e29b-41d4-a716-446655440010",
    "user_id": "650e8400-e29b-41d4-a716-446655440001",
    "user_email": "john.smith@example.com",
    "person_id": "a50e8400-e29b-41d4-a716-446655440020",
    "person_name": "John Smith",
    "household_id": "550e8400-e29b-41d4-a716-446655440000",
    "household_name": "Smith Family",
    "relationship": "spouse",
    "is_minor": false,
    "waiver_completed": true,
    "created_at": "2025-01-15T10:00:00Z",
    "updated_at": "2025-01-15T10:00:00Z"
  }
]
```

---

### 7. POST `/api/households/{household_id}/members/`

**Purpose:** Add a member to a specific household

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/${householdId}/members/`, {
  method: 'POST',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    user_id: "750e8400-e29b-41d4-a716-446655440003",
    person_id: "b50e8400-e29b-41d4-a716-446655440025",
    relationship: "child",
    is_minor: true,
    waiver_completed: false
  })
});
```

**Required Fields:**
- `user_id` (UUID) - Must be a valid user ID
- `person_id` (UUID) - Must be a valid person ID
- `relationship` (enum) - Values: `spouse`, `child`

**Optional Fields:**
- `is_minor` (boolean) - Default: false
- `waiver_completed` (boolean) - Default: false

**Note:** `household_id` is automatically added from the URL parameter

**Response (201 Created):**
```json
{
  "id": "950e8400-e29b-41d4-a716-446655440011",
  "user_id": "750e8400-e29b-41d4-a716-446655440003",
  "user_email": "jane.smith@example.com",
  "person_id": "b50e8400-e29b-41d4-a716-446655440025",
  "person_name": "Emily Smith",
  "household_id": "550e8400-e29b-41d4-a716-446655440000",
  "household_name": "Smith Family",
  "relationship": "child",
  "is_minor": true,
  "waiver_completed": false,
  "created_at": "2025-01-20T11:00:00Z",
  "updated_at": "2025-01-20T11:00:00Z"
}
```

---

## Household Member Endpoints

### 8. GET `/api/households/members/`

**Purpose:** List all household members (across all households)

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/members/`, {
  method: 'GET',
  headers: await getAuthHeaders()
});
```

**Response (200 OK):**
```json
[
  {
    "id": "950e8400-e29b-41d4-a716-446655440010",
    "user_id": "650e8400-e29b-41d4-a716-446655440001",
    "user_email": "john.smith@example.com",
    "person_id": "a50e8400-e29b-41d4-a716-446655440020",
    "person_name": "John Smith",
    "household_id": "550e8400-e29b-41d4-a716-446655440000",
    "household_name": "Smith Family",
    "relationship": "spouse",
    "is_minor": false,
    "waiver_completed": true,
    "created_at": "2025-01-15T10:00:00Z",
    "updated_at": "2025-01-15T10:00:00Z"
  }
]
```

---

### 9. POST `/api/households/members/`

**Purpose:** Create a new household member

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/members/`, {
  method: 'POST',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    user_id: "750e8400-e29b-41d4-a716-446655440003",
    person_id: "b50e8400-e29b-41d4-a716-446655440025",
    household_id: "550e8400-e29b-41d4-a716-446655440000",
    relationship: "child",
    is_minor: true,
    waiver_completed: false
  })
});
```

**Required Fields:**
- `user_id` (UUID)
- `person_id` (UUID)
- `household_id` (UUID)
- `relationship` (enum: `spouse`, `child`)

**Optional Fields:**
- `is_minor` (boolean) - Default: false
- `waiver_completed` (boolean) - Default: false

**Response (201 Created):**
Same as endpoint #7

---

### 10. GET `/api/households/members/{member_id}/`

**Purpose:** Retrieve a specific household member

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/members/${memberId}/`, {
  method: 'GET',
  headers: await getAuthHeaders()
});
```

**Response (200 OK):**
```json
{
  "id": "950e8400-e29b-41d4-a716-446655440010",
  "user_id": "650e8400-e29b-41d4-a716-446655440001",
  "user_email": "john.smith@example.com",
  "person_id": "a50e8400-e29b-41d4-a716-446655440020",
  "person_name": "John Smith",
  "household_id": "550e8400-e29b-41d4-a716-446655440000",
  "household_name": "Smith Family",
  "relationship": "spouse",
  "is_minor": false,
  "waiver_completed": true,
  "created_at": "2025-01-15T10:00:00Z",
  "updated_at": "2025-01-15T10:00:00Z"
}
```

---

### 11. PATCH `/api/households/members/{member_id}/update/`

**Purpose:** Partially update a household member (supports single-field updates)

**Authentication:** Required (JWT Bearer token)

**Modifiable Fields:**
- `user_id` (UUID) - Optional
- `person_id` (UUID) - Optional
- `household_id` (UUID) - Optional
- `relationship` (enum: `spouse`, `child`) - Optional
- `is_minor` (boolean) - Optional
- `waiver_completed` (boolean) - Optional

**Read-Only Fields:**
- `id`
- `created_at`
- `updated_at`

**Request (Update waiver status only):**
```javascript
const response = await fetch(`${apiUrl}/api/households/members/${memberId}/update/`, {
  method: 'PATCH',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    waiver_completed: true
  })
});
```

**Request (Update relationship only):**
```javascript
const response = await fetch(`${apiUrl}/api/households/members/${memberId}/update/`, {
  method: 'PATCH',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    relationship: "spouse"
  })
});
```

**Response (200 OK):**
```json
{
  "id": "950e8400-e29b-41d4-a716-446655440010",
  "user_id": "650e8400-e29b-41d4-a716-446655440001",
  "user_email": "john.smith@example.com",
  "person_id": "a50e8400-e29b-41d4-a716-446655440020",
  "person_name": "John Smith",
  "household_id": "550e8400-e29b-41d4-a716-446655440000",
  "household_name": "Smith Family",
  "relationship": "spouse",
  "is_minor": false,
  "waiver_completed": true,
  "created_at": "2025-01-15T10:00:00Z",
  "updated_at": "2025-01-20T13:15:00Z"
}
```

---

### 12. DELETE `/api/households/members/{member_id}/delete/`

**Purpose:** Delete a household member

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/members/${memberId}/delete/`, {
  method: 'DELETE',
  headers: await getAuthHeaders()
});
```

**Response (204 No Content):**
No body returned

---

## Person Endpoints

### 13. GET `/api/households/persons/`

**Purpose:** List all persons

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/persons/`, {
  method: 'GET',
  headers: await getAuthHeaders()
});
```

**Response (200 OK):**
```json
[
  {
    "id": "a50e8400-e29b-41d4-a716-446655440020",
    "first_name": "John",
    "last_name": "Smith",
    "full_name": "John Smith",
    "email": "john.smith@example.com",
    "phone": "816-555-1234",
    "date_of_birth": "1985-03-15",
    "gender": "male",
    "created_at": "2025-01-15T10:00:00Z",
    "updated_at": "2025-01-15T10:00:00Z"
  }
]
```

---

### 14. POST `/api/households/persons/`

**Purpose:** Create a new person

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/persons/`, {
  method: 'POST',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    first_name: "Jane",
    last_name: "Doe",
    email: "jane.doe@example.com",
    phone: "816-555-5678",
    date_of_birth: "1990-07-22",
    gender: "female"
  })
});
```

**Required Fields:**
- `first_name` (string, max 100 chars)
- `last_name` (string, max 100 chars)

**Optional Fields:**
- `email` (string, max 255 chars)
- `phone` (string, max 20 chars)
- `date_of_birth` (date, format: YYYY-MM-DD)
- `gender` (enum: `male`, `female`)

**Response (201 Created):**
```json
{
  "id": "b50e8400-e29b-41d4-a716-446655440021",
  "first_name": "Jane",
  "last_name": "Doe",
  "full_name": "Jane Doe",
  "email": "jane.doe@example.com",
  "phone": "816-555-5678",
  "date_of_birth": "1990-07-22",
  "gender": "female",
  "created_at": "2025-01-20T09:30:00Z",
  "updated_at": "2025-01-20T09:30:00Z"
}
```

---

### 15. GET `/api/households/persons/{person_id}/`

**Purpose:** Retrieve a specific person

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/persons/${personId}/`, {
  method: 'GET',
  headers: await getAuthHeaders()
});
```

**Response (200 OK):**
```json
{
  "id": "a50e8400-e29b-41d4-a716-446655440020",
  "first_name": "John",
  "last_name": "Smith",
  "full_name": "John Smith",
  "email": "john.smith@example.com",
  "phone": "816-555-1234",
  "date_of_birth": "1985-03-15",
  "gender": "male",
  "created_at": "2025-01-15T10:00:00Z",
  "updated_at": "2025-01-15T10:00:00Z"
}
```

---

### 16. PATCH `/api/households/persons/{person_id}/update/`

**Purpose:** Partially update a person (supports single-field updates)

**Authentication:** Required (JWT Bearer token)

**Modifiable Fields:**
- `first_name` (string, max 100 chars) - Optional
- `last_name` (string, max 100 chars) - Optional
- `email` (string, max 255 chars) - Optional
- `phone` (string, max 20 chars) - Optional
- `date_of_birth` (date) - Optional
- `gender` (enum: `male`, `female`) - Optional

**Read-Only Fields:**
- `id`
- `full_name` (computed)
- `created_at`
- `updated_at`

**Request (Update email only):**
```javascript
const response = await fetch(`${apiUrl}/api/households/persons/${personId}/update/`, {
  method: 'PATCH',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    email: "john.smith.new@example.com"
  })
});
```

**Request (Update phone only):**
```javascript
const response = await fetch(`${apiUrl}/api/households/persons/${personId}/update/`, {
  method: 'PATCH',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    phone: "816-555-9999"
  })
});
```

**Response (200 OK):**
```json
{
  "id": "a50e8400-e29b-41d4-a716-446655440020",
  "first_name": "John",
  "last_name": "Smith",
  "full_name": "John Smith",
  "email": "john.smith.new@example.com",
  "phone": "816-555-1234",
  "date_of_birth": "1985-03-15",
  "gender": "male",
  "created_at": "2025-01-15T10:00:00Z",
  "updated_at": "2025-01-20T14:00:00Z"
}
```

---

### 17. DELETE `/api/households/persons/{person_id}/delete/`

**Purpose:** Delete a person

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/persons/${personId}/delete/`, {
  method: 'DELETE',
  headers: await getAuthHeaders()
});
```

**Response (204 No Content):**
No body returned

---

## Emergency Contact Endpoints

### 18. GET `/api/households/emergency-contacts/`

**Purpose:** List all emergency contacts

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/emergency-contacts/`, {
  method: 'GET',
  headers: await getAuthHeaders()
});
```

**Response (200 OK):**
```json
[
  {
    "id": "c50e8400-e29b-41d4-a716-446655440030",
    "person_id": "a50e8400-e29b-41d4-a716-446655440020",
    "person_name": "Mary Johnson",
    "person_email": "mary.johnson@example.com",
    "person_phone": "816-555-3333",
    "relationship": "mother",
    "other_relationship_description": null,
    "created_at": "2025-01-15T10:00:00Z",
    "updated_at": "2025-01-15T10:00:00Z"
  }
]
```

---

### 19. POST `/api/households/emergency-contacts/`

**Purpose:** Create a new emergency contact

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/emergency-contacts/`, {
  method: 'POST',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    person_id: "a50e8400-e29b-41d4-a716-446655440020",
    relationship: "mother",
    other_relationship_description: null
  })
});
```

**Required Fields:**
- `person_id` (UUID) - Must be a valid person ID
- `relationship` (enum) - Values: `spouse`, `sibling`, `child`, `friend`, `aunt`, `uncle`, `mother`, `father`, `pastor`, `other`

**Optional Fields:**
- `other_relationship_description` (string, max 255 chars) - Required if relationship is `other`

**Response (201 Created):**
```json
{
  "id": "c50e8400-e29b-41d4-a716-446655440031",
  "person_id": "a50e8400-e29b-41d4-a716-446655440020",
  "person_name": "Mary Johnson",
  "person_email": "mary.johnson@example.com",
  "person_phone": "816-555-3333",
  "relationship": "mother",
  "other_relationship_description": null,
  "created_at": "2025-01-20T10:15:00Z",
  "updated_at": "2025-01-20T10:15:00Z"
}
```

---

### 20. GET `/api/households/emergency-contacts/{contact_id}/`

**Purpose:** Retrieve a specific emergency contact

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/emergency-contacts/${contactId}/`, {
  method: 'GET',
  headers: await getAuthHeaders()
});
```

**Response (200 OK):**
```json
{
  "id": "c50e8400-e29b-41d4-a716-446655440030",
  "person_id": "a50e8400-e29b-41d4-a716-446655440020",
  "person_name": "Mary Johnson",
  "person_email": "mary.johnson@example.com",
  "person_phone": "816-555-3333",
  "relationship": "mother",
  "other_relationship_description": null,
  "created_at": "2025-01-15T10:00:00Z",
  "updated_at": "2025-01-15T10:00:00Z"
}
```

---

### 21. PATCH `/api/households/emergency-contacts/{contact_id}/update/`

**Purpose:** Partially update an emergency contact (supports single-field updates)

**Authentication:** Required (JWT Bearer token)

**Modifiable Fields:**
- `person_id` (UUID) - Optional
- `relationship` (enum) - Optional
- `other_relationship_description` (string, max 255 chars) - Optional

**Read-Only Fields:**
- `id`
- `created_at`
- `updated_at`

**Request (Update relationship only):**
```javascript
const response = await fetch(`${apiUrl}/api/households/emergency-contacts/${contactId}/update/`, {
  method: 'PATCH',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    relationship: "father"
  })
});
```

**Request (Update to 'other' relationship with description):**
```javascript
const response = await fetch(`${apiUrl}/api/households/emergency-contacts/${contactId}/update/`, {
  method: 'PATCH',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    relationship: "other",
    other_relationship_description: "Family Friend"
  })
});
```

**Response (200 OK):**
```json
{
  "id": "c50e8400-e29b-41d4-a716-446655440030",
  "person_id": "a50e8400-e29b-41d4-a716-446655440020",
  "person_name": "Mary Johnson",
  "person_email": "mary.johnson@example.com",
  "person_phone": "816-555-3333",
  "relationship": "father",
  "other_relationship_description": null,
  "created_at": "2025-01-15T10:00:00Z",
  "updated_at": "2025-01-20T15:30:00Z"
}
```

---

### 22. DELETE `/api/households/emergency-contacts/{contact_id}/delete/`

**Purpose:** Delete an emergency contact

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/emergency-contacts/${contactId}/delete/`, {
  method: 'DELETE',
  headers: await getAuthHeaders()
});
```

**Response (204 No Content):**
No body returned

---

## User Emergency Contact Link Endpoints

### 23. GET `/api/households/user-emergency-contacts/`

**Purpose:** List all user emergency contact links

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/user-emergency-contacts/`, {
  method: 'GET',
  headers: await getAuthHeaders()
});
```

**Response (200 OK):**
```json
[
  {
    "id": "d50e8400-e29b-41d4-a716-446655440040",
    "user_id": "650e8400-e29b-41d4-a716-446655440001",
    "user_email": "john.smith@example.com",
    "emergency_contact_id": "c50e8400-e29b-41d4-a716-446655440030",
    "contact_person_name": "Mary Johnson",
    "contact_person_phone": "816-555-3333",
    "contact_relationship": "mother",
    "priority": 1,
    "created_at": "2025-01-15T10:00:00Z",
    "updated_at": "2025-01-15T10:00:00Z"
  }
]
```

---

### 24. POST `/api/households/user-emergency-contacts/`

**Purpose:** Create a new user emergency contact link

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/user-emergency-contacts/`, {
  method: 'POST',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    user_id: "650e8400-e29b-41d4-a716-446655440001",
    emergency_contact_id: "c50e8400-e29b-41d4-a716-446655440030",
    priority: 1
  })
});
```

**Required Fields:**
- `user_id` (UUID) - Must be a valid user ID
- `emergency_contact_id` (UUID) - Must be a valid emergency contact ID

**Optional Fields:**
- `priority` (integer) - Default: 1

**Validation:**
- Cannot create duplicate user-emergency contact pairings
- Each user-emergency contact combination must be unique

**Response (201 Created):**
```json
{
  "id": "d50e8400-e29b-41d4-a716-446655440041",
  "user_id": "650e8400-e29b-41d4-a716-446655440001",
  "user_email": "john.smith@example.com",
  "emergency_contact_id": "c50e8400-e29b-41d4-a716-446655440030",
  "contact_person_name": "Mary Johnson",
  "contact_person_phone": "816-555-3333",
  "contact_relationship": "mother",
  "priority": 1,
  "created_at": "2025-01-20T11:45:00Z",
  "updated_at": "2025-01-20T11:45:00Z"
}
```

**Response (400 Bad Request):**
```json
{
  "non_field_errors": ["This user-emergency contact pairing already exists."]
}
```

---

### 25. GET `/api/households/user-emergency-contacts/{link_id}/`

**Purpose:** Retrieve a specific user emergency contact link

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/user-emergency-contacts/${linkId}/`, {
  method: 'GET',
  headers: await getAuthHeaders()
});
```

**Response (200 OK):**
```json
{
  "id": "d50e8400-e29b-41d4-a716-446655440040",
  "user_id": "650e8400-e29b-41d4-a716-446655440001",
  "user_email": "john.smith@example.com",
  "emergency_contact_id": "c50e8400-e29b-41d4-a716-446655440030",
  "contact_person_name": "Mary Johnson",
  "contact_person_phone": "816-555-3333",
  "contact_relationship": "mother",
  "priority": 1,
  "created_at": "2025-01-15T10:00:00Z",
  "updated_at": "2025-01-15T10:00:00Z"
}
```

---

### 26. PATCH `/api/households/user-emergency-contacts/{link_id}/update/`

**Purpose:** Partially update a user emergency contact link (supports single-field updates)

**Authentication:** Required (JWT Bearer token)

**Modifiable Fields:**
- `user_id` (UUID) - Optional
- `emergency_contact_id` (UUID) - Optional
- `priority` (integer) - Optional

**Read-Only Fields:**
- `id`
- `created_at`
- `updated_at`

**Request (Update priority only):**
```javascript
const response = await fetch(`${apiUrl}/api/households/user-emergency-contacts/${linkId}/update/`, {
  method: 'PATCH',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    priority: 2
  })
});
```

**Response (200 OK):**
```json
{
  "id": "d50e8400-e29b-41d4-a716-446655440040",
  "user_id": "650e8400-e29b-41d4-a716-446655440001",
  "user_email": "john.smith@example.com",
  "emergency_contact_id": "c50e8400-e29b-41d4-a716-446655440030",
  "contact_person_name": "Mary Johnson",
  "contact_person_phone": "816-555-3333",
  "contact_relationship": "mother",
  "priority": 2,
  "created_at": "2025-01-15T10:00:00Z",
  "updated_at": "2025-01-20T16:00:00Z"
}
```

---

### 27. DELETE `/api/households/user-emergency-contacts/{link_id}/delete/`

**Purpose:** Delete a user emergency contact link

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/user-emergency-contacts/${linkId}/delete/`, {
  method: 'DELETE',
  headers: await getAuthHeaders()
});
```

**Response (204 No Content):**
No body returned

---

### 28. GET `/api/households/users/{user_id}/emergency-contacts/`

**Purpose:** List all emergency contacts for a specific user

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/households/users/${userId}/emergency-contacts/`, {
  method: 'GET',
  headers: await getAuthHeaders()
});
```

**Response (200 OK):**
```json
[
  {
    "id": "d50e8400-e29b-41d4-a716-446655440040",
    "user_id": "650e8400-e29b-41d4-a716-446655440001",
    "user_email": "john.smith@example.com",
    "emergency_contact_id": "c50e8400-e29b-41d4-a716-446655440030",
    "contact_person_name": "Mary Johnson",
    "contact_person_phone": "816-555-3333",
    "contact_relationship": "mother",
    "priority": 1,
    "created_at": "2025-01-15T10:00:00Z",
    "updated_at": "2025-01-15T10:00:00Z"
  }
]
```

---

## Data Models

### Household
```typescript
{
  id: UUID (read-only)
  name: string | null
  primary_contact_user_id: UUID
  primary_contact_email: string (read-only, derived)
  member_count: number (read-only, computed)
  created_at: DateTime (read-only)
  updated_at: DateTime (read-only)
}
```

### Household Member
```typescript
{
  id: UUID (read-only)
  user_id: UUID
  user_email: string (read-only, derived)
  person_id: UUID
  person_name: string (read-only, derived)
  household_id: UUID
  household_name: string (read-only, derived)
  relationship: 'spouse' | 'child'
  is_minor: boolean
  waiver_completed: boolean
  created_at: DateTime (read-only)
  updated_at: DateTime (read-only)
}
```

### Person
```typescript
{
  id: UUID (read-only)
  first_name: string
  last_name: string
  full_name: string (read-only, computed)
  email: string | null
  phone: string | null
  date_of_birth: Date | null
  gender: 'male' | 'female' | null
  created_at: DateTime (read-only)
  updated_at: DateTime (read-only)
}
```

### Emergency Contact
```typescript
{
  id: UUID (read-only)
  person_id: UUID
  person_name: string (read-only, derived)
  person_email: string (read-only, derived)
  person_phone: string (read-only, derived)
  relationship: 'spouse' | 'sibling' | 'child' | 'friend' | 'aunt' | 'uncle' | 'mother' | 'father' | 'pastor' | 'other'
  other_relationship_description: string | null
  created_at: DateTime (read-only)
  updated_at: DateTime (read-only)
}
```

### User Emergency Contact Link
```typescript
{
  id: UUID (read-only)
  user_id: UUID
  user_email: string (read-only, derived)
  emergency_contact_id: UUID
  contact_person_name: string (read-only, derived)
  contact_person_phone: string (read-only, derived)
  contact_relationship: string (read-only, derived)
  priority: number
  created_at: DateTime (read-only)
  updated_at: DateTime (read-only)
}
```

---

## Field-Level Granularity

All PATCH endpoints support **true field-level granularity**:

### ✅ Supported Update Patterns

1. **Single Field Updates**
   ```javascript
   // Update only household name
   PATCH /api/households/{id}/update/
   { "name": "New Family Name" }

   // Update only waiver status
   PATCH /api/households/members/{id}/update/
   { "waiver_completed": true }

   // Update only phone number
   PATCH /api/households/persons/{id}/update/
   { "phone": "816-555-9999" }

   // Update only priority
   PATCH /api/households/user-emergency-contacts/{id}/update/
   { "priority": 3 }
   ```

2. **Multiple Field Updates**
   ```javascript
   // Update multiple person fields
   PATCH /api/households/persons/{id}/update/
   {
     "email": "new.email@example.com",
     "phone": "816-555-8888"
   }
   ```

3. **Any Combination of Fields**
   - You can update 1 field, 2 fields, 3 fields, or any combination
   - Only include the fields you want to change
   - All other fields remain unchanged

### ❌ Read-Only Fields (Cannot Update)

These fields are automatically managed and cannot be modified:

1. **System Fields**
   - `id` - Auto-generated UUID
   - `created_at` - Set on creation
   - `updated_at` - Auto-updated on save

2. **Computed Fields**
   - `full_name` (Person) - Computed from first_name + last_name
   - `member_count` (Household) - Counted from related members

3. **Derived Fields** (from relationships)
   - `primary_contact_email`
   - `user_email`
   - `person_name`
   - `household_name`
   - `contact_person_name`
   - `contact_person_phone`
   - `contact_relationship`

### Implementation Details

All update serializers use:
- `partial=True` in view methods
- `required=False` on all modifiable fields in UpdateSerializer classes
- Foreign key fields accept UUIDs and are validated before assignment

---

## Testing Checklist

### Per-Endpoint Testing
For each endpoint, verify:
- ✅ List/Read operations return correct data structure
- ✅ Create operations with required fields only
- ✅ Create operations with all fields
- ✅ Single-field PATCH updates
- ✅ Multi-field PATCH updates
- ✅ Delete operations
- ✅ Proper error responses (400, 404)
- ✅ Authentication enforcement

### Relationship Testing
- ✅ Household → User (primary_contact_user_id validation)
- ✅ Household Member → User, Person, Household (foreign key validation)
- ✅ Emergency Contact → Person (foreign key validation)
- ✅ User Emergency Contact Link → User, Emergency Contact (foreign key + uniqueness validation)

### Business Logic Testing
- ✅ Cannot create duplicate user-emergency contact pairings
- ✅ member_count accurately reflects household member count
- ✅ Computed fields (full_name) are correctly derived
- ✅ Cascade deletes work as expected

---

## Error Handling

### Common Error Responses

**400 Bad Request - Validation Error:**
```json
{
  "field_name": ["Error message here"]
}
```

**400 Bad Request - Foreign Key Error:**
```json
{
  "primary_contact_user_id": ["User with this ID does not exist."]
}
```

**400 Bad Request - Uniqueness Error:**
```json
{
  "non_field_errors": ["This user-emergency contact pairing already exists."]
}
```

**401 Unauthorized:**
```json
{
  "detail": "Authentication credentials were not provided."
}
```

**404 Not Found:**
```json
{
  "detail": "Not found."
}
```

---

## Database Schema

### Tables
- `households` - Family units
- `household_members` - Members of households
- `persons` - Demographic information
- `emergency_contacts` - Emergency contact information
- `user_emergency_contacts` - Links users to their emergency contacts

### Relationships
- households.primary_contact_user_id → users.id (CASCADE)
- household_members.user_id → users.id (CASCADE)
- household_members.person_id → persons.id (CASCADE)
- household_members.household_id → households.id (CASCADE)
- emergency_contacts.person_id → persons.id (CASCADE)
- user_emergency_contacts.user_id → users.id (CASCADE)
- user_emergency_contacts.emergency_contact_id → emergency_contacts.id (CASCADE)

### Indexes
- households: primary_contact_user_id
- household_members: household_id, user_id, is_minor
- persons: email, (first_name, last_name)
- user_emergency_contacts: user_id, emergency_contact_id, (user_id, priority)

---

## Best Practices

1. **Always Use JWT Authentication**
   ```javascript
   headers: await getAuthHeaders()
   ```

2. **Use PATCH for Updates, Not PUT**
   - PATCH supports partial updates
   - Only send fields you want to change

3. **Validate Foreign Keys**
   - Ensure referenced users, persons, households exist before creating relationships

4. **Handle Priority Correctly**
   - Lower priority numbers = higher priority
   - Use priority to order emergency contacts

5. **Respect Read-Only Fields**
   - Don't send read-only fields in update requests
   - System fields are managed automatically

---

**End of Documentation**
