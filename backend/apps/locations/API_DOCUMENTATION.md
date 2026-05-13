# Locations API Documentation

## Overview
The Locations API manages ministry locations and their associated addresses. Each location can have an associated address, and addresses can be shared between multiple locations.

**Last Updated:** 2025-10-11 (Updated to include address_type field)

## Base URL
All endpoints are prefixed with: `/api/locations/`

---

## Endpoints

### 1. GET `/api/locations/`

**Purpose:** Get all locations with their addresses

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/locations/`, {
  method: 'GET',
  headers: await getAuthHeaders()
});
```

**Response (200 OK):**
```json
{
  "status": "success",
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Kansas City Dream Center",
      "address_type": "ministry_location",
      "street_address": "1000 E 11th St",
      "address_line_2": "Suite 200",
      "city": "Kansas City",
      "state": "Missouri",
      "postal_code": "64106",
      "country": "USA",
      "created_at": "2025-09-15T10:30:00Z"
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "title": "Community Outreach Center",
      "address_type": "ministry_location",
      "street_address": "2500 Main St",
      "address_line_2": null,
      "city": "Kansas City",
      "state": "Missouri",
      "postal_code": "64108",
      "country": "USA",
      "created_at": "2025-09-10T14:20:00Z"
    }
  ],
  "count": 2
}
```

**Response (500 Error):**
```json
{
  "status": "error",
  "message": "Error message here"
}
```

---

### 2. POST `/api/locations/`

**Purpose:** Create a new location with address

**Authentication:** Required (JWT Bearer token)

**Request Payload:**
```json
{
  "title": "North Campus Ministry",
  "address_type": "ministry_location",
  "street_address": "3500 Broadway Blvd",
  "address_line_2": "Building A",
  "city": "Kansas City",
  "state": "Missouri",
  "postal_code": "64111",
  "country": "USA"
}
```

**Required Fields:**
- `title` (string) - Name of the location

**Optional Fields (for address):**
- `address_type` (string, default: "ministry_location") - Type of address: "ministry_location" or "persons_address"
- `street_address` (string)
- `address_line_2` (string, nullable)
- `city` (string)
- `state` (string)
- `postal_code` (string)
- `country` (string, default: "USA")

**Note:** You can create a location without an address by only providing `title`. The address fields are optional.

**Response (201 Created):**
```json
{
  "status": "success",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440002",
    "title": "North Campus Ministry",
    "address_type": "ministry_location",
    "street_address": "3500 Broadway Blvd",
    "address_line_2": "Building A",
    "city": "Kansas City",
    "state": "Missouri",
    "postal_code": "64111",
    "country": "USA",
    "created_at": "2025-10-04T16:45:00Z"
  }
}
```

**Response (400 Bad Request):**
```json
{
  "status": "error",
  "message": "Validation failed",
  "errors": {
    "title": ["This field is required."]
  }
}
```

---

### 3. GET `/api/locations/<location_id>/`

**Purpose:** Get detailed information for a specific location

**Authentication:** Required (JWT Bearer token)

**URL Parameters:**
- `location_id` (UUID) - The unique identifier of the location

**Request:**
```javascript
const locationId = "550e8400-e29b-41d4-a716-446655440000";
const response = await fetch(`${apiUrl}/api/locations/${locationId}/`, {
  method: 'GET',
  headers: await getAuthHeaders()
});
```

**Response (200 OK):**
```json
{
  "status": "success",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Kansas City Dream Center",
    "address_type": "ministry_location",
    "street_address": "1000 E 11th St",
    "address_line_2": "Suite 200",
    "city": "Kansas City",
    "state": "Missouri",
    "postal_code": "64106",
    "country": "USA",
    "created_at": "2025-09-15T10:30:00Z"
  }
}
```

**Response (404 Not Found):**
```json
{
  "status": "error",
  "message": "Location not found"
}
```

---

### 4. PATCH `/api/locations/<location_id>/`

**Purpose:** Update an existing location (partial update)

