# Donations API Documentation

## Overview
The Donations API provides comprehensive endpoints for managing donations, recurring donations, campaigns, payment methods, and receipts. This API follows field-level granularity principles, supporting partial updates via PATCH endpoints.

**Base URL**: `http://localhost:8001/api/donations/`

**Authentication**: All endpoints require JWT authentication via Bearer token in the Authorization header.

---

## Database Schema

### Donations Table
```sql
Table: public.donations
- id (UUID, PRIMARY KEY)
- user_id (UUID, FOREIGN KEY -> users.id)
- campaign_id (UUID, FOREIGN KEY -> campaigns.id)
- recurring_donation_id (UUID, FOREIGN KEY -> recurring_donations.id)
- amount (NUMERIC(12,2), NOT NULL)
- currency (VARCHAR(3), DEFAULT 'USD')
- type (ENUM donation_type: one_time, recurring, pledge)
- status (ENUM donation_status: pending, completed, failed, cancelled, refunded, pledged)
- payment_method_id (UUID, FOREIGN KEY -> payment_methods.id)
- stripe_payment_intent_id (VARCHAR(255))
- stripe_charge_id (VARCHAR(255))
- stripe_invoice_id (VARCHAR(255))
- pledge_date (DATE)
- pledge_fulfilled_date (DATE)
- notes (TEXT)
- anonymous (BOOLEAN, DEFAULT false)
- created_at (TIMESTAMP, DEFAULT now())
- updated_at (TIMESTAMP, DEFAULT now())
```

### Recurring Donations Table
```sql
Table: public.recurring_donations
- id (UUID, PRIMARY KEY)
- user_id (UUID, FOREIGN KEY -> users.id, NOT NULL)
- payment_method_id (UUID, FOREIGN KEY -> payment_methods.id, NOT NULL)
- campaign_id (UUID, FOREIGN KEY -> campaigns.id)
- amount (NUMERIC(12,2), NOT NULL)
- currency (VARCHAR(3), DEFAULT 'USD')
- frequency (ENUM donation_frequency: weekly, monthly, quarterly, yearly)
- stripe_subscription_id (VARCHAR(255), UNIQUE, NOT NULL)
- stripe_customer_id (VARCHAR(255), NOT NULL)
- next_payment_date (DATE)
- started_at (TIMESTAMP, DEFAULT now())
- cancelled_at (TIMESTAMP)
- is_active (BOOLEAN, DEFAULT true)
- cancellation_reason (TEXT)
- created_at (TIMESTAMP, DEFAULT now())
- updated_at (TIMESTAMP, DEFAULT now())
```

### Campaigns Table
```sql
Table: public.campaigns
- id (UUID, PRIMARY KEY)
- title (VARCHAR(255), NOT NULL)
- description (TEXT)
- goal (NUMERIC(12,2), NOT NULL)
- featured_image_id (UUID, FOREIGN KEY -> image_library.id)
- start_date (DATE, NOT NULL)
- end_date (DATE, NOT NULL)
- is_active (BOOLEAN, DEFAULT true)
- category (VARCHAR(100))
- created_by (UUID, FOREIGN KEY -> users.id)
- created_at (TIMESTAMP, DEFAULT now())
- updated_at (TIMESTAMP, DEFAULT now())
```

### Payment Methods Table
```sql
Table: public.payment_methods
- id (UUID, PRIMARY KEY)
- user_id (UUID, FOREIGN KEY -> users.id, NOT NULL)
- stripe_payment_method_id (VARCHAR(255), UNIQUE, NOT NULL)
- type (ENUM payment_method_type: card, bank, cash, check)
- last_four (VARCHAR(4))
- brand (VARCHAR(50))
- bank_name (VARCHAR(255))
- expiry_month (INTEGER)
- expiry_year (INTEGER)
- is_default (BOOLEAN, DEFAULT false)
- is_active (BOOLEAN, DEFAULT true)
- created_at (TIMESTAMP, DEFAULT now())
- updated_at (TIMESTAMP, DEFAULT now())
```

### Donation Receipts Table
```sql
Table: public.donation_receipts
- id (UUID, PRIMARY KEY)
- donation_id (UUID, UNIQUE, FOREIGN KEY -> donations.id, NOT NULL)
- receipt_number (VARCHAR(100), UNIQUE, NOT NULL)
- receipt_document_id (UUID, FOREIGN KEY -> documents.id, NOT NULL)
- tax_year (INTEGER, NOT NULL)
- created_at (TIMESTAMP, DEFAULT now())
```

