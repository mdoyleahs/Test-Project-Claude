# Roles & Permissions API Documentation

## Overview
The RBAC (Role-Based Access Control) API provides comprehensive endpoints for managing roles, permissions, and their relationships. This API follows field-level granularity principles, supporting partial updates via PATCH endpoints.

**Base URL**: `http://localhost:8001/api/`

**Authentication**: All endpoints require JWT authentication via Bearer token in the Authorization header.

---

## Database Schema

### Roles Table
```sql
Table: public.roles
- id (UUID, PRIMARY KEY)
- name (VARCHAR(50), UNIQUE, NOT NULL)
- description (TEXT, NULLABLE)
- is_active (BOOLEAN, DEFAULT true)
- created_at (TIMESTAMP, DEFAULT now())
- updated_at (TIMESTAMP, DEFAULT now())
```

### Permissions Table
```sql
Table: public.permissions
- id (UUID, PRIMARY KEY)
- name (VARCHAR(100), UNIQUE, NOT NULL)
- description (TEXT, NULLABLE)
- resource (ENUM permission_resource, NOT NULL)
- action (ENUM permission_action, NOT NULL)
- is_active (BOOLEAN, DEFAULT true)
- created_at (TIMESTAMP, DEFAULT now())
- updated_at (TIMESTAMP, DEFAULT now())

Enums:
- permission_resource: profiles, events, signups, donations, users, roles, permissions, reports, system
- permission_action: create, read, update, delete, manage
```

### Role Permissions Table
```sql
Table: public.role_permissions
- id (UUID, PRIMARY KEY)
- role_id (UUID, FOREIGN KEY -> roles.id, NOT NULL)
- permission_id (UUID, FOREIGN KEY -> permissions.id, NOT NULL)
- granted_by (UUID, FOREIGN KEY -> users.id, NULLABLE)
- granted_at (TIMESTAMP, DEFAULT now())
- created_at (TIMESTAMP, DEFAULT now())
- UNIQUE CONSTRAINT: (role_id, permission_id)
```

---

## Role Endpoints

### 1. List All Roles
**GET** `/api/roles/`

**Description**: Retrieve a list of all roles in the system.

**Response** (200 OK):
```json
[
  {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "name": "Super Admin",
    "description": "Full system access",
    "is_active": true,
    "created_at": "2025-10-13T12:00:00Z",
    "updated_at": "2025-10-13T12:00:00Z"
  }
]
```

---

### 2. Create a New Role
**POST** `/api/roles/`

**Description**: Create a new role in the system.

**Request Body**:
```json
{
  "name": "Event Manager",
  "description": "Manages events and registrations",
  "is_active": true
}
```

**Field Requirements**:
- `name` (required, string, max 50 chars, unique)
- `description` (optional, string)
- `is_active` (optional, boolean, default: true)

**Response** (201 Created):
```json
{
  "id": "234e5678-e89b-12d3-a456-426614174001",
  "name": "Event Manager",
  "description": "Manages events and registrations",
  "is_active": true,
  "created_at": "2025-10-13T12:05:00Z",
  "updated_at": "2025-10-13T12:05:00Z"
}
```

**Error Response** (400 Bad Request):
```json
{
  "error": "Role with this name already exists."
}
```

---

### 3. Get Role by ID
**GET** `/api/roles/<role_id>/`

**Description**: Retrieve details of a specific role by its UUID.

**URL Parameters**:
- `role_id` (UUID, required)

