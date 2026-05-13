# Authentication API Documentation

## Overview
The Authentication API handles user registration, login, logout, JWT token management, profile management, and role-based access control (RBAC). The system uses **JWT authentication exclusively** with refresh tokens for secure, stateless authentication.

**Last Updated:** 2025-10-13

## Base URL
All endpoints are prefixed with: `/api/auth/`

---

## Authentication System

### JWT Authentication (Primary)
- **Access Token Lifetime:** 60 minutes
- **Refresh Token Lifetime:** 7 days
- **Token Type:** Bearer token in Authorization header
- **Storage:** Client-side (localStorage recommended)

### Features
- User registration with automatic profile creation
- JWT-based authentication
- Role-based access control (RBAC)
- Profile management with address and emergency contacts
- Communication preferences
- Household management
- Password change functionality

---

## Endpoints

### 1. POST `/api/auth/register/`

**Purpose:** Register a new user account

**Authentication:** None (Public)

**Request Payload:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "password_confirm": "SecurePassword123!",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "816-555-0100",
  "date_of_birth": "1990-01-15"
}
```

**Required Fields:**
- `email` (string) - Must be unique and valid email
- `password` (string) - Must meet password requirements
- `password_confirm` (string) - Must match password
- `first_name` (string)
- `last_name` (string)

**Optional Fields:**
- `phone` (string)
- `date_of_birth` (string, format: "YYYY-MM-DD")

**What Gets Created:**
1. **User** record with email and hashed password
2. **Person** record with personal information
3. **Profile** record linking User to Person

**Response (201 Created):**
```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "email_verified": false,
    "is_active": true,
    "is_staff": false,
    "first_name": "John",
    "last_name": "Doe",
    "profile": {
      "id": "650e8400-e29b-41d4-a716-446655440000",
      "person": {
        "id": "750e8400-e29b-41d4-a716-446655440000",
        "first_name": "John",
        "last_name": "Doe",
        "email": "user@example.com",
        "phone": "816-555-0100",
        "date_of_birth": "1990-01-15",
        "gender": null
      },
      "address": null,
      "preferred_language": "english",
      "volunteer_availability": null,
      "days_available": [],
      "has_volunteered_before": false,
      "profile_complete": false
    },
    "roles": [],
    "emergency_contacts": [],
    "communication_preferences": null
  },
  "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "message": "Registration successful"
}
```

**Response (400 Bad Request):**
```json
{
  "email": ["User with this email already exists."],
  "password": ["This password is too common."]
}
```

---

### 2. POST `/api/auth/token/`

**Purpose:** Login and obtain JWT access and refresh tokens

**Authentication:** None (Public)

**Request Payload:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response (200 OK):**
```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "is_staff": false,
    "is_superuser": false
  }
}
```

**JWT Token Claims:**
```json
{
  "token_type": "access",
  "exp": 1699999999,
  "iat": 1699996399,
  "jti": "abc123...",
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "roles": ["volunteer", "donor"]
}
```

**Response (401 Unauthorized):**
```json
{
  "detail": "No active account found with the given credentials"
}
```

---

### 3. POST `/api/auth/token/refresh/`

**Purpose:** Refresh an expired access token using a refresh token

**Authentication:** None (uses refresh token in body)

**Request Payload:**
```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

**Response (200 OK):**
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

---

### 4. POST `/api/auth/token/verify/`

**Purpose:** Verify if a JWT token is valid

**Authentication:** None