### Stripe Customers Table
```sql
Table: public.stripe_customers
- id (UUID, PRIMARY KEY)
- user_id (UUID, UNIQUE, FOREIGN KEY -> users.id, NOT NULL)
- stripe_customer_id (VARCHAR(255), UNIQUE, NOT NULL)
- stripe_account_id (VARCHAR(255))
- created_at (TIMESTAMP, DEFAULT now())
- updated_at (TIMESTAMP, DEFAULT now())
```

---

## Donation Endpoints

### 1. List All Donations
**GET** `/api/donations/`

**Description**: Retrieve a list of all donations.

**Response** (200 OK):
```json
[
  {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "user": "user-uuid",
    "campaign": "campaign-uuid",
    "recurring_donation": null,
    "amount": "100.00",
    "currency": "USD",
    "type": "one_time",
    "status": "completed",
    "payment_method": "payment-method-uuid",
    "stripe_payment_intent_id": "pi_abc123",
    "stripe_charge_id": "ch_abc123",
    "stripe_invoice_id": null,
    "pledge_date": null,
    "pledge_fulfilled_date": null,
    "notes": "Monthly donation",
    "anonymous": false,
    "created_at": "2025-10-13T12:00:00Z",
    "updated_at": "2025-10-13T12:00:00Z"
  }
]
```

---

### 2. Create a Donation
**POST** `/api/donations/`

**Description**: Create a new donation.

**Request Body**:
```json
{
  "user": "user-uuid",
  "campaign": "campaign-uuid",
  "amount": "50.00",
  "currency": "USD",
  "type": "one_time",
  "status": "pending",
  "payment_method": "payment-method-uuid",
  "notes": "One-time donation",
  "anonymous": false
}
```

**Field Requirements**:
- `amount` (required, decimal)
- `type` (required, enum: one_time, recurring, pledge)
- `user` (optional, UUID)
- `campaign` (optional, UUID)
- `recurring_donation` (optional, UUID)
- `currency` (optional, string, default: USD)
- `status` (optional, enum, default: pending)
- `payment_method` (optional, UUID)
- `pledge_date` (optional, date)
- `pledge_fulfilled_date` (optional, date)
- `notes` (optional, text)
- `anonymous` (optional, boolean, default: false)

**Response** (201 Created):
```json
{
  "id": "234e5678-e89b-12d3-a456-426614174001",
  "user": "user-uuid",
  "campaign": "campaign-uuid",
  "amount": "50.00",
  "type": "one_time",
  "status": "pending",
  "created_at": "2025-10-13T12:05:00Z",
  "updated_at": "2025-10-13T12:05:00Z"
}
```

---

### 3. Get Donation by ID
**GET** `/api/donations/<donation_id>/`

**Description**: Retrieve details of a specific donation.

**Response** (200 OK):
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "user": "user-uuid",
  "campaign": "campaign-uuid",
  "amount": "100.00",
  "currency": "USD",
  "type": "one_time",
  "status": "completed",
  "created_at": "2025-10-13T12:00:00Z",
  "updated_at": "2025-10-13T12:00:00Z"
}
```

---

### 4. Update Donation (Partial Updates)
**PATCH** `/api/donations/<donation_id>/update/`

**Description**: Update a donation with field-level granularity. All fields are optional - update one, multiple, or any combination.

**Modifiable Fields**:
- `user` (optional, UUID)
- `campaign` (optional, UUID)
- `recurring_donation` (optional, UUID)
- `amount` (optional, decimal)
- `currency` (optional, string)
- `type` (optional, enum)
- `status` (optional, enum)
- `payment_method` (optional, UUID)
- `pledge_date` (optional, date)
- `pledge_fulfilled_date` (optional, date)
- `notes` (optional, text)
- `anonymous` (optional, boolean)

**Read-Only Fields**:
- `id`
- `stripe_payment_intent_id`
- `stripe_charge_id`
- `stripe_invoice_id`
- `created_at`
- `updated_at`

**Example 1: Update Single Field (amount)**
```json
{
  "amount": "75.00"
}
```

**Example 2: Update Single Field (status)**
```json
{
  "status": "completed"
}
```

**Example 3: Update Multiple Fields**
```json
{
  "amount": "150.00",
  "status": "completed",
  "notes": "Updated donation amount"
}
```

**Response** (200 OK):
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "amount": "75.00",
  "status": "completed",
  "updated_at": "2025-10-13T12:10:00Z"
}
```