**Response** (200 OK):
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "name": "Super Admin",
  "description": "Full system access",
  "is_active": true,
  "created_at": "2025-10-13T12:00:00Z",
  "updated_at": "2025-10-13T12:00:00Z"
}
```

**Error Response** (404 Not Found):
```json
{
  "error": "Role not found."
}
```

---

### 4. Update Role (Partial Updates)
**PATCH** `/api/roles/<role_id>/update/`

**Description**: Update a role with field-level granularity. All fields are optional - update one, multiple, or any combination.

**URL Parameters**:
- `role_id` (UUID, required)

**Modifiable Fields**:
- `name` (optional, string, max 50 chars, unique)
- `description` (optional, string)
- `is_active` (optional, boolean)

**Read-Only Fields**:
- `id`
- `created_at`
- `updated_at`

**Example 1: Update Single Field (name)**
```json
{
  "name": "Event Coordinator"
}
```

**Example 2: Update Single Field (is_active)**
```json
{
  "is_active": false
}
```

**Example 3: Update Multiple Fields**
```json
{
  "name": "Senior Event Manager",
  "description": "Senior-level event management role",
  "is_active": true
}
```

**Response** (200 OK):
```json
{
  "id": "234e5678-e89b-12d3-a456-426614174001",
  "name": "Event Coordinator",
  "description": "Manages events and registrations",
  "is_active": true,
  "created_at": "2025-10-13T12:05:00Z",
  "updated_at": "2025-10-13T12:10:00Z"
}
```

**Error Responses**:
- **404 Not Found**: Role not found
- **400 Bad Request**: Role with this name already exists

---

### 5. Delete Role
**DELETE** `/api/roles/<role_id>/delete/`

**Description**: Delete a role from the system. This will cascade delete all role-permission relationships.

**URL Parameters**:
- `role_id` (UUID, required)

**Response** (200 OK):
```json
{
  "message": "Role \"Event Manager\" deleted successfully."
}
```

**Error Response** (404 Not Found):
```json
{
  "error": "Role not found."
}
```

---

## Role Permission Management Endpoints

### 6. Get Role Permissions
**GET** `/api/roles/<role_id>/permissions/`

**Description**: Retrieve all permissions associated with a specific role.

**URL Parameters**:
- `role_id` (UUID, required)

**Response** (200 OK):
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "name": "Event Manager",
  "description": "Manages events and registrations",
  "is_active": true,
  "created_at": "2025-10-13T12:00:00Z",
  "updated_at": "2025-10-13T12:00:00Z",
  "permissions": [
    {
      "id": "345e6789-e89b-12d3-a456-426614174002",
      "name": "events:create",
      "description": "Create new events",
      "resource": "events",
      "action": "create",
      "is_active": true,
      "created_at": "2025-10-13T11:00:00Z",
      "updated_at": "2025-10-13T11:00:00Z"
    },
    {
      "id": "456e7890-e89b-12d3-a456-426614174003",
      "name": "events:update",
      "description": "Update existing events",
      "resource": "events",
      "action": "update",
      "is_active": true,
      "created_at": "2025-10-13T11:00:00Z",
      "updated_at": "2025-10-13T11:00:00Z"
    }
  ]
}
```

**Error Response** (404 Not Found):
```json
{
  "error": "Role not found."
}
```

---

### 7. Add Permission to Role
**POST** `/api/roles/<role_id>/permissions/add/`

**Description**: Assign a permission to a role.

**URL Parameters**:
- `role_id` (UUID, required)

**Request Body**:
```json
{
  "permission_id": "345e6789-e89b-12d3-a456-426614174002",
  "granted_by": "789e0123-e89b-12d3-a456-426614174004"
}
```

**Field Requirements**:
- `permission_id` (required, UUID)
- `granted_by` (optional, UUID - ID of user granting the permission)

**Response** (201 Created):
```json
{
  "id": "567e8901-e89b-12d3-a456-426614174005",
  "role": "123e4567-e89b-12d3-a456-426614174000",
  "permission": "345e6789-e89b-12d3-a456-426614174002",
  "granted_by": "789e0123-e89b-12d3-a456-426614174004",
  "granted_at": "2025-10-13T12:15:00Z",
  "created_at": "2025-10-13T12:15:00Z",
  "role_details": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "name": "Event Manager",
    "description": "Manages events and registrations",
    "is_active": true,
    "created_at": "2025-10-13T12:00:00Z",
    "updated_at": "2025-10-13T12:00:00Z"
  },
  "permission_details": {
    "id": "345e6789-e89b-12d3-a456-426614174002",
    "name": "events:create",
    "description": "Create new events",
    "resource": "events",
    "action": "create",
    "is_active": true,
    "created_at": "2025-10-13T11:00:00Z",
    "updated_at": "2025-10-13T11:00:00Z"
  }
}
```

