# API Development Roadmap
**KC Dream Center ERP - Complete API Coverage**

---

## Overview

This document outlines the complete API development strategy for achieving 100% database coverage. Based on your database schema, there are **47 tables** organized into **12 logical API groups**.

---

## Current Status

### ✅ **Completed APIs**
1. **Events API** - `/api/events/` (Done ✅)
   - Tables: `events`, `event_registrations`, `event_requirements`
   - Status: Models, serializers, views, and documentation complete

---

## API Groups & Development Order

### **Priority 1: Core User & Access Management** 🔴

#### 1. **User Management API** - `/api/users/`
**Purpose:** User accounts, authentication, and profile management

**Tables:**
- ✅ `users` (partially done via authentication)
- `profiles`
- `user_roles`
- `user_emergency_contacts`
- `communication_preferences`

**Endpoints Needed:**
```
GET    /api/users/                      # List all users
GET    /api/users/<user_id>/            # Get user details
POST   /api/users/create/               # Create user (admin only)
PATCH  /api/users/<user_id>/update/    # Update user
DELETE /api/users/<user_id>/delete/    # Soft delete user

GET    /api/users/<user_id>/profile/   # Get user profile
PATCH  /api/users/<user_id>/profile/update/  # Update profile

GET    /api/users/<user_id>/emergency-contacts/  # List emergency contacts
POST   /api/users/<user_id>/emergency-contacts/  # Add emergency contact
```

**Key Fields:**
- Users: id, email, phone, language, created_at
- Profiles: bio, skills, interests, availability
- Emergency contacts: name, phone, relationship

---

#### 2. **Household Management API** - `/api/households/`
**Purpose:** Family/household grouping and member management

**Tables:**
- `households`
- `household_members`
- `persons`
- `emergency_contacts`

**Endpoints Needed:**
```
GET    /api/households/                           # List households
GET    /api/households/<household_id>/            # Get household details
POST   /api/households/create/                    # Create household
PATCH  /api/households/<household_id>/update/    # Update household
DELETE /api/households/<household_id>/delete/    # Delete household

GET    /api/households/<household_id>/members/   # List household members
POST   /api/households/<household_id>/members/   # Add member
PATCH  /api/households/members/<member_id>/      # Update member
DELETE /api/households/members/<member_id>/      # Remove member
```

**Key Fields:**
- Households: id, primary_contact_id, address, created_at
- Members: name, dob, gender, relationship, is_minor
- Persons: Shared person data across households

---

#### 3. **Roles & Permissions API** - `/api/roles/`
**Purpose:** RBAC (Role-Based Access Control) system

**Tables:**
- `roles`
- `permissions`
- `role_permissions`

**Endpoints Needed:**
```
GET    /api/roles/                      # List all roles
GET    /api/roles/<role_id>/            # Get role details
POST   /api/roles/create/               # Create role (superadmin only)
PATCH  /api/roles/<role_id>/update/    # Update role
DELETE /api/roles/<role_id>/delete/    # Delete role

GET    /api/roles/<role_id>/permissions/      # Get role permissions
POST   /api/roles/<role_id>/permissions/add/  # Add permission to role
DELETE /api/roles/<role_id>/permissions/remove/<permission_id>/

GET    /api/permissions/                # List all permissions
```

**Key Fields:**
- Roles: id, name, description, is_system_role
- Permissions: id, resource, action, description

---

### **Priority 2: Volunteer Management** 🟠

#### 4. **Volunteer Opportunities API** - `/api/volunteers/`
**Purpose:** Volunteer opportunity creation and registration

**Tables:**
- `volunteer_opportunities`
- `volunteer_opportunity_occurrences`
- `volunteer_registrations`
- `volunteer_opportunity_requirements`
- `requirements` (shared)
- `recurrence_rules`