---

### 5. Get Donation Receipt
**GET** `/api/donations/<donation_id>/receipt/`

**Description**: Retrieve the tax receipt for a specific donation.

**Response** (200 OK):
```json
{
  "id": "receipt-uuid",
  "donation": "donation-uuid",
  "receipt_number": "RCP-2025-00123",
  "receipt_document_id": "document-uuid",
  "tax_year": 2025,
  "created_at": "2025-10-13T12:00:00Z"
}
```

---

## Recurring Donation Endpoints

### 6. List All Recurring Donations
**GET** `/api/donations/recurring/`

**Description**: Retrieve a list of all recurring donations.

**Response** (200 OK):
```json
[
  {
    "id": "345e6789-e89b-12d3-a456-426614174002",
    "user": "user-uuid",
    "payment_method": "payment-method-uuid",
    "campaign": "campaign-uuid",
    "amount": "25.00",
    "currency": "USD",
    "frequency": "monthly",
    "stripe_subscription_id": "sub_abc123",
    "stripe_customer_id": "cus_abc123",
    "next_payment_date": "2025-11-13",
    "started_at": "2025-10-13T12:00:00Z",
    "cancelled_at": null,
    "is_active": true,
    "cancellation_reason": null,
    "created_at": "2025-10-13T12:00:00Z",
    "updated_at": "2025-10-13T12:00:00Z"
  }
]
```

---

### 7. Create Recurring Donation
**POST** `/api/donations/recurring/`

**Description**: Create a new recurring donation subscription.

**Request Body**:
```json
{
  "user": "user-uuid",
  "payment_method": "payment-method-uuid",
  "campaign": "campaign-uuid",
  "amount": "25.00",
  "currency": "USD",
  "frequency": "monthly",
  "stripe_subscription_id": "sub_xyz789",
  "stripe_customer_id": "cus_xyz789"
}
```

---

### 8. Update Recurring Donation (Partial Updates)
**PATCH** `/api/donations/recurring/<recurring_id>/update/`

**Description**: Update a recurring donation with field-level granularity.

**Modifiable Fields**:
- `payment_method` (optional, UUID)
- `campaign` (optional, UUID)
- `amount` (optional, decimal)
- `currency` (optional, string)
- `frequency` (optional, enum: weekly, monthly, quarterly, yearly)
- `next_payment_date` (optional, date)
- `is_active` (optional, boolean)
- `cancellation_reason` (optional, text)

**Read-Only Fields**:
- `id`
- `stripe_subscription_id`
- `stripe_customer_id`
- `started_at`
- `created_at`
- `updated_at`

**Example: Update Single Field (amount)**
```json
{
  "amount": "50.00"
}
```

**Response** (200 OK):
```json
{
  "id": "345e6789-e89b-12d3-a456-426614174002",
  "amount": "50.00",
  "updated_at": "2025-10-13T12:15:00Z"
}
```

---

### 9. Cancel Recurring Donation
**DELETE** `/api/donations/recurring/<recurring_id>/cancel/`

**Description**: Cancel a recurring donation subscription.

**Optional Request Body**:
```json
{
  "reason": "No longer able to contribute"
}
```

**Response** (200 OK):
```json
{
  "message": "Recurring donation cancelled successfully.",
  "recurring_donation": {
    "id": "345e6789-e89b-12d3-a456-426614174002",
    "is_active": false,
    "cancelled_at": "2025-10-13T12:20:00Z",
    "cancellation_reason": "No longer able to contribute"
  }
}
```

---

## Campaign Endpoints

### 10. List All Campaigns
**GET** `/api/donations/campaigns/`

**Description**: Retrieve a list of all donation campaigns.

**Response** (200 OK):
```json
[
  {
    "id": "456e7890-e89b-12d3-a456-426614174003",
    "title": "Annual Fund Drive 2025",
    "description": "Help us reach our annual goal",
    "goal": "50000.00",
    "featured_image_id": "image-uuid",
    "start_date": "2025-01-01",
    "end_date": "2025-12-31",
    "is_active": true,
    "category": "General Fund",
    "created_by": "user-uuid",
    "created_at": "2025-01-01T00:00:00Z",
    "updated_at": "2025-01-01T00:00:00Z",
    "total_raised": 15000.00,
    "donation_count": 150,
    "progress_percentage": 30.0
  }
]
```