**Error Responses**:
- **404 Not Found**: Role or permission not found
- **400 Bad Request**: Permission already assigned to this role
- **400 Bad Request**: Permission does not exist

---

### 8. Remove Permission from Role
**DELETE** `/api/roles/<role_id>/permissions/remove/<permission_id>/`

**Description**: Remove a permission from a role.

**URL Parameters**:
- `role_id` (UUID, required)
- `permission_id` (UUID, required)

**Response** (200 OK):
```json
{
  "message": "Permission \"events:create\" removed from role \"Event Manager\" successfully."
}
```

**Error Responses**:
- **404 Not Found**: Role not found
- **404 Not Found**: Permission not found
- **404 Not Found**: Permission not assigned to this role

---

## Permission Endpoints

### 9. List All Permissions
**GET** `/api/permissions/`

**Description**: Retrieve a list of all permissions in the system.

**Response** (200 OK):
```json
[
  {
    "id": "345e6789-e89b-12d3-a456-426614174002",
    "name": "events:create",
    "description": "Create new events",
    "resource": "events",
    "action": "create",
    "is_active": true,
    "created_at": "2025-10-13T11:00:00Z",
    "updated_at": "2025-10-13T11:00:00Z"
  },
  {
    "id": "456e7890-e89b-12d3-a456-426614174003",
    "name": "events:update",
    "description": "Update existing events",
    "resource": "events",
    "action": "update",
    "is_active": true,
    "created_at": "2025-10-13T11:00:00Z",
    "updated_at": "2025-10-13T11:00:00Z"
  }
]
```

---

### 10. Get Permission by ID
**GET** `/api/permissions/<permission_id>/`

**Description**: Retrieve details of a specific permission by its UUID.

**URL Parameters**:
- `permission_id` (UUID, required)

**Response** (200 OK):
```json
{
  "id": "345e6789-e89b-12d3-a456-426614174002",
  "name": "events:create",
  "description": "Create new events",
  "resource": "events",
  "action": "create",
  "is_active": true,
  "created_at": "2025-10-13T11:00:00Z",
  "updated_at": "2025-10-13T11:00:00Z"
}
```

**Error Response** (404 Not Found):
```json
{
  "error": "Permission not found."
}
```

---

### 11. Update Permission (Partial Updates)
**PATCH** `/api/permissions/<permission_id>/update/`

**Description**: Update a permission with field-level granularity. All fields are optional - update one, multiple, or any combination.

**URL Parameters**:
- `permission_id` (UUID, required)

**Modifiable Fields**:
- `name` (optional, string, max 100 chars, unique)
- `description` (optional, string)
- `resource` (optional, enum: profiles, events, signups, donations, users, roles, permissions, reports, system)
- `action` (optional, enum: create, read, update, delete, manage)
- `is_active` (optional, boolean)

**Read-Only Fields**:
- `id`
- `created_at`
- `updated_at`

**Example 1: Update Single Field (description)**
```json
{
  "description": "Allows creation of new events in the system"
}
```

**Example 2: Update Single Field (is_active)**
```json
{
  "is_active": false
}
```

**Example 3: Update Multiple Fields**
```json
{
  "name": "events:manage",
  "description": "Full management of events",
  "action": "manage"
}
```

**Response** (200 OK):
```json
{
  "id": "345e6789-e89b-12d3-a456-426614174002",
  "name": "events:create",
  "description": "Allows creation of new events in the system",
  "resource": "events",
  "action": "create",
  "is_active": true,
  "created_at": "2025-10-13T11:00:00Z",
  "updated_at": "2025-10-13T12:20:00Z"
}
```

**Error Responses**:
- **404 Not Found**: Permission not found
- **400 Bad Request**: Permission with this name already exists
- **400 Bad Request**: Invalid resource or action value

---

## Field-Level Granularity Examples

### Roles - Single Field Updates

**Update only the name:**
```bash
PATCH /api/roles/123e4567-e89b-12d3-a456-426614174000/update/
{
  "name": "Senior Event Manager"
}
```