**Authentication:** Required (JWT Bearer token)

**URL Parameters:**
- `location_id` (UUID) - The unique identifier of the location

**Request Payload (all fields optional):**
```json
{
  "title": "Updated Location Name",
  "address_type": "ministry_location",
  "street_address": "4000 Oak Street",
  "city": "Kansas City",
  "state": "Kansas",
  "postal_code": "66103"
}
```

**Updatable Fields:**
- `title` (string)
- `address_type` (string) - "ministry_location" or "persons_address"
- `street_address` (string)
- `address_line_2` (string, nullable)
- `city` (string)
- `state` (string)
- `postal_code` (string)
- `country` (string)

**Update Behavior:**
- If the location has an address, it will be updated
- If the location doesn't have an address but you provide address fields, a new address will be created
- You can update just the title without affecting the address
- You can update just address fields without affecting the title

**Response (200 OK):**
```json
{
  "status": "success",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Updated Location Name",
    "address_type": "ministry_location",
    "street_address": "4000 Oak Street",
    "address_line_2": "Suite 200",
    "city": "Kansas City",
    "state": "Kansas",
    "postal_code": "66103",
    "country": "USA",
    "created_at": "2025-09-15T10:30:00Z"
  }
}
```

**Response (404 Not Found):**
```json
{
  "status": "error",
  "message": "Location not found"
}
```

**Response (400 Bad Request):**
```json
{
  "status": "error",
  "message": "Validation failed",
  "errors": {
    "postal_code": ["Enter a valid postal code."]
  }
}
```

---

### 5. DELETE `/api/locations/<location_id>/`

**Purpose:** Delete a location and its associated address

**Authentication:** Required (JWT Bearer token)

**URL Parameters:**
- `location_id` (UUID) - The unique identifier of the location

**Request:**
```javascript
const locationId = "550e8400-e29b-41d4-a716-446655440000";
const response = await fetch(`${apiUrl}/api/locations/${locationId}/`, {
  method: 'DELETE',
  headers: await getAuthHeaders()
});
```

**Deletion Behavior:**
- Deletes the location
- Also deletes the associated address **only if** no other locations are using the same address
- If other locations share the address, only the location is deleted

**Response (204 No Content):**
```json
{
  "status": "success",
  "message": "Location deleted successfully"
}
```

**Response (404 Not Found):**
```json
{
  "status": "error",
  "message": "Location not found"
}
```

---

## Data Models

### Location Object
```typescript
interface Location {
  id: string;                    // UUID
  title: string;                 // Location name
  address_type: string | null;   // Type: "ministry_location" or "persons_address"
  street_address: string | null; // Street address
  address_line_2: string | null; // Apt, Suite, etc.
  city: string | null;           // City name
  state: string | null;          // State name
  postal_code: string | null;    // ZIP/Postal code
  country: string;               // Country (default: "USA")
  created_at: string;            // ISO datetime
}
```

### Address Type Enum
```typescript
type AddressType =
  | 'ministry_location'  // For ministry/organization locations
  | 'persons_address';   // For individual person addresses
```

---

## Database Schema

### Locations Table
```sql
CREATE TABLE locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    address_id UUID REFERENCES addresses(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT now(),
    updated_at TIMESTAMP DEFAULT now()
);
```

### Addresses Table
```sql
CREATE TABLE addresses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    address_type address_type,  -- ENUM: 'ministry_location' or 'persons_address'
    street VARCHAR(255) NOT NULL,
    line_2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(50) NOT NULL,
    zip VARCHAR(20) NOT NULL,
    country VARCHAR(100) DEFAULT 'USA',
    created_at TIMESTAMP DEFAULT now(),
    updated_at TIMESTAMP DEFAULT now()
);
```

### Address Type Enum (PostgreSQL)
```sql
CREATE TYPE address_type AS ENUM ('ministry_location', 'persons_address');
```

### Relationship
- One location → One address (nullable)
- Multiple locations CAN share the same address
- Addresses are referenced by: locations, profiles, contact_inquiries, organization_settings

