# Documents & Media API Documentation

**Version:** 1.0
**Base URL:** `/api/media/`
**Last Updated:** 2025-10-13

## Overview

The Documents & Media API provides comprehensive endpoints for managing file uploads and storage in Azure Blob Storage. The API handles both documents (receipts, waivers, certificates, etc.) and images (featured images, logos, etc.) with complete metadata management and field-level granular updates.

**Core Features:**
- **File Upload Management** - Upload documents and images via multipart/form-data
- **Azure Blob Storage Integration** - Automatic storage with public/private containers
- **Metadata Updates** - Update metadata without replacing files
- **Field-Level Granularity** - All update endpoints support partial updates via PATCH
- **Polymorphic Relationships** - Documents can link to any entity type
- **Image Categorization** - Images organized by category for easy retrieval
- **Upload Tracking** - Records who uploaded files and when
- **Automatic Size Calculation** - File sizes stored in bytes with MB computed property

## Table of Contents

1. [Authentication](#authentication)
2. [Document Endpoints](#document-endpoints)
3. [Image Library Endpoints](#image-library-endpoints)
4. [Data Models](#data-models)
5. [Field Specifications](#field-specifications)
6. [Testing Examples](#testing-examples)

---

## Authentication

All endpoints require JWT authentication. Include JWT token in Authorization header:

\`\`\`
Authorization: Bearer <access_token>
\`\`\`

To obtain a token, use the \`/api/auth/token/\` endpoint.

---

## Document Endpoints

### 1. Upload Document

**Endpoint:** \`POST /api/media/upload/\`
**Authentication:** JWT required
**Description:** Upload a document file to Azure Blob Storage with metadata.

#### Request

**Content-Type:** \`multipart/form-data\`

**Form Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| \`file\` | file | Yes | Document file to upload |
| \`entity_type\` | string | Yes | Entity type (donation, volunteer, event, campaign, partner, user, general) |
| \`entity_id\` | uuid | Yes | ID of the related entity |
| \`document_type\` | string | Yes | Document type (receipt, waiver, certificate, report, contract, other) |
| \`container_name\` | string | No | Azure container name (default: "documents") |

#### Example Request

\`\`\`bash
curl -X POST http://localhost:8001/api/media/upload/ \\
  -H "Authorization: Bearer \$TOKEN" \\
  -F "file=@receipt.pdf" \\
  -F "entity_type=donation" \\
  -F "entity_id=550e8400-e29b-41d4-a716-446655440000" \\
  -F "document_type=receipt"
\`\`\`

#### Response (201 Created)

\`\`\`json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "entity_type": "donation",
  "entity_id": "550e8400-e29b-41d4-a716-446655440000",
  "document_type": "receipt",
  "file_name": "receipt.pdf",
  "file_size": 102400,
  "file_size_mb": 0.1,
  "mime_type": "application/pdf",
  "blob_url": "https://storage.blob.core.windows.net/documents/receipt.pdf?sas_token",
  "container_name": "documents",
  "uploaded_by": "770e8400-e29b-41d4-a716-446655440002",
  "uploader_name": "admin@kcdreamcenter.org",
  "created_at": "2025-10-13T10:30:00Z"
}
\`\`\`

#### Response (400 Bad Request)

\`\`\`json
{
  "file": ["This field is required."],
  "entity_type": ["Invalid entity_type. Must be one of: donation, volunteer, event, campaign, partner, user, general"]
}
\`\`\`

---

### 2. List Documents

**Endpoint:** \`GET /api/media/documents/\`
**Authentication:** JWT required
**Description:** Retrieve all documents with optional filtering.

#### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| \`entity_type\` | string | Filter by entity type |
| \`entity_id\` | uuid | Filter by entity ID |
| \`document_type\` | string | Filter by document type |

#### Example Requests

\`\`\`bash
# Get all documents
GET /api/media/documents/

# Filter by entity type
GET /api/media/documents/?entity_type=donation

# Filter by entity ID
GET /api/media/documents/?entity_id=550e8400-e29b-41d4-a716-446655440000

# Combine filters
GET /api/media/documents/?entity_type=donation&document_type=receipt
\`\`\`

#### Response (200 OK)

\`\`\`json
[
  {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "entity_type": "donation",
    "entity_id": "550e8400-e29b-41d4-a716-446655440000",
    "document_type": "receipt",
    "file_name": "receipt.pdf",
    "file_size_mb": 0.1,
    "mime_type": "application/pdf",
    "uploader_name": "admin@kcdreamcenter.org",
    "created_at": "2025-10-13T10:30:00Z"
  }
]
\`\`\`

---

### 3. Get Document Detail

**Endpoint:** \`GET /api/media/documents/<doc_id>/\`
**Authentication:** JWT required
**Description:** Retrieve detailed information about a specific document.

---

### 4. Update Document Metadata

**Endpoint:** \`PATCH /api/media/documents/<doc_id>/update/\`
**Authentication:** JWT required
**Description:** Update document metadata fields. **Does NOT replace the file.**

#### Supported HTTP Method
- **PATCH** (partial updates)

#### Modifiable Fields

| Field | Type | Description |
|-------|------|-------------|
| \`entity_type\` | string | Entity type reference |
| \`entity_id\` | uuid | Entity ID reference |
| \`document_type\` | string | Document type category |

#### Read-Only Fields

- \`id\`, \`created_at\` (system fields)
- \`file_name\`, \`file_size\`, \`mime_type\` (set at upload)
- \`blob_url\`, \`container_name\` (Azure storage)
- \`uploaded_by\` (uploader)

#### Example 1: Update entity_type Only

\`\`\`json
{
  "entity_type": "event"
}
\`\`\`

#### Example 2: Update Multiple Fields

\`\`\`json
{
  "entity_type": "campaign",
  "entity_id": "550e8400-e29b-41d4-a716-446655440005",
  "document_type": "contract"
}
\`\`\`

---

### 5. Delete Document

**Endpoint:** \`DELETE /api/media/documents/<doc_id>/delete/\`
**Authentication:** JWT required
**Description:** Delete a document from database and Azure Blob Storage.

---

## Image Library Endpoints

### 1. Upload Image

**Endpoint:** \`POST /api/media/images/upload/\`
**Authentication:** JWT required
**Description:** Upload an image file to Azure Blob Storage with metadata.

#### Request

**Content-Type:** \`multipart/form-data\`

**Form Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| \`file\` | image file | Yes | Image file (validated) |
| \`title\` | string | Yes | Image title |
| \`alt_text\` | string | No | Accessibility text |
| \`category\` | string | No | Image category |
| \`is_active\` | boolean | No | Active status (default: true) |

#### Response (201 Created)

\`\`\`json
{
  "id": "880e8400-e29b-41d4-a716-446655440010",
  "title": "Community Event 2025",
  "file_name": "event_hero.jpg",
  "file_size": 204800,
  "file_size_mb": 0.2,
  "mime_type": "image/jpeg",
  "blob_url": "https://storage.blob.core.windows.net/images/event_hero.jpg",
  "container_name": "images",
  "alt_text": "Volunteers at community gathering",
  "category": "event",
  "is_active": true,
  "uploaded_by": "770e8400-e29b-41d4-a716-446655440002",
  "uploader_name": "admin@kcdreamcenter.org",
  "created_at": "2025-10-13T11:00:00Z",
  "updated_at": "2025-10-13T11:00:00Z"
}
\`\`\`

---

### 2. List Images

**Endpoint:** \`GET /api/media/images/\`
**Authentication:** JWT required
**Description:** Retrieve all images with optional filtering.

#### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| \`category\` | string | Filter by category |
| \`is_active\` | boolean | Filter by active status |

---

### 3. Get Image Detail

**Endpoint:** \`GET /api/media/images/<image_id>/\`
**Authentication:** JWT required

---

### 4. Update Image Metadata

**Endpoint:** \`PATCH /api/media/images/<image_id>/update/\`
**Authentication:** JWT required
**Description:** Update image metadata fields. **Does NOT replace the image file.**

#### Supported HTTP Method
- **PATCH** (partial updates)

#### Modifiable Fields

| Field | Type | Description |
|-------|------|-------------|
| \`title\` | string | Image title |
| \`alt_text\` | string | Accessibility text |
| \`category\` | string | Image category |
| \`is_active\` | boolean | Active status |

#### Read-Only Fields

- \`id\`, \`created_at\`, \`updated_at\` (system)
- \`file_name\`, \`file_size\`, \`mime_type\` (set at upload)
- \`blob_url\`, \`container_name\` (Azure storage)
- \`uploaded_by\` (uploader)

#### Example 1: Update title Only

\`\`\`json
{
  "title": "Updated Event Hero Image"
}
\`\`\`

#### Example 2: Update alt_text Only

\`\`\`json
{
  "alt_text": "Community volunteers serving food at outdoor event"
}
\`\`\`

#### Example 3: Update Multiple Fields

\`\`\`json
{
  "title": "Fall Campaign 2025",
  "alt_text": "Volunteers distributing supplies during fall campaign",
  "category": "campaign",
  "is_active": true
}
\`\`\`

#### Response (200 OK)

Returns the complete image object with updated fields and new \`updated_at\` timestamp.

---

### 5. Delete Image

**Endpoint:** \`DELETE /api/media/images/<image_id>/delete/\`
**Authentication:** JWT required
**Description:** Delete an image from database and Azure Blob Storage.

**⚠️ Note:** If this image is referenced by other entities (events, campaigns, partners, etc.), those references will be set to NULL.

---

## Data Models

### Document Model

\`\`\`python
{
  "id": "uuid",
  "entity_type": "string",       # donation, volunteer, event, campaign, partner, user, general
  "entity_id": "uuid",
  "document_type": "string",     # receipt, waiver, certificate, report, contract, other
  "file_name": "string",
  "file_size": "integer",        # bytes
  "mime_type": "string",
  "blob_url": "string",
  "container_name": "string",
  "uploaded_by": "uuid",
  "created_at": "datetime"
}
\`\`\`

**Computed Properties:**
- \`file_size_mb\` - File size in megabytes (rounded to 2 decimals)
- \`uploader_name\` - Email of uploader

---

### ImageLibrary Model

\`\`\`python
{
  "id": "uuid",
  "title": "string",
  "file_name": "string",
  "file_size": "integer",        # bytes
  "mime_type": "string",
  "blob_url": "string",
  "container_name": "string",
  "alt_text": "string",
  "category": "string",          # volunteer_opportunity, event, campaign, partner, general
  "is_active": "boolean",
  "uploaded_by": "uuid",
  "created_at": "datetime",
  "updated_at": "datetime"
}
\`\`\`

**Computed Properties:**
- \`file_size_mb\` - File size in megabytes
- \`uploader_name\` - Email of uploader

---

## Field Specifications

### Document entity_type Enum Values

| Value | Description |
|-------|-------------|
| \`donation\` | Related to donation records |
| \`volunteer\` | Related to volunteer records |
| \`event\` | Related to event records |
| \`campaign\` | Related to campaign records |
| \`partner\` | Related to partner records |
| \`user\` | Related to user records |
| \`general\` | General purpose documents |

### Document document_type Enum Values

| Value | Description |
|-------|-------------|
| \`receipt\` | Donation receipts, payment receipts |
| \`waiver\` | Liability waivers, consent forms |
| \`certificate\` | Certificates, awards |
| \`report\` | Reports, summaries |
| \`contract\` | Contracts, agreements |
| \`other\` | Other document types |

### Image category Enum Values

| Value | Description |
|-------|-------------|
| \`volunteer_opportunity\` | Volunteer opportunity images |
| \`event\` | Event images |
| \`campaign\` | Campaign images |
| \`partner\` | Partner logos |
| \`general\` | General use images |

---

## Testing Examples

### Get JWT Token

\`\`\`bash
TOKEN=\$(curl -s -X POST http://localhost:8001/api/auth/token/ \\
  -H "Content-Type: application/json" \\
  -d '{"email": "testadmin@test.com", "password": "testpass123"}' \\
  | python3 -c "import sys, json; print(json.load(sys.stdin)['access'])")
\`\`\`

### Test 1: Upload Document

\`\`\`bash
curl -X POST http://localhost:8001/api/media/upload/ \\
  -H "Authorization: Bearer \$TOKEN" \\
  -F "file=@test_receipt.pdf" \\
  -F "entity_type=donation" \\
  -F "entity_id=550e8400-e29b-41d4-a716-446655440000" \\
  -F "document_type=receipt"
\`\`\`

### Test 2: List Documents

\`\`\`bash
curl -X GET http://localhost:8001/api/media/documents/ \\
  -H "Authorization: Bearer \$TOKEN"
\`\`\`

### Test 3: Update Document (Single Field)

\`\`\`bash
DOC_ID="660e8400-e29b-41d4-a716-446655440001"

curl -X PATCH http://localhost:8001/api/media/documents/\$DOC_ID/update/ \\
  -H "Authorization: Bearer \$TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"document_type": "report"}'
\`\`\`

### Test 4: Update Document (Multiple Fields)

\`\`\`bash
curl -X PATCH http://localhost:8001/api/media/documents/\$DOC_ID/update/ \\
  -H "Authorization: Bearer \$TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "entity_type": "campaign",
    "document_type": "contract"
  }'
\`\`\`

### Test 5: Upload Image

\`\`\`bash
curl -X POST http://localhost:8001/api/media/images/upload/ \\
  -H "Authorization: Bearer \$TOKEN" \\
  -F "file=@event_image.jpg" \\
  -F "title=Community Event 2025" \\
  -F "alt_text=Volunteers at community gathering" \\
  -F "category=event"
\`\`\`

### Test 6: List Images

\`\`\`bash
curl -X GET http://localhost:8001/api/media/images/ \\
  -H "Authorization: Bearer \$TOKEN"
\`\`\`

### Test 7: Update Image (Single Field - title)

\`\`\`bash
IMAGE_ID="880e8400-e29b-41d4-a716-446655440010"

curl -X PATCH http://localhost:8001/api/media/images/\$IMAGE_ID/update/ \\
  -H "Authorization: Bearer \$TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"title": "Updated Event Hero Image"}'
\`\`\`

### Test 8: Update Image (Single Field - alt_text)

\`\`\`bash
curl -X PATCH http://localhost:8001/api/media/images/\$IMAGE_ID/update/ \\
  -H "Authorization: Bearer \$TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"alt_text": "Volunteers serving food at outdoor event"}'
\`\`\`

### Test 9: Update Image (Multiple Fields)

\`\`\`bash
curl -X PATCH http://localhost:8001/api/media/images/\$IMAGE_ID/update/ \\
  -H "Authorization: Bearer \$TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "title": "Fall Campaign 2025",
    "category": "campaign",
    "is_active": true
  }'
\`\`\`

### Test 10: Delete Image

\`\`\`bash
curl -X DELETE http://localhost:8001/api/media/images/\$IMAGE_ID/delete/ \\
  -H "Authorization: Bearer \$TOKEN"
\`\`\`

---

## Important Notes

### 1. Metadata Updates vs File Replacement

**Metadata Updates (PATCH):**
- Updates only metadata fields
- Does NOT replace the file
- Use PATCH endpoints for metadata changes

**File Replacement:**
- To replace a file, DELETE the old one and upload new
- No endpoint to replace file while keeping same ID
- Maintains file integrity and audit trails

### 2. Azure Blob Storage

**Documents:**
- Private containers by default
- URLs include SAS tokens
- Default container: "documents"

**Images:**
- Public containers by default
- Publicly accessible URLs
- Default container: "images"

### 3. File Deletion

When deleting:
1. Database record deleted first
2. System attempts Azure deletion
3. Logs warning if Azure fails
4. Ensures database consistency

### 4. Image References

Images referenced by: campaigns, events, organization_settings, partners, volunteer_opportunities. All use ON DELETE SET NULL.

### 5. Partial Update Support

All PATCH endpoints support any combination of modifiable fields:
- Single field: \`{"title": "New Title"}\`
- Multiple fields: \`{"title": "New", "is_active": false}\`

---

## Error Responses

### 400 Bad Request
\`\`\`json
{
  "file": ["This field is required."],
  "entity_type": ["Invalid entity_type. Must be one of: ..."]
}
\`\`\`

### 401 Unauthorized
\`\`\`json
{
  "detail": "Authentication credentials were not provided."
}
\`\`\`

### 404 Not Found
\`\`\`json
{
  "detail": "Not found."
}
\`\`\`

### 500 Internal Server Error
\`\`\`json
{
  "error": "Upload failed"
}
\`\`\`

---

## Changelog

**Version 1.0 (2025-10-13)**
- Initial API release
- Document upload and management endpoints
- Image library upload and management endpoints
- Full PATCH support with field-level granularity
- Azure Blob Storage integration