**Request Payload:**
```json
{
  "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

**Response (200 OK):**
```json
{}
```

**Response (401 Unauthorized):**
```json
{
  "detail": "Token is invalid or expired",
  "code": "token_not_valid"
}
```

---

### 5. POST `/api/auth/jwt-logout/`

**Purpose:** Logout (client should delete tokens)

**Authentication:** Required (JWT Bearer token)

**Response (200 OK):**
```json
{
  "detail": "Successfully logged out"
}
```

**Note:** In JWT authentication, logout is primarily handled client-side by deleting tokens. This endpoint is provided for consistency but doesn't invalidate tokens server-side (unless token blacklisting is implemented).

---

### 6. GET `/api/auth/user/`

**Purpose:** Get current authenticated user details

**Authentication:** Required (JWT Bearer token)

**Request:**
```javascript
const response = await fetch(`${apiUrl}/api/auth/user/`, {
  method: 'GET',
  headers: await getAuthHeaders()
});
```

**Response (200 OK):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "email_verified": false,
  "is_active": true,
  "last_login": "2025-10-10T14:30:00Z",
  "created_at": "2025-10-01T10:00:00Z",
  "updated_at": "2025-10-10T14:30:00Z",
  "profile": {
    "id": "650e8400-e29b-41d4-a716-446655440000",
    "person": {
      "id": "750e8400-e29b-41d4-a716-446655440000",
      "first_name": "John",
      "last_name": "Doe",
      "email": "user@example.com",
      "phone": "816-555-0100",
      "date_of_birth": "1990-01-15",
      "gender": "male"
    },
    "address": {
      "id": "850e8400-e29b-41d4-a716-446655440000",
      "address_type": "persons_address",
      "street": "123 Main St",
      "line_2": "Apt 4B",
      "city": "Kansas City",
      "state": "Missouri",
      "zip": "64106",
      "country": "USA"
    },
    "preferred_language": "english",
    "volunteer_availability": "weekly",
    "days_available": ["monday", "wednesday", "friday"],
    "has_volunteered_before": true,
    "profile_complete": true
  },
  "roles": [
    {
      "id": "950e8400-e29b-41d4-a716-446655440000",
      "role": {
        "id": "a50e8400-e29b-41d4-a716-446655440000",
        "name": "volunteer",
        "description": "Volunteer access",
        "is_active": true,
        "permissions": []
      },
      "assigned_at": "2025-10-01T10:00:00Z",
      "is_active": true
    }
  ],
  "emergency_contacts": [
    {
      "id": "b50e8400-e29b-41d4-a716-446655440000",
      "emergency_contact": {
        "id": "c50e8400-e29b-41d4-a716-446655440001",
        "person": {
          "id": "c50e8400-e29b-41d4-a716-446655440000",
          "first_name": "Jane",
          "last_name": "Doe",
          "email": "jane@example.com",
          "phone": "816-555-0200",
          "date_of_birth": null,
          "gender": "female"
        },
        "relationship": "spouse",
        "other_relationship_description": null
      },
      "priority": 1,
      "created_at": "2025-10-01T10:00:00Z",
      "updated_at": "2025-10-01T10:00:00Z"
    }
  ],
  "communication_preferences": {
    "email_enabled": true,
    "sms_enabled": false,
    "phone_enabled": false,
    "newsletter_enabled": true
  }
}
```

---

### 7. GET `/api/auth/check/`

**Purpose:** Check if user is authenticated (useful for initial app load)

**Authentication:** Optional

**Response (200 OK - Authenticated):**
```json
{
  "isAuthenticated": true,
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "is_staff": false,
    "first_name": "John",
    "last_name": "Doe",
    "profile": { /* full profile data */ }
  },
  "profileComplete": true
}
```

**Response (200 OK - Not Authenticated):**
```json
{
  "isAuthenticated": false,
  "user": null,
  "profileComplete": false
}
```

---

### 8. GET `/api/auth/profile-completion/`

**Purpose:** Check profile completion status

**Authentication:** Required (JWT Bearer token)

**Response (200 OK):**
```json
{
  "profileComplete": true,
  "hasAddress": true,
  "hasPhone": true
}
```

---

### 9. POST `/api/auth/profile-completion/`

**Purpose:** Mark profile as complete

**Authentication:** Required (JWT Bearer token)

**Response (200 OK):**
```json
{
  "message": "Profile marked as complete",
  "profileComplete": true
}
```

---

### 10. PATCH `/api/auth/profile/update/`

**Purpose:** Update user profile with complete information

**Authentication:** Required (JWT Bearer token)

**Request Payload:**
```json
{
  "phone": "816-555-0100",
  "date_of_birth": "1990-01-15",
  "gender": "male",
  "preferred_language": "english",
  "volunteer_availability": "weekly",
  "days_available": ["monday", "wednesday", "friday"],
  "address": {
    "street": "123 Main St",
    "line_2": "Apt 4B",
    "city": "Kansas City",
    "state": "Missouri",
    "zip": "64106",
    "country": "USA"
  },
  "emergency_contact": {
    "first_name": "Jane",
    "last_name": "Doe",
    "email": "jane@example.com",
    "phone": "816-555-0200",
    "relationship": "spouse",
    "other_relationship_description": null,  // Required when relationship='other'
    "gender": "female"
  },
  "communication_preferences": {
    "email_enabled": true,
    "sms_enabled": false,
    "phone_enabled": false,
    "newsletter_enabled": true
  }
}
```