---

## Implementation Details

### Serializer Features
- **Flattened structure**: Address fields are flattened into the location object for easier frontend use
- **Nested creation**: When creating a location, the address is automatically created if address fields are provided
- **Nested updates**: Updating location updates or creates the associated address
- **Smart deletion**: Only deletes addresses that aren't referenced by other locations

### Performance Optimizations
- Uses `select_related('address')` to optimize database queries (JOIN instead of N+1 queries)
- Results ordered by `-created_at` (newest first)

### Field Mapping
The serializer maps database fields to more frontend-friendly names:

| Database Field | API Field        | Notes                    |
|----------------|------------------|--------------------------|
| `name`         | `title`          | Location name            |
| `address.zip`  | `postal_code`    | ZIP/Postal code          |
| `address.street` | `street_address` | Street address         |
| `address.line_2` | `address_line_2` | Secondary address line |
| `address.address_type` | `address_type` | Type of address |

---

## Example Usage

### Creating a location with address
```javascript
const response = await fetch(`${apiUrl}/api/locations/`, {
  method: 'POST',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    title: "Community Center",
    address_type: "ministry_location",
    street_address: "123 Main St",
    city: "Kansas City",
    state: "Missouri",
    postal_code: "64106",
    country: "USA"
  })
});
```

### Creating a location without address
```javascript
const response = await fetch(`${apiUrl}/api/locations/`, {
  method: 'POST',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    title: "Virtual Ministry Location"
  })
});
```

### Updating only the location name
```javascript
const response = await fetch(`${apiUrl}/api/locations/${locationId}/`, {
  method: 'PATCH',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    title: "New Location Name"
  })
});
```

### Updating only the address
```javascript
const response = await fetch(`${apiUrl}/api/locations/${locationId}/`, {
  method: 'PATCH',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    street_address: "456 Oak Ave",
    postal_code: "64108"
  })
});
```

---

## Error Handling

All endpoints follow a standardized error response format:

```json
{
  "status": "error",
  "message": "Human-readable error message",
  "errors": {
    "field_name": ["Validation error details"]
  }
}
```

### Common HTTP Status Codes
- `200 OK` - Successful GET/PATCH request
- `201 Created` - Successful POST request
- `204 No Content` - Successful DELETE request
- `400 Bad Request` - Validation error
- `401 Unauthorized` - Missing or invalid JWT token
- `404 Not Found` - Location not found
- `500 Internal Server Error` - Server error

---

## Authentication

All endpoints require JWT authentication. Include the bearer token in the Authorization header:

```javascript
headers: {
  'Authorization': `Bearer ${accessToken}`,
  'Content-Type': 'application/json'
}
```

Or use the utility function:
```javascript
headers: await getAuthHeaders()
```

---

## Testing

Use these example requests to test the API:

```bash
# List all locations
curl -X GET http://localhost:8001/api/locations/ \
  -H "Authorization: Bearer YOUR_TOKEN"

# Create a location
curl -X POST http://localhost:8001/api/locations/ \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Location",
    "address_type": "ministry_location",
    "street_address": "123 Test St",
    "city": "Kansas City",
    "state": "Missouri",
    "postal_code": "64106"
  }'

# Get a specific location
curl -X GET http://localhost:8001/api/locations/LOCATION_ID/ \
  -H "Authorization: Bearer YOUR_TOKEN"

# Update a location
curl -X PATCH http://localhost:8001/api/locations/LOCATION_ID/ \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Name"
  }'

# Delete a location
curl -X DELETE http://localhost:8001/api/locations/LOCATION_ID/ \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Migration Notes (October 2025)

### New Fields
- `address_type` field added to Address model and serializers
- Two valid values: "ministry_location" (default) or "persons_address"
- This field distinguishes between organizational and personal addresses

### No Breaking Changes
- The `address_type` field is optional with a sensible default
- Existing API calls will continue to work without modification
- Frontend can choose to use or ignore the `address_type` field