---

### 11. Create Campaign
**POST** `/api/donations/campaigns/`

**Description**: Create a new donation campaign.

**Request Body**:
```json
{
  "title": "Emergency Relief Fund",
  "description": "Support families in need",
  "goal": "10000.00",
  "start_date": "2025-10-01",
  "end_date": "2025-12-31",
  "is_active": true,
  "category": "Emergency Relief"
}
```

---

### 12. Update Campaign (Partial Updates)
**PATCH** `/api/donations/campaigns/<campaign_id>/update/`

**Description**: Update a campaign with field-level granularity.

**Modifiable Fields**:
- `title` (optional, string)
- `description` (optional, text)
- `goal` (optional, decimal)
- `featured_image_id` (optional, UUID)
- `start_date` (optional, date)
- `end_date` (optional, date)
- `is_active` (optional, boolean)
- `category` (optional, string)

**Read-Only Fields**:
- `id`
- `created_by`
- `created_at`
- `updated_at`
- `total_raised` (computed)
- `donation_count` (computed)
- `progress_percentage` (computed)

**Example: Update Single Field (goal)**
```json
{
  "goal": "75000.00"
}
```

---

### 13. Get Campaign Statistics
**GET** `/api/donations/campaigns/<campaign_id>/stats/`

**Description**: Get detailed statistics for a campaign.

**Response** (200 OK):
```json
{
  "campaign_id": "456e7890-e89b-12d3-a456-426614174003",
  "campaign_title": "Annual Fund Drive 2025",
  "goal": 50000.00,
  "total_raised": 15000.00,
  "donation_count": 150,
  "progress_percentage": 30.0,
  "is_active": true,
  "start_date": "2025-01-01",
  "end_date": "2025-12-31",
  "recent_donations": [
    {
      "id": "donation-uuid",
      "amount": "100.00",
      "created_at": "2025-10-13T12:00:00Z"
    }
  ]
}
```

---

## Payment Method Endpoints

### 14. List Payment Methods
**GET** `/api/donations/payment-methods/`

**Description**: List all active payment methods for the authenticated user.

**Response** (200 OK):
```json
[
  {
    "id": "567e8901-e89b-12d3-a456-426614174005",
    "user": "user-uuid",
    "stripe_payment_method_id": "pm_abc123",
    "type": "card",
    "last_four": "4242",
    "brand": "Visa",
    "bank_name": null,
    "expiry_month": 12,
    "expiry_year": 2027,
    "is_default": true,
    "is_active": true,
    "created_at": "2025-10-13T12:00:00Z",
    "updated_at": "2025-10-13T12:00:00Z"
  }
]
```

---

### 15. Add Payment Method
**POST** `/api/donations/payment-methods/add/`

**Description**: Add a new payment method for the authenticated user.

**Request Body**:
```json
{
  "stripe_payment_method_id": "pm_xyz789",
  "type": "card",
  "last_four": "1234",
  "brand": "Mastercard",
  "expiry_month": 6,
  "expiry_year": 2028,
  "is_default": false
}
```

**Note**: The `user` field will be automatically set to the authenticated user.

---

### 16. Update Payment Method (Partial Updates)
**PATCH** `/api/donations/payment-methods/<method_id>/update/`

**Description**: Update a payment method with field-level granularity.

**Modifiable Fields**:
- `is_default` (optional, boolean)
- `is_active` (optional, boolean)

**Read-Only Fields**:
- `id`
- `user`
- `stripe_payment_method_id`
- `type`
- `last_four`
- `brand`
- `bank_name`
- `expiry_month`
- `expiry_year`
- `created_at`
- `updated_at`

**Example: Set as Default**
```json
{
  "is_default": true
}
```

**Note**: Setting `is_default: true` will automatically unset all other payment methods as default for that user.

---

### 17. Delete Payment Method
**DELETE** `/api/donations/payment-methods/<method_id>/`

**Description**: Delete a payment method.

**Response** (200 OK):
```json
{
  "message": "Payment method deleted successfully."
}
```

---

## Field-Level Granularity Examples

### Donations - Single Field Updates

**Update only the amount:**
```bash
PATCH /api/donations/123e4567-e89b-12d3-a456-426614174000/update/
{
  "amount": "125.00"
}
```