**All Fields Are Optional** - You can update any combination of fields

**Response (200 OK):**
```json
{
  "message": "Profile updated successfully",
  "profileComplete": true
}
```

---

### 11. POST `/api/auth/change-password/`

**Purpose:** Change user password

**Authentication:** Required (JWT Bearer token)

**Request Payload:**
```json
{
  "old_password": "OldPassword123!",
  "new_password": "NewSecurePassword123!",
  "new_password_confirm": "NewSecurePassword123!"
}
```

**Response (200 OK):**
```json
{
  "message": "Password changed successfully"
}
```

**Response (400 Bad Request):**
```json
{
  "old_password": ["Old password is not correct"],
  "new_password": ["Password fields didn't match."]
}
```

---

## Data Models

### User Object
```typescript
interface User {
  id: string;                              // UUID
  email: string;                           // Unique email address
  email_verified: boolean;                 // Email verification status
  household: Household | null;             // Optional household (ForeignKey)
  is_active: boolean;                      // Account active status
  is_staff: boolean;                       // Staff access flag
  is_superuser: boolean;                   // Superuser access flag
  last_login: string | null;               // Last login timestamp
  created_at: string;                      // Account creation date
  updated_at: string;                      // Last update date
  profile: Profile;                        // Full profile object
  roles: UserRole[];                       // Assigned roles
  emergency_contacts: UserEmergencyContact[];  // Array of emergency contact links
  communication_preferences: CommunicationPreferences | null;
}
```

### Profile Object
```typescript
interface Profile {
  id: string;
  person: Person;
  address: Address | null;
  preferred_language: 'english' | 'spanish';
  volunteer_availability: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'never' | null;
  days_available: DayOfWeek[];             // Array of available days
  has_volunteered_before: boolean;
  profile_complete: boolean;
}
```

### Person Object
```typescript
interface Person {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  date_of_birth: string | null;           // Format: "YYYY-MM-DD"
  gender: 'male' | 'female' | null;
}
```

### Address Object
```typescript
interface Address {
  id: string;
  address_type: 'ministry_location' | 'persons_address' | null;
  street: string;
  line_2: string | null;
  city: string;
  state: string;
  zip: string;
  country: string;                         // Default: "USA"
}
```

### Role Object
```typescript
interface Role {
  id: string;
  name: string;                            // Unique role name
  description: string | null;
  is_active: boolean;
  permissions: Permission[];
}
```

### Permission Object
```typescript
interface Permission {
  id: string;
  name: string;                            // Unique permission name
  description: string | null;
  resource: PermissionResource;
  action: PermissionAction;
  is_active: boolean;
}

type PermissionResource =
  | 'profiles' | 'events' | 'signups' | 'donations'
  | 'users' | 'roles' | 'permissions' | 'reports' | 'system';

type PermissionAction = 'create' | 'read' | 'update' | 'delete' | 'manage';
```

### Emergency Contact Object
```typescript
interface EmergencyContact {
  id: string;
  person_id: string;
  person: Person;
  relationship: EmergencyContactRelationship;
  other_relationship_description: string | null;
  created_at: string;
  updated_at: string;
}

type EmergencyContactRelationship =
  | 'spouse' | 'sibling' | 'child' | 'friend'
  | 'aunt' | 'uncle' | 'mother' | 'father' | 'pastor' | 'other';
```

### User Emergency Contact Link Object
```typescript
interface UserEmergencyContact {
  id: string;
  user_id: string;
  emergency_contact_id: string;
  emergency_contact: EmergencyContact;      // Nested emergency contact data
  priority: number;                         // Lower number = higher priority
  created_at: string;
  updated_at: string;
}
```

### Communication Preferences Object
```typescript
interface CommunicationPreferences {
  email_enabled: boolean;
  sms_enabled: boolean;
  phone_enabled: boolean;
  newsletter_enabled: boolean;
}
```

### Household Object
```typescript
interface Household {
  id: string;
  name: string | null;
  primary_contact_user_id: string;         // User who manages household
  created_at: string;
  updated_at: string;
}
```