**Update only the description:**
```bash
PATCH /api/roles/123e4567-e89b-12d3-a456-426614174000/update/
{
  "description": "Updated role description"
}
```

**Update only the active status:**
```bash
PATCH /api/roles/123e4567-e89b-12d3-a456-426614174000/update/
{
  "is_active": false
}
```

### Permissions - Single Field Updates

**Update only the name:**
```bash
PATCH /api/permissions/345e6789-e89b-12d3-a456-426614174002/update/
{
  "name": "events:full_access"
}
```

**Update only the action:**
```bash
PATCH /api/permissions/345e6789-e89b-12d3-a456-426614174002/update/
{
  "action": "manage"
}
```

**Update only the resource:**
```bash
PATCH /api/permissions/345e6789-e89b-12d3-a456-426614174002/update/
{
  "resource": "donations"
}
```

---

## Error Codes

| Status Code | Description |
|------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error, duplicate entry) |
| 401 | Unauthorized (missing or invalid JWT token) |
| 404 | Not Found (role/permission doesn't exist) |
| 500 | Internal Server Error |

---

## Authentication

All endpoints require a valid JWT Bearer token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

To obtain a JWT token, authenticate via the `/api/auth/login/` endpoint.

---

## Security Notes

1. **Superadmin Access**: These endpoints should be restricted to superadmin users only.
2. **Cascade Deletes**: Deleting a role will automatically remove all role-permission relationships.
3. **Unique Constraints**: Role names and permission names must be unique across the system.
4. **System Roles**: Consider implementing additional protection for system-defined roles (is_system_role flag).

---

## Testing Checklist

- ✅ List all roles
- ✅ Create a new role
- ✅ Get role by ID
- ✅ Update role (single field)
- ✅ Update role (multiple fields)
- ✅ Update role (each field individually: name, description, is_active)
- ✅ Delete role
- ✅ Get role permissions
- ✅ Add permission to role
- ✅ Remove permission from role
- ✅ List all permissions
- ✅ Get permission by ID
- ✅ Update permission (single field)
- ✅ Update permission (multiple fields)
- ✅ Update permission (each field individually: name, description, resource, action, is_active)
- ✅ Test duplicate name validation for roles
- ✅ Test duplicate name validation for permissions
- ✅ Test duplicate permission assignment to role
- ✅ Test cascade delete of role-permission relationships

---

## Curl Examples

### Create a Role
```bash
curl -X POST http://localhost:8001/api/roles/ \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Event Manager",
    "description": "Manages events and registrations"
  }'
```

### Update a Role (Single Field)
```bash
curl -X PATCH http://localhost:8001/api/roles/123e4567-e89b-12d3-a456-426614174000/update/ \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "is_active": false
  }'
```

### Add Permission to Role
```bash
curl -X POST http://localhost:8001/api/roles/123e4567-e89b-12d3-a456-426614174000/permissions/add/ \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "permission_id": "345e6789-e89b-12d3-a456-426614174002"
  }'
```

### Update a Permission (Single Field)
```bash
curl -X PATCH http://localhost:8001/api/permissions/345e6789-e89b-12d3-a456-426614174002/update/ \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Updated permission description"
  }'
```

---

## Endpoint Summary

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/roles/` | List all roles |
| POST | `/api/roles/` | Create a new role |
| GET | `/api/roles/<role_id>/` | Get role by ID |
| PATCH | `/api/roles/<role_id>/update/` | Update role (partial) |
| DELETE | `/api/roles/<role_id>/delete/` | Delete role |
| GET | `/api/roles/<role_id>/permissions/` | Get role permissions |
| POST | `/api/roles/<role_id>/permissions/add/` | Add permission to role |
| DELETE | `/api/roles/<role_id>/permissions/remove/<permission_id>/` | Remove permission from role |
| GET | `/api/permissions/` | List all permissions |
| GET | `/api/permissions/<permission_id>/` | Get permission by ID |
| PATCH | `/api/permissions/<permission_id>/update/` | Update permission (partial) |

---

**Last Updated**: October 13, 2025
**API Version**: 1.0
**Django App**: `apps.rbac`