**Endpoints Needed:**
```
GET    /api/volunteers/opportunities/                     # List opportunities
GET    /api/volunteers/opportunities/<opp_id>/            # Get opportunity details
POST   /api/volunteers/opportunities/create/              # Create opportunity
PATCH  /api/volunteers/opportunities/<opp_id>/update/    # Update opportunity
DELETE /api/volunteers/opportunities/<opp_id>/delete/    # Delete opportunity

GET    /api/volunteers/opportunities/<opp_id>/occurrences/  # Get occurrences
POST   /api/volunteers/opportunities/<opp_id>/occurrences/  # Create occurrence

POST   /api/volunteers/register/                          # Register for opportunity
GET    /api/volunteers/registrations/                     # List registrations
PATCH  /api/volunteers/registrations/<reg_id>/           # Update registration (check-in/out)
DELETE /api/volunteers/registrations/<reg_id>/cancel/    # Cancel registration

GET    /api/volunteers/opportunities/<opp_id>/requirements/  # Get requirements
POST   /api/volunteers/opportunity-requirements/add/         # Add requirement
```

**Key Fields:**
- Opportunities: title, category, description, location_id, recurrence_rule_id
- Occurrences: actual dates/times for recurring opportunities
- Registrations: user_id, occurrence_id, status, check_in_time

**Special Features:**
- Recurring opportunities using RRULE
- Volunteer hour tracking
- Category-based filtering (street_outreach, pantry, community_outreach, etc.)

---

### **Priority 3: Donation Management** 🟡

#### 5. **Donations API** - `/api/donations/`
**Purpose:** Donation tracking, campaigns, and recurring donations

**Tables:**
- `donations`
- `recurring_donations`
- `campaigns`
- `donation_receipts`
- `payment_methods`
- `stripe_customers`

**Endpoints Needed:**
```
GET    /api/donations/                        # List all donations
GET    /api/donations/<donation_id>/          # Get donation details
POST   /api/donations/create/                 # Create donation
PATCH  /api/donations/<donation_id>/update/  # Update donation
GET    /api/donations/<donation_id>/receipt/  # Get donation receipt

GET    /api/donations/recurring/              # List recurring donations
POST   /api/donations/recurring/create/       # Create recurring donation
PATCH  /api/donations/recurring/<id>/update/ # Update recurring donation
DELETE /api/donations/recurring/<id>/cancel/ # Cancel recurring donation

GET    /api/donations/campaigns/              # List campaigns
POST   /api/donations/campaigns/create/       # Create campaign
GET    /api/donations/campaigns/<id>/stats/   # Campaign statistics

GET    /api/donations/payment-methods/        # List payment methods
POST   /api/donations/payment-methods/add/    # Add payment method
DELETE /api/donations/payment-methods/<id>/   # Remove payment method
```

**Key Fields:**
- Donations: amount, donor_id, campaign_id, type, status, payment_method
- Recurring: frequency, start_date, end_date, next_charge_date
- Campaigns: name, goal_amount, start_date, end_date

**Special Features:**
- Stripe integration for payment processing
- Automatic receipt generation
- Recurring donation scheduling
- Campaign progress tracking

---

### **Priority 4: Pantry Services** 🟢

#### 6. **Pantry API** - `/api/pantry/`
**Purpose:** Food/clothing pantry scheduling and appointments

**Tables:**
- `pantry_services`
- `pantry_schedules`
- `pantry_appointments`
- `pantry_service_requirements`
- `requirements` (shared)
- `recurrence_rules`

**Endpoints Needed:**
```
GET    /api/pantry/services/                     # List pantry services
GET    /api/pantry/services/<service_id>/        # Get service details
POST   /api/pantry/services/create/              # Create service
PATCH  /api/pantry/services/<service_id>/update/ # Update service

GET    /api/pantry/services/<service_id>/schedules/  # Get service schedules
GET    /api/pantry/available-slots/               # Get available appointment slots

POST   /api/pantry/appointments/book/            # Book appointment
GET    /api/pantry/appointments/                 # List appointments
GET    /api/pantry/appointments/<appt_id>/       # Get appointment details
PATCH  /api/pantry/appointments/<appt_id>/update/ # Update appointment (check-in)
DELETE /api/pantry/appointments/<appt_id>/cancel/ # Cancel appointment

GET    /api/pantry/services/<service_id>/requirements/  # Get requirements
```

**Key Fields:**
- Services: name, type (food/clothing), location_id
- Schedules: day_of_week, start_time, end_time, max_appointments
- Appointments: household_id, scheduled_time, status, check_in_time