### Household Member Object
```typescript
interface HouseholdMember {
  id: string;
  household_id: string;
  user_id: string;
  person_id: string;
  relationship: 'spouse' | 'sibling' | 'child';
  is_minor: boolean;
  waiver_completed: boolean;
  created_at: string;
  updated_at: string;
}
```

---

## Database Schema

### Tables Managed by Authentication App

**users** (11 columns)
- id, email, password, email_verified
- household_id (UUID ForeignKey to households.id, nullable)
- is_active, is_staff, is_superuser, last_login
- created_at, updated_at

**persons** (9 columns)
- id, first_name, last_name, email, phone
- date_of_birth, gender, created_at, updated_at

**profiles** (11 columns)
- id, user_id, person_id, address_id
- preferred_language, volunteer_availability
- has_volunteered_before, profile_complete, days_available (JSONB)
- created_at, updated_at

**roles** (6 columns)
- id, name, description, is_active, created_at, updated_at

**permissions** (8 columns)
- id, name, description, resource, action
- is_active, created_at, updated_at

**user_roles** (8 columns)
- id, user_id, role_id, assigned_by, assigned_at
- is_active, created_at, updated_at

**role_permissions** (6 columns)
- id, role_id, permission_id, granted_by, granted_at, created_at

**households** (5 columns)
- id, name, primary_contact_user_id, created_at, updated_at

**household_members** (9 columns)
- id, user_id, person_id, relationship, household_id
- is_minor, waiver_completed, created_at, updated_at

**emergency_contacts** (6 columns)
- id, person_id, relationship
- other_relationship_description (nullable - required when relationship='other')
- created_at, updated_at

**user_emergency_contacts** (6 columns)
- id, user_id, emergency_contact_id, priority
- created_at, updated_at

**communication_preferences** (8 columns)
- id, user_id, email_enabled, sms_enabled
- phone_enabled, newsletter_enabled, created_at, updated_at

**addresses** (10 columns)
- id, address_type, street, line_2, city, state, zip
- country, created_at, updated_at

---

## Role-Based Access Control (RBAC)

### How RBAC Works

1. **Roles** are created with a name and description
2. **Permissions** define what actions can be performed on which resources
3. **RolePermissions** link roles to specific permissions
4. **UserRoles** assign roles to users

### Checking Permissions

The `User` model provides methods for permission checking:

```python
# Check specific permission
user.has_perm('events.create_event')  # Returns boolean

# Check module access
user.has_module_perms('events')  # Returns boolean

# Superusers bypass all checks
user.is_superuser  # Always has all permissions
```

### Built-in Roles

Users can have multiple system roles:
- **super_admin** - Full system access (is_superuser=True)
- **admin/staff** - Administrative access (is_staff=True)
- **Custom roles** - Defined in roles table

---

## Example Usage

### Registration Flow
```javascript
// 1. Register new user
const response = await fetch(`${apiUrl}/api/auth/register/`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'SecurePassword123!',
    password_confirm: 'SecurePassword123!',
    first_name: 'John',
    last_name: 'Doe',
    phone: '816-555-0100'
  })
});

const { user, access, refresh } = await response.json();

// 2. Store tokens
localStorage.setItem('access_token', access);
localStorage.setItem('refresh_token', refresh);
```

### Login Flow
```javascript
// 1. Login
const response = await fetch(`${apiUrl}/api/auth/token/`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'SecurePassword123!'
  })
});

const { access, refresh, user } = await response.json();

// 2. Store tokens
localStorage.setItem('access_token', access);
localStorage.setItem('refresh_token', refresh);
```

### Making Authenticated Requests
```javascript
import { getAuthHeaders } from '@/shared/utils/apiConfig';

// Get current user
const response = await fetch(`${apiUrl}/api/auth/user/`, {
  method: 'GET',
  headers: await getAuthHeaders()
});

const user = await response.json();
```

### Token Refresh Flow
```javascript
// When access token expires (401 response)
const refreshToken = localStorage.getItem('refresh_token');

const response = await fetch(`${apiUrl}/api/auth/token/refresh/`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ refresh: refreshToken })
});

const { access } = await response.json();
localStorage.setItem('access_token', access);
```