**Update only the status:**
```bash
PATCH /api/donations/123e4567-e89b-12d3-a456-426614174000/update/
{
  "status": "completed"
}
```

**Update only the notes:**
```bash
PATCH /api/donations/123e4567-e89b-12d3-a456-426614174000/update/
{
  "notes": "Updated donation notes"
}
```

### Recurring Donations - Single Field Updates

**Update only the amount:**
```bash
PATCH /api/donations/recurring/345e6789-e89b-12d3-a456-426614174002/update/
{
  "amount": "100.00"
}
```

**Update only the frequency:**
```bash
PATCH /api/donations/recurring/345e6789-e89b-12d3-a456-426614174002/update/
{
  "frequency": "quarterly"
}
```

### Campaigns - Single Field Updates

**Update only the goal:**
```bash
PATCH /api/donations/campaigns/456e7890-e89b-12d3-a456-426614174003/update/
{
  "goal": "100000.00"
}
```

**Update only the is_active status:**
```bash
PATCH /api/donations/campaigns/456e7890-e89b-12d3-a456-426614174003/update/
{
  "is_active": false
}
```

---

## Error Codes

| Status Code | Description |
|------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (missing or invalid JWT token) |
| 404 | Not Found (resource doesn't exist) |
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

1. **Stripe Integration**: All Stripe-related fields are managed by backend payment processing.
2. **Payment Methods**: Stripe payment method IDs are read-only and managed through Stripe API.
3. **User Isolation**: Payment methods endpoints filter by authenticated user automatically.
4. **Soft Deletes**: Recurring donations are cancelled (soft delete) rather than hard deleted.
5. **Cascade Protection**: Payment methods used in active recurring donations are protected from deletion.

---

## Testing Checklist

**Donations:**
- ✅ List all donations
- ✅ Create a donation
- ✅ Get donation by ID
- ✅ Update donation (single field: amount, status, notes, etc.)
- ✅ Update donation (multiple fields)
- ✅ Get donation receipt

**Recurring Donations:**
- ✅ List all recurring donations
- ✅ Create recurring donation
- ✅ Get recurring donation by ID
- ✅ Update recurring donation (single field: amount, frequency, etc.)
- ✅ Update recurring donation (multiple fields)
- ✅ Cancel recurring donation

**Campaigns:**
- ✅ List all campaigns
- ✅ Create campaign
- ✅ Get campaign by ID
- ✅ Update campaign (single field: title, goal, is_active, etc.)
- ✅ Update campaign (multiple fields)
- ✅ Get campaign statistics

**Payment Methods:**
- ✅ List payment methods
- ✅ Add payment method
- ✅ Update payment method (set as default)
- ✅ Update payment method (set as inactive)
- ✅ Delete payment method

---

## Endpoint Summary

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/donations/` | List all donations |
| POST | `/api/donations/` | Create donation |
| GET | `/api/donations/<donation_id>/` | Get donation by ID |
| PATCH | `/api/donations/<donation_id>/update/` | Update donation (partial) |
| GET | `/api/donations/<donation_id>/receipt/` | Get donation receipt |
| GET | `/api/donations/recurring/` | List recurring donations |
| POST | `/api/donations/recurring/` | Create recurring donation |
| GET | `/api/donations/recurring/<recurring_id>/` | Get recurring donation by ID |
| PATCH | `/api/donations/recurring/<recurring_id>/update/` | Update recurring donation (partial) |
| DELETE | `/api/donations/recurring/<recurring_id>/cancel/` | Cancel recurring donation |
| GET | `/api/donations/campaigns/` | List campaigns |
| POST | `/api/donations/campaigns/` | Create campaign |
| GET | `/api/donations/campaigns/<campaign_id>/` | Get campaign by ID |
| PATCH | `/api/donations/campaigns/<campaign_id>/update/` | Update campaign (partial) |
| GET | `/api/donations/campaigns/<campaign_id>/stats/` | Get campaign statistics |
| GET | `/api/donations/payment-methods/` | List payment methods |
| POST | `/api/donations/payment-methods/add/` | Add payment method |
| PATCH | `/api/donations/payment-methods/<method_id>/update/` | Update payment method (partial) |
| DELETE | `/api/donations/payment-methods/<method_id>/` | Delete payment method |

---

**Last Updated**: October 13, 2025
**API Version**: 1.0
**Django App**: `apps.donations`