**Special Features:**
- Recurring schedules (weekly patterns)
- Household-based appointments
- Resource requirements tracking
- Available slot calculation

---

### **Priority 5: Location & Contact Management** 🔵

#### 7. **Locations API** - `/api/locations/`
**Purpose:** Ministry locations and addresses

**Tables:**
- `locations`
- `addresses`

**Endpoints Needed:**
```
GET    /api/locations/                     # List all locations
GET    /api/locations/<location_id>/       # Get location details
POST   /api/locations/create/              # Create location
PATCH  /api/locations/<location_id>/update/ # Update location
DELETE /api/locations/<location_id>/delete/ # Delete location

GET    /api/locations/<location_id>/events/      # Events at this location
GET    /api/locations/<location_id>/volunteers/  # Volunteer opportunities
GET    /api/locations/<location_id>/pantry/      # Pantry services
```

**Key Fields:**
- Locations: name, description, capacity, is_active
- Addresses: street_1, street_2, city, state, zip, type

**Status:** Partially complete, needs full CRUD

---

#### 8. **Contact Management API** - `/api/contact/`
**Purpose:** Public contact form submissions and inquiries

**Tables:**
- `contact_inquiries`
- `communication_settings`

**Endpoints Needed:**
```
POST   /api/contact/submit/               # Submit contact form (public)
GET    /api/contact/inquiries/            # List inquiries (admin)
GET    /api/contact/inquiries/<id>/       # Get inquiry details
PATCH  /api/contact/inquiries/<id>/respond/ # Respond to inquiry
DELETE /api/contact/inquiries/<id>/       # Delete inquiry

GET    /api/contact/settings/             # Get communication settings
PATCH  /api/contact/settings/update/      # Update settings
```

**Key Fields:**
- Inquiries: name, email, phone, subject, message, status, created_at
- Settings: email recipients, auto-reply templates

---

### **Priority 6: Partner Management** 🟣

#### 9. **Partners API** - `/api/partners/`
**Purpose:** Corporate/nonprofit partner relationships

**Tables:**
- `partners`

**Endpoints Needed:**
```
GET    /api/partners/                     # List all partners
GET    /api/partners/<partner_id>/        # Get partner details
POST   /api/partners/create/              # Create partner
PATCH  /api/partners/<partner_id>/update/ # Update partner
DELETE /api/partners/<partner_id>/delete/ # Delete partner

GET    /api/partners/<partner_id>/donations/     # Partner donations
GET    /api/partners/<partner_id>/events/        # Partner events
GET    /api/partners/<partner_id>/volunteers/    # Partner volunteers
```

**Key Fields:**
- Partners: name, type, contact_name, contact_email, contact_phone
- Types: corporate, nonprofit, government, community, faith_based

---

### **Priority 7: Document & Media Management** ⚪

#### 10. **Documents & Media API** - `/api/media/`
**Purpose:** File uploads and document management

**Tables:**
- `documents`
- `image_library`

**Endpoints Needed:**
```
POST   /api/media/upload/                 # Upload file
GET    /api/media/documents/              # List documents
GET    /api/media/documents/<doc_id>/     # Get document
DELETE /api/media/documents/<doc_id>/     # Delete document

POST   /api/media/images/upload/          # Upload image
GET    /api/media/images/                 # List images
GET    /api/media/images/<image_id>/      # Get image
DELETE /api/media/images/<image_id>/      # Delete image
```

**Key Fields:**
- Documents: filename, file_path, file_size, uploaded_by, type_of_document
- Images: filename, file_path, alt_text, uploaded_by

**Special Features:**
- Azure Blob Storage integration
- Image optimization
- Access control by user roles

---

#### 11. **Waivers API** - `/api/waivers/`
**Purpose:** Digital waiver templates and submissions

**Tables:**
- `waiver_templates`
- `waiver_submissions`
- `waiver_settings`