### Profile Update Flow
```javascript
const response = await fetch(`${apiUrl}/api/auth/profile/update/`, {
  method: 'PATCH',
  headers: await getAuthHeaders(),
  body: JSON.stringify({
    phone: '816-555-0100',
    address: {
      street: '123 Main St',
      city: 'Kansas City',
      state: 'Missouri',
      zip: '64106'
    },
    emergency_contact: {
      first_name: 'Jane',
      last_name: 'Doe',
      phone: '816-555-0200',
      email: 'jane@example.com',
      relationship: 'spouse',
      other_relationship_description: null  // Required when relationship='other'
    }
  })
});
```

**Note:** The profile update endpoint handles emergency contact creation/update internally. It creates:
1. A `Person` record (if needed)
2. An `EmergencyContact` record
3. A `UserEmergencyContact` link with priority 1

For managing multiple emergency contacts or changing priorities, use the [User Management API](/backend/apps/users/API_DOCUMENTATION.md) emergency contact endpoints.

---

## Error Handling

All endpoints follow a standardized error response format:

```json
{
  "detail": "Human-readable error message",
  "field_name": ["Field-specific error details"]
}
```

### Common HTTP Status Codes
- `200 OK` - Successful request
- `201 Created` - Successful registration
- `400 Bad Request` - Validation error
- `401 Unauthorized` - Missing or invalid authentication
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## Password Requirements

Passwords must meet Django's default validation:
- Minimum 8 characters
- Cannot be too similar to personal information
- Cannot be a commonly used password
- Cannot be entirely numeric

---

## Testing

```bash
# Register a new user
curl -X POST http://localhost:8001/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!",
    "password_confirm": "TestPass123!",
    "first_name": "Test",
    "last_name": "User"
  }'

# Login (get JWT tokens)
curl -X POST http://localhost:8001/api/auth/token/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!"
  }'

# Get current user (requires token)
curl -X GET http://localhost:8001/api/auth/user/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# Refresh token
curl -X POST http://localhost:8001/api/auth/token/refresh/ \
  -H "Content-Type: application/json" \
  -d '{
    "refresh": "YOUR_REFRESH_TOKEN"
  }'

# Update profile
curl -X PATCH http://localhost:8001/api/auth/profile/update/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "816-555-0100",
    "address": {
      "street": "123 Main St",
      "city": "Kansas City",
      "state": "Missouri",
      "zip": "64106"
    }
  }'
```

---

## Architecture Notes

### Models Match Database Exactly
All models use `managed = False` and map to existing database tables. The authentication app manages:
- User accounts and authentication
- Person entities (name, contact info)
- User profiles (extended user data)
- Roles and permissions (RBAC)
- Households and household members
- Emergency contacts
- Communication preferences
- Addresses

### Emergency Contact System
The system uses a many-to-many relationship for emergency contacts:
- Users can have **multiple** emergency contacts
- Each emergency contact link has a **priority** field (lower = higher priority)
- Emergency contacts are stored as:
  1. `Person` record (name, phone, email, demographics)
  2. `EmergencyContact` record (links person to relationship type)
  3. `UserEmergencyContact` record (junction table linking user to emergency contact with priority)
- Use the [User Management API](/backend/apps/users/API_DOCUMENTATION.md) for full emergency contact CRUD operations

### JWT Token Structure
Tokens include custom claims:
- `user_id` - User's UUID
- `email` - User's email address
- `roles` - Array of role names for frontend RBAC

### Profile Completion
Profile is considered complete when:
- User has an address
- User has a phone number
- User has marked profile as complete

---

## Migration Notes (January 2025)

### Database Schema Verified & Fixed
- ✅ All 13 authentication tables verified against Docker database
- ✅ Fixed `User.household_id` to use proper ForeignKey relationship
- ✅ Fixed `EmergencyContact.other_relationship_description` field (now included)
- ✅ Fixed import locations for `UserEmergencyContact` model
- ✅ All relationships and foreign keys correct
- ✅ All enums match database enums
- ✅ Models now properly reflect database schema

### Changes Made (2025-01-13)
1. **User Model**: Changed `household_id` from `UUIDField` to `ForeignKey(Household)`
   - Enables direct relationship traversal: `user.household`
   - Maintains backward compatibility with `db_column='household_id'`

2. **EmergencyContact Model**: Already includes `other_relationship_description` field
   - Located in `apps.households.models`
   - Required when `relationship='other'`

3. **Import Fixes**: Corrected `UserEmergencyContact` import in views.py
   - Now imports from `apps.households.models` (correct location)

4. **API Documentation**: Updated to reflect actual database structure
   - All model interfaces updated
   - All examples include `other_relationship_description` field