**Endpoints Needed:**
```
GET    /api/waivers/templates/                   # List waiver templates
GET    /api/waivers/templates/<template_id>/     # Get template
POST   /api/waivers/templates/create/            # Create template
PATCH  /api/waivers/templates/<template_id>/update/ # Update template

POST   /api/waivers/submit/                      # Submit signed waiver
GET    /api/waivers/submissions/                 # List submissions (admin)
GET    /api/waivers/submissions/<submission_id>/ # Get submission details
GET    /api/waivers/user/<user_id>/waivers/     # Get user's waivers

GET    /api/waivers/settings/                    # Get waiver settings
PATCH  /api/waivers/settings/update/             # Update settings
```

**Key Fields:**
- Templates: name, content, type (adult/minor), version, is_active
- Submissions: user_id, template_id, signature_data, ip_address, submitted_at
- Settings: require_for_events, require_for_volunteers, expiration_days

---

### **Priority 8: System & Integration Management** ⚙️

#### 12. **System Administration API** - `/api/system/`
**Purpose:** System settings, integrations, and audit logs

**Tables:**
- `organization_settings`
- `integrations`
- `audit_logs`

**Endpoints Needed:**
```
GET    /api/system/settings/              # Get organization settings
PATCH  /api/system/settings/update/       # Update settings

GET    /api/system/integrations/          # List integrations
GET    /api/system/integrations/<id>/     # Get integration details
PATCH  /api/system/integrations/<id>/update/ # Update integration (API keys, etc.)

GET    /api/system/audit-logs/            # List audit logs (superadmin)
GET    /api/system/audit-logs/user/<user_id>/ # User activity logs
GET    /api/system/audit-logs/resource/<resource>/<resource_id>/ # Resource logs

GET    /api/system/health/                # System health check (already exists)
GET    /api/system/stats/                 # System statistics
```

**Key Fields:**
- Settings: org_name, logo, timezone, contact_info
- Integrations: service_name, api_key, webhook_url, is_active
- Audit: user_id, action, resource_type, resource_id, old_values, new_values

---

## Complete API Group Summary

| # | API Group | Tables | Priority | Complexity | Estimated Time |
|---|-----------|--------|----------|------------|----------------|
| 1 | **Events** ✅ | 3 | Done | Medium | Complete |
| 2 | **Users** | 5 | 🔴 High | Medium | 2-3 days |
| 3 | **Households** | 4 | 🔴 High | Medium | 2 days |
| 4 | **Roles & Permissions** | 3 | 🔴 High | High | 2-3 days |
| 5 | **Volunteer Opportunities** | 6 | 🟠 High | High | 3-4 days |
| 6 | **Donations** | 6 | 🟡 Medium | High | 3-4 days |
| 7 | **Pantry Services** | 5 | 🟢 Medium | Medium | 2-3 days |
| 8 | **Locations** | 2 | 🔵 Medium | Low | 1 day |
| 9 | **Contact** | 2 | 🔵 Medium | Low | 1 day |
| 10 | **Partners** | 1 | 🟣 Low | Low | 1 day |
| 11 | **Documents & Media** | 2 | ⚪ Low | Medium | 2 days |
| 12 | **Waivers** | 3 | ⚪ Low | Medium | 2 days |
| 13 | **System** | 3 | ⚙️ Low | Low | 1 day |

**Total:** 47 tables across 13 API groups
**Estimated Total Time:** 22-31 days of development

---

## Recommended Development Process

### **Step-by-Step Process for Each API Group:**

#### **Phase 1: Database Analysis** (30 minutes)
1. Run database query to get actual schema:
   ```bash
   docker exec kcdc-postgres psql -U dbadmin -d kc_dreamcenter -c "\d+ table_name"
   ```
2. Document all tables, columns, relationships, and enums
3. Identify foreign keys and junction tables

#### **Phase 2: Backend Development** (2-4 hours per API group)
1. **Django Models** (`models.py`)
   - Create model classes matching database schema
   - Add enum choices for database enums
   - Define relationships (ForeignKey, ManyToMany)
   - Set `managed = False` for existing tables

2. **Serializers** (`serializers.py`)
   - Create serializers for each model
   - Add computed fields (like `currentAttendees` in Events)
   - Handle nested relationships
   - Add validation logic

3. **Views** (`views.py`)
   - Implement CRUD endpoints
   - Add filtering, pagination, search
   - Handle business logic
   - Add proper error handling

4. **URLs** (`urls.py`)
   - Map endpoints to views
   - Follow REST conventions

5. **API Documentation** (`API_DOCUMENTATION.md`)
   - Document all endpoints
   - Include request/response examples
   - List all enums and their values
   - Provide database schema

#### **Phase 3: Testing** (1-2 hours)
1. Test all endpoints with curl or Python script
2. Verify CRUD operations work
3. Test authentication and permissions
4. Check error handling

#### **Phase 4: Frontend Integration** (2-3 hours)
1. **Types** (`types/index.ts`)
   - Create TypeScript interfaces matching API
   - Add DTOs for create/update operations

2. **Repository** (`data/repo.django.ts`)
   - Implement API calls using `getAuthHeaders()`
   - Parse Django response format
   - Handle errors

3. **Components** (as needed)
   - Create/update admin dashboard components
   - Add forms for CRUD operations
   - Display data in tables/cards

---

## Development Order Recommendation

### **Sprint 1: Core Foundation** (Week 1)
1. ✅ Events API (Done)
2. Users Management API
3. Household Management API

### **Sprint 2: Access Control** (Week 2)
4. Roles & Permissions API
5. Volunteer Opportunities API (Part 1)

### **Sprint 3: Volunteer System** (Week 3)
6. Volunteer Opportunities API (Part 2)
7. Pantry Services API

### **Sprint 4: Financial** (Week 4)
8. Donations API
9. Partners API

### **Sprint 5: Supporting Features** (Week 5)
10. Locations API (complete)
11. Contact Management API
12. Documents & Media API

### **Sprint 6: Additional Features** (Week 6)
13. Waivers API
14. System Administration API

---

## Template Command for Claude Code

When you're ready to work on the next API, use this prompt:

```
I want to build out the [API_NAME] API next. Here's what I need:

1. Scan the Docker database for these tables: [list tables]
2. Update the Django models in /backend/apps/[app_name]/models.py to match the schema
3. Create/update serializers in serializers.py
4. Create/update views in views.py with all CRUD endpoints
5. Update urls.py with the new endpoints
6. Create complete API documentation in API_DOCUMENTATION.md
7. Test all endpoints to verify they work
8. Update the frontend types in /src/features/[feature]/types/index.ts
9. Update the Django repository in /src/features/[feature]/data/repo.django.ts
10. Update the admin component to use the new API

Follow the same process we used for the Events API.
```

---

## Shared Resources Across APIs

Some tables/resources are used by multiple APIs:

### **Shared Tables:**
- `requirements` - Used by: Events, Volunteers, Pantry
- `recurrence_rules` - Used by: Volunteers, Pantry
- `addresses` - Used by: Locations, Households
- `persons` - Used by: Households, Emergency Contacts

### **Shared Endpoints:**
Consider creating a separate `/api/shared/` prefix for these:
```
GET /api/shared/requirements/
GET /api/shared/recurrence-rules/
```

---

## Success Metrics

For each API to be considered "complete", it must have:

✅ **Backend:**
1. Django models matching database schema
2. Serializers with proper validation
3. Views with full CRUD operations
4. URL routing configured
5. API documentation created
6. All endpoints tested and working

✅ **Frontend:**
1. TypeScript types defined
2. Django repository implemented
3. Admin components functional (if applicable)
4. Forms for create/edit operations
5. Data display components

✅ **Documentation:**
1. API endpoint documentation
2. Database schema documented
3. Enum values listed
4. Request/response examples
5. Frontend integration guide

---

## Questions to Answer Before Starting Each API

1. **What tables are involved?**
2. **What are the relationships between tables?**
3. **What enums are used and what are their values?**
4. **What are the key business rules?**
5. **What computed fields are needed?** (like `currentAttendees`)
6. **What foreign keys need to be resolved?** (user names, location names, etc.)
7. **What endpoints are needed?**
8. **Who has permission to access each endpoint?**
9. **What filtering/searching is needed?**
10. **Are there any special features?** (recurring events, file uploads, etc.)

---

## Ready to Start?

When you're ready to begin the next API, just tell me which one you want to work on, and I'll follow the same systematic process we used for Events!

**Suggested Next:** Users Management API (tables: users, profiles, user_roles, user_emergency_contacts, communication_preferences)
