# Volunteer Management System Architecture Guide

**Source of Truth:** `/backend/schema/schema.sql` and `/backend/schema/models_from_db.py`

## System Overview

This volunteer management system uses a template-instance pattern where volunteer opportunities are defined as reusable templates, and specific occurrences represent actual schedulable events. This architecture supports both one-time and recurring opportunities while allowing individual customization of any occurrence.

## Core Database Architecture

### Template-Instance Pattern

**Templates (`volunteer_opportunities`)**
- Define opportunity characteristics: title, description, category, location, requirements
- Do NOT contain dates, times, or max volunteers
- Serve as blueprints for generating occurrences

**Instances (`volunteer_opportunity_occurrences`)**
- Represent specific schedulable events with dates/times
- Initially inherit all properties from template
- Can be individually modified without affecting other occurrences
- Both one-time and recurring opportunities create occurrence records

## Key Tables and Relationships

### 1. Opportunity Templates

**Table: `volunteer_opportunities`**

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| title | VARCHAR(255) | Opportunity name |
| description | TEXT | Detailed description |
| featured_image_id | UUID | FK → image_library |
| category | volunteer_category | ENUM: street_outreach, pantry, community_outreach, mobile_food_distribution, kidz, adopt_a_block |
| location_id | UUID | FK → locations |
| minimum_age | INTEGER | Default: 0 |
| is_transportation_required | BOOLEAN | Default: false |
| contact_person | UUID | FK → users |
| is_active | BOOLEAN | Default: true |
| created_by | UUID | FK → users |
| updated_by | UUID | FK → users |
| created_at | TIMESTAMP | Auto-generated |
| updated_at | TIMESTAMP | Auto-updated |

**Key Points:**
- No date/time fields - those live in occurrences
- No max_volunteers - capacity set per occurrence
- Category is ENUM, not free text
- Featured image links to centralized image_library table

### 2. Occurrence Management

**Table: `volunteer_opportunity_occurrences`**

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| opportunity_id | UUID | FK → volunteer_opportunities (required) |
| recurrence_rule_id | UUID | FK → recurrence_rules (nullable for one-time) |
| occurrence_datetime | TIMESTAMP | Start date/time (required) |
| end_datetime | TIMESTAMP | End date/time (required) |
| timezone | VARCHAR(50) | Default: 'America/Chicago' |
| max_volunteers | INTEGER | Capacity for this specific occurrence (required) |
| is_cancelled | BOOLEAN | Default: false |
| cancellation_reason | TEXT | Nullable |
| is_individually_modified | BOOLEAN | Default: false |
| override_title | VARCHAR(255) | Nullable - overrides template title |
| override_description | TEXT | Nullable - overrides template description |
| override_location_id | UUID | FK → locations (nullable override) |
| override_minimum_age | INTEGER | Nullable - overrides template minimum_age |
| override_transportation_required | BOOLEAN | Nullable - overrides template value |
| override_featured_image_id | UUID | FK → image_library (nullable override) |
| created_by | UUID | FK → users |
| updated_by | UUID | FK → users |
| created_at | TIMESTAMP | Auto-generated |
| updated_at | TIMESTAMP | Auto-updated |

**Unique Constraint:** (opportunity_id, occurrence_datetime)

**Key Points:**
- Each occurrence has its own max_volunteers capacity
- Override fields allow individual customization without affecting template
- Timezone stored per occurrence for flexibility
- Both start and end datetime are required

### 3. Registration Tracking

**Table: `volunteer_registrations`**

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| occurrence_id | UUID | FK → volunteer_opportunity_occurrences (required) |
| household_id | UUID | FK → households (nullable - groups family registrations) |
| registered_by_user_id | UUID | FK → users (required - who made registration) |
| registered_for_user_id | UUID | FK → users (nullable - if registering adult) |
| registered_for_household_member_id | UUID | FK → household_members (nullable - if registering minor) |
| registered_date | TIMESTAMP | Default: now() |
| status | volunteer_status | ENUM: registered, attended, no_show, cancelled (default: registered) |
| hours_served | DECIMAL(5,2) | Nullable - tracked per person |
| check_in_time | TIMESTAMP | Nullable |
| check_out_time | TIMESTAMP | Nullable |
| created_by | UUID | FK → users |
| updated_by | UUID | FK → users |
| created_at | TIMESTAMP | Auto-generated |
| updated_at | TIMESTAMP | Auto-updated |

**Unique Constraints:**
- (occurrence_id, registered_for_user_id)
- (occurrence_id, registered_for_household_member_id)

**Key Concept:** Each person attending gets their own `volunteer_registrations` record. If a parent registers themselves and 2 children, that creates 3 separate registration records linked by `household_id`.

**Registration Rules:**
- **Exactly ONE** of `registered_for_user_id` or `registered_for_household_member_id` must be populated (never both, never neither)
- **Registering an adult (including self):** `registered_for_user_id` is populated, `registered_for_household_member_id` is NULL
- **Registering a minor:** `registered_for_user_id` is NULL, `registered_for_household_member_id` is populated
- `registered_by_user_id` is always the user who made the registration (e.g., parent)
- Each person gets individual tracking: hours_served, check_in_time, check_out_time

### 4. Shared Requirements System

**Table: `requirements`**

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| requirement | VARCHAR(255) | Unique requirement text |
| created_by | UUID | FK → users |
| updated_by | UUID | FK → users |
| created_at | TIMESTAMP | Auto-generated |
| updated_at | TIMESTAMP | Auto-updated |

**Table: `volunteer_opportunity_requirements` (junction table)**

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| opportunity_id | UUID | FK → volunteer_opportunities (required) |
| requirement_id | UUID | FK → requirements (required) |
| created_by | UUID | FK → users |
| updated_by | UUID | FK → users |
| created_at | TIMESTAMP | Auto-generated |
| updated_at | TIMESTAMP | Auto-updated |

**Unique Constraint:** (opportunity_id, requirement_id)

**Key Points:**
- Requirements are shared across events, volunteer opportunities, and pantry services
- Examples: "Background Check", "Signed Waiver", "18+ Only"
- Junction table links requirements to opportunities at template level

### 5. Recurrence Rules

**Table: `recurrence_rules`**

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| entity_type | VARCHAR(50) | Should be 'volunteer_opportunity' for this system |
| entity_id | UUID | Links to volunteer_opportunities.id |
| rrule | TEXT | RFC 5545 RRULE string (required) |
| dtstart | TIMESTAMP | Start date/time (required) |
| dtend | TIMESTAMP | End date/time (nullable) |
| timezone | VARCHAR(50) | Default: 'America/Chicago' |
| exceptions | TIMESTAMP[] | Array of datetime exceptions (nullable) |
| created_by | UUID | FK → users |
| updated_by | UUID | FK → users |
| created_at | TIMESTAMP | Auto-generated |
| updated_at | TIMESTAMP | Auto-updated |

**Key Points:**
- Uses RFC 5545 RRULE format (e.g., 'FREQ=WEEKLY;BYDAY=TU')
- Exceptions array allows excluding specific dates
- Generic design allows reuse for events (entity_type='event')

## Critical System Behaviors

### Occurrence Generation

**On-Demand Creation**
- Generate occurrences when users browse future dates
- Use RRULE patterns to calculate missing recurring occurrences
- Always maintain 1 year of future occurrences available

**Initial State**
- New occurrences start with `is_individually_modified = false`
- All `override_*` fields are NULL (inherit from template)
- Occurrence displays template values

### Individual Modification Logic

**When Staff Modifies an Occurrence**
1. Set `is_individually_modified = true`
2. Populate relevant `override_*` fields with new values
3. Occurrence now displays override values instead of template values
4. This occurrence becomes independent of template changes

**Template Update Inheritance**
- Template changes only affect occurrences where `is_individually_modified = false`
- Modified occurrences remain unchanged
- Future generated occurrences inherit new template values

### Registration Flow

**User Registration Process**
```
Parent registers themselves + 2 children for occurrence:

1. Create volunteer_registrations for parent:
   - registered_by_user_id = parent_user_id
   - registered_for_user_id = parent_user_id  (registering themselves)
   - registered_for_household_member_id = NULL
   - household_id = family_household_id

2. Create volunteer_registrations for child 1:
   - registered_by_user_id = parent_user_id  (parent made registration)
   - registered_for_user_id = NULL
   - registered_for_household_member_id = child1_id
   - household_id = family_household_id

3. Create volunteer_registrations for child 2:
   - registered_by_user_id = parent_user_id
   - registered_for_user_id = NULL
   - registered_for_household_member_id = child2_id
   - household_id = family_household_id

Result: 3 separate registration records, grouped by household_id
```

## Implementation Guidelines

### Creating Opportunities

**One-Time Opportunities**
```python
from django.db import models
from backend.schema.models_from_db import (
    VolunteerOpportunity,
    VolunteerOpportunityOccurrence,
    Requirement,
    VolunteerOpportunityRequirement
)

# 1. Create template
opportunity = VolunteerOpportunity.objects.create(
    title="Beach Cleanup",
    description="Help clean up the local beach",
    category='community_outreach',  # Use ENUM value
    location_id=location.id,
    featured_image_id=image.id,
    minimum_age=16,
    is_transportation_required=False,
    contact_person_id=coordinator.id,
    is_active=True,
    created_by_id=staff.id
)

# 2. Add requirements
requirement = Requirement.objects.get(requirement="Signed Waiver")
VolunteerOpportunityRequirement.objects.create(
    opportunity_id=opportunity.id,
    requirement_id=requirement.id,
    created_by_id=staff.id
)

# 3. Create single occurrence
occurrence = VolunteerOpportunityOccurrence.objects.create(
    opportunity_id=opportunity.id,
    recurrence_rule_id=None,  # One-time
    occurrence_datetime=datetime(2025, 6, 15, 9, 0),
    end_datetime=datetime(2025, 6, 15, 13, 0),
    timezone='America/Chicago',
    max_volunteers=25,
    is_individually_modified=False,
    created_by_id=staff.id
)
```

**Recurring Opportunities**
```python
from backend.schema.models_from_db import (
    VolunteerOpportunity,
    RecurrenceRule,
    VolunteerOpportunityOccurrence
)

# 1. Create template
opportunity = VolunteerOpportunity.objects.create(
    title="Weekly Food Distribution",
    description="Distribute food to families in need",
    category='mobile_food_distribution',  # Use ENUM value
    location_id=location.id,
    minimum_age=14,
    is_active=True,
    created_by_id=staff.id
)

# 2. Create recurrence rule
rule = RecurrenceRule.objects.create(
    entity_type='volunteer_opportunity',
    entity_id=opportunity.id,
    rrule='FREQ=WEEKLY;BYDAY=TU',  # Every Tuesday
    dtstart=datetime(2025, 1, 7, 10, 0),  # First Tuesday
    timezone='America/Chicago',
    created_by_id=staff.id
)

# 3. Generate initial occurrences (next 6 months)
generate_occurrences_from_rule(rule, months=6)
```

### Displaying Opportunities

**Frontend Display Logic**
```python
def get_volunteer_opportunities(start_date, end_date):
    """Get all occurrences with proper display values"""

    occurrences = VolunteerOpportunityOccurrence.objects.filter(
        occurrence_datetime__gte=start_date,
        occurrence_datetime__lte=end_date,
        is_cancelled=False
    ).select_related('opportunity', 'override_location', 'override_featured_image')

    display_data = []
    for occurrence in occurrences:
        if occurrence.is_individually_modified:
            # Use override values where present, template values as fallback
            display_data.append({
                'id': occurrence.id,
                'title': occurrence.override_title or occurrence.opportunity.title,
                'description': occurrence.override_description or occurrence.opportunity.description,
                'location_id': occurrence.override_location_id or occurrence.opportunity.location_id,
                'minimum_age': occurrence.override_minimum_age if occurrence.override_minimum_age is not None else occurrence.opportunity.minimum_age,
                'transportation_required': occurrence.override_transportation_required if occurrence.override_transportation_required is not None else occurrence.opportunity.is_transportation_required,
                'featured_image_id': occurrence.override_featured_image_id or occurrence.opportunity.featured_image_id,
                'occurrence_datetime': occurrence.occurrence_datetime,
                'end_datetime': occurrence.end_datetime,
                'max_volunteers': occurrence.max_volunteers,
                'category': occurrence.opportunity.category,
            })
        else:
            # Use all template values
            display_data.append({
                'id': occurrence.id,
                'title': occurrence.opportunity.title,
                'description': occurrence.opportunity.description,
                'location_id': occurrence.opportunity.location_id,
                'minimum_age': occurrence.opportunity.minimum_age,
                'transportation_required': occurrence.opportunity.is_transportation_required,
                'featured_image_id': occurrence.opportunity.featured_image_id,
                'occurrence_datetime': occurrence.occurrence_datetime,
                'end_datetime': occurrence.end_datetime,
                'max_volunteers': occurrence.max_volunteers,
                'category': occurrence.opportunity.category,
            })

    return display_data
```

### Modifying Individual Occurrences

**Staff Editing Workflow**
```python
def modify_occurrence(occurrence_id, changes):
    """Modify a specific occurrence without affecting template or other occurrences"""

    occurrence = VolunteerOpportunityOccurrence.objects.get(id=occurrence_id)

    # Mark as individually modified
    occurrence.is_individually_modified = True

    # Apply overrides only for changed fields
    if 'title' in changes:
        occurrence.override_title = changes['title']
    if 'description' in changes:
        occurrence.override_description = changes['description']
    if 'location_id' in changes:
        occurrence.override_location_id = changes['location_id']
    if 'minimum_age' in changes:
        occurrence.override_minimum_age = changes['minimum_age']
    if 'transportation_required' in changes:
        occurrence.override_transportation_required = changes['transportation_required']
    if 'featured_image_id' in changes:
        occurrence.override_featured_image_id = changes['featured_image_id']
    if 'max_volunteers' in changes:
        occurrence.max_volunteers = changes['max_volunteers']
    if 'occurrence_datetime' in changes:
        occurrence.occurrence_datetime = changes['occurrence_datetime']
    if 'end_datetime' in changes:
        occurrence.end_datetime = changes['end_datetime']

    occurrence.updated_by_id = changes['staff_user_id']
    occurrence.save()
```

### Registration Management

**Individual Adult Registration**
```python
from backend.schema.models_from_db import VolunteerRegistration, User

def register_adult_individual(occurrence_id, user_id):
    """Register a single adult for an opportunity"""

    # Get user's household
    user = User.objects.get(id=user_id)
    household_id = user.household_id

    # Create registration record
    registration = VolunteerRegistration.objects.create(
        occurrence_id=occurrence_id,
        household_id=household_id,
        registered_by_user_id=user_id,  # They registered themselves
        registered_for_user_id=user_id,  # Registration is for themselves
        registered_for_household_member_id=None,
        status='registered',
        created_by_id=user_id
    )

    return registration
```

**Family Registration (Parent + Children)**
```python
def register_family(occurrence_id, parent_user_id, include_parent=True, child_member_ids=[]):
    """Register parent and/or children for an opportunity"""

    user = User.objects.get(id=parent_user_id)
    household_id = user.household_id
    registrations = []

    # Register parent if included
    if include_parent:
        parent_registration = VolunteerRegistration.objects.create(
            occurrence_id=occurrence_id,
            household_id=household_id,
            registered_by_user_id=parent_user_id,
            registered_for_user_id=parent_user_id,  # For themselves
            registered_for_household_member_id=None,
            status='registered',
            created_by_id=parent_user_id
        )
        registrations.append(parent_registration)

    # Register each child
    for child_member_id in child_member_ids:
        child_registration = VolunteerRegistration.objects.create(
            occurrence_id=occurrence_id,
            household_id=household_id,
            registered_by_user_id=parent_user_id,  # Parent made the registration
            registered_for_user_id=None,
            registered_for_household_member_id=child_member_id,  # For the child
            status='registered',
            created_by_id=parent_user_id
        )
        registrations.append(child_registration)

    return registrations
```

**Check-In/Check-Out (Per Person)**
```python
from django.utils import timezone

def check_in_volunteer(registration_id):
    """Check in a specific person"""
    registration = VolunteerRegistration.objects.get(id=registration_id)
    registration.check_in_time = timezone.now()
    registration.status = 'attended'
    registration.save()

def check_out_volunteer(registration_id, hours_served):
    """Check out a specific person and record hours"""
    registration = VolunteerRegistration.objects.get(id=registration_id)
    registration.check_out_time = timezone.now()
    registration.hours_served = hours_served
    registration.save()
```

## Data Consistency Rules

### Database Constraints

**From schema.sql:**
```sql
-- Unique constraints
UNIQUE(opportunity_id, occurrence_datetime)  -- on volunteer_opportunity_occurrences
UNIQUE(occurrence_id, registered_for_user_id)  -- on volunteer_registrations
UNIQUE(occurrence_id, registered_for_household_member_id)  -- on volunteer_registrations
UNIQUE(opportunity_id, requirement_id)  -- on volunteer_opportunity_requirements

-- Foreign keys
volunteer_opportunities.featured_image_id → image_library(id)
volunteer_opportunities.location_id → locations(id)
volunteer_opportunities.contact_person → users(id)
volunteer_opportunities.created_by → users(id)
volunteer_opportunities.updated_by → users(id)

volunteer_opportunity_occurrences.opportunity_id → volunteer_opportunities(id)
volunteer_opportunity_occurrences.recurrence_rule_id → recurrence_rules(id)
volunteer_opportunity_occurrences.override_location_id → locations(id)
volunteer_opportunity_occurrences.override_featured_image_id → image_library(id)
volunteer_opportunity_occurrences.created_by → users(id)
volunteer_opportunity_occurrences.updated_by → users(id)

volunteer_registrations.occurrence_id → volunteer_opportunity_occurrences(id)
volunteer_registrations.household_id → households(id)
volunteer_registrations.registered_by_user_id → users(id)
volunteer_registrations.registered_for_user_id → users(id)
volunteer_registrations.registered_for_household_member_id → household_members(id)
volunteer_registrations.created_by → users(id)
volunteer_registrations.updated_by → users(id)

volunteer_opportunity_requirements.opportunity_id → volunteer_opportunities(id)
volunteer_opportunity_requirements.requirement_id → requirements(id)
volunteer_opportunity_requirements.created_by → users(id)
volunteer_opportunity_requirements.updated_by → users(id)

recurrence_rules.created_by → users(id)
recurrence_rules.updated_by → users(id)

requirements.created_by → users(id)
requirements.updated_by → users(id)
```

### Business Logic Enforcement
- Each registration must have EXACTLY ONE of `registered_for_user_id` or `registered_for_household_member_id` populated (never both, never neither)
- `registered_by_user_id` is always the user who made the registration (adult/parent)
- Override fields should only be populated when `is_individually_modified = true`
- `household_id` should be consistent across all registrations in a family group
- Recurrence rule `entity_type` should always be 'volunteer_opportunity' for this system
- Category must be one of the ENUM values: street_outreach, pantry, community_outreach, mobile_food_distribution, kidz, adopt_a_block
- Status must be one of the ENUM values: registered, attended, no_show, cancelled

## Query Patterns

### Common Queries

**Get all upcoming occurrences with display values**
```sql
SELECT
  o.id,
  o.occurrence_datetime,
  o.end_datetime,
  o.max_volunteers,
  o.timezone,
  -- Use COALESCE to handle overrides
  COALESCE(o.override_title, op.title) as display_title,
  COALESCE(o.override_description, op.description) as display_description,
  COALESCE(o.override_location_id, op.location_id) as display_location_id,
  COALESCE(o.override_minimum_age, op.minimum_age) as display_minimum_age,
  COALESCE(o.override_transportation_required, op.is_transportation_required) as display_transportation_required,
  COALESCE(o.override_featured_image_id, op.featured_image_id) as display_featured_image_id,
  op.category
FROM volunteer_opportunity_occurrences o
JOIN volunteer_opportunities op ON o.opportunity_id = op.id
WHERE o.occurrence_datetime >= NOW()
  AND o.is_cancelled = false
  AND op.is_active = true
ORDER BY o.occurrence_datetime;
```

**Get registration count for occurrence**
```sql
SELECT COUNT(*) as registration_count
FROM volunteer_registrations
WHERE occurrence_id = ?
  AND status IN ('registered', 'attended');
```

**Get all registered people for an occurrence**
```sql
SELECT
  r.id as registration_id,
  r.household_id,
  r.registered_by_user_id,
  r.registered_for_user_id,
  r.registered_for_household_member_id,
  r.status,
  r.hours_served,
  r.check_in_time,
  r.check_out_time,
  -- Person details
  CASE
    WHEN r.registered_for_user_id IS NOT NULL THEN u.email
    WHEN r.registered_for_household_member_id IS NOT NULL THEN p.email
  END as person_email,
  CASE
    WHEN r.registered_for_user_id IS NOT NULL THEN up.first_name
    WHEN r.registered_for_household_member_id IS NOT NULL THEN p.first_name
  END as first_name,
  CASE
    WHEN r.registered_for_user_id IS NOT NULL THEN up.last_name
    WHEN r.registered_for_household_member_id IS NOT NULL THEN p.last_name
  END as last_name,
  -- Is this a minor?
  CASE
    WHEN r.registered_for_household_member_id IS NOT NULL THEN hm.is_minor
    ELSE false
  END as is_minor
FROM volunteer_registrations r
LEFT JOIN users u ON r.registered_for_user_id = u.id
LEFT JOIN profiles prof ON u.id = prof.user_id
LEFT JOIN persons up ON prof.person_id = up.id
LEFT JOIN household_members hm ON r.registered_for_household_member_id = hm.id
LEFT JOIN persons p ON hm.person_id = p.id
WHERE r.occurrence_id = ?
ORDER BY r.household_id, r.registered_for_user_id DESC NULLS LAST;  -- Group families together
```

**Get volunteer hours for a user (including their household member history)**
```sql
-- Total hours for adult user
SELECT SUM(hours_served) as total_hours
FROM volunteer_registrations
WHERE registered_for_user_id = ?
  AND status = 'attended'
  AND hours_served IS NOT NULL;

-- Total hours for a minor (household member)
SELECT SUM(hours_served) as total_hours
FROM volunteer_registrations
WHERE registered_for_household_member_id = ?
  AND status = 'attended'
  AND hours_served IS NOT NULL;
```

**Get all family registrations for an occurrence**
```sql
SELECT
  r.*,
  h.name as household_name,
  COUNT(*) OVER (PARTITION BY r.household_id) as family_size
FROM volunteer_registrations r
JOIN households h ON r.household_id = h.id
WHERE r.occurrence_id = ?
ORDER BY r.household_id;
```

**Get requirements for an opportunity**
```sql
SELECT req.requirement
FROM volunteer_opportunity_requirements vor
JOIN requirements req ON vor.requirement_id = req.id
WHERE vor.opportunity_id = ?
ORDER BY req.requirement;
```

## Error Handling

### Common Validation Rules
- Occurrence datetime must be in the future when created
- End datetime must be after occurrence datetime
- Max volunteers must be positive integer
- Override fields should only be set when `is_individually_modified = true`
- Cannot register same user multiple times for same occurrence (enforced by unique constraint)
- Cannot register same household member multiple times for same occurrence (enforced by unique constraint)
- Cannot exceed max_volunteers capacity
- Must have exactly ONE of registered_for_user_id or registered_for_household_member_id populated
- `registered_by_user_id` must always be populated
- Category must be valid ENUM value
- Status must be valid ENUM value
- hours_served must be DECIMAL(5,2) - max 999.99 hours

### Data Integrity Checks
- Orphaned occurrences (opportunity_id references non-existent opportunity)
- Inconsistent registration counts vs max_volunteers capacity
- Override fields populated but `is_individually_modified = false`
- Recurrence rules with no generated occurrences
- Registrations with both `registered_for_user_id` and `registered_for_household_member_id` populated
- Registrations with neither `registered_for_user_id` nor `registered_for_household_member_id` populated
- Household_id mismatch between registrations in same family group
- Invalid ENUM values for category or status

## Key Takeaways

1. **Each person = one registration record** (no separate participants table)
2. **Household-based grouping** enables family registration tracking
3. **Clear distinction** between who registered vs. who is registered
4. **Individual tracking** of hours, check-in/out per person
5. **Shared requirements** system across events, volunteers, and pantry services
6. **Image library** centralized for all featured images (image_library table)
7. **Template-instance pattern** allows flexible occurrence customization
8. **ENUM types** enforce data consistency for category and status fields
9. **Decimal precision** for hours_served allows accurate tracking (up to 999.99 hours)
10. **Timezone support** per occurrence for multi-timezone organizations
11. **Audit trail** with created_by/updated_by on all major tables
12. **RRULE standard** (RFC 5545) for recurring opportunities

## Database Indexes

**From schema.sql, these indexes are defined:**

```sql
-- Volunteer opportunities
CREATE INDEX idx_volunteer_opportunities_category ON volunteer_opportunities (category);
CREATE INDEX idx_volunteer_opportunities_active ON volunteer_opportunities (is_active);
CREATE INDEX idx_volunteer_opportunities_featured_image ON volunteer_opportunities (featured_image_id);

-- Volunteer opportunity occurrences
CREATE INDEX idx_volunteer_occurrences_opportunity_id ON volunteer_opportunity_occurrences (opportunity_id);
CREATE INDEX idx_volunteer_occurrences_datetime ON volunteer_opportunity_occurrences (occurrence_datetime);
CREATE INDEX idx_volunteer_occurrences_recurrence ON volunteer_opportunity_occurrences (recurrence_rule_id);
CREATE INDEX idx_volunteer_occurrences_override_image ON volunteer_opportunity_occurrences (override_featured_image_id);

-- Volunteer registrations
CREATE INDEX idx_volunteer_registrations_occurrence_id ON volunteer_registrations (occurrence_id);
CREATE INDEX idx_volunteer_registrations_household_id ON volunteer_registrations (household_id);
CREATE INDEX idx_volunteer_registrations_registered_by ON volunteer_registrations (registered_by_user_id);
CREATE INDEX idx_volunteer_registrations_registered_for_user ON volunteer_registrations (registered_for_user_id);
CREATE INDEX idx_volunteer_registrations_registered_for_member ON volunteer_registrations (registered_for_household_member_id);
CREATE INDEX idx_volunteer_registrations_status ON volunteer_registrations (status);

-- Volunteer opportunity requirements
CREATE INDEX idx_vol_opp_req_opportunity_id ON volunteer_opportunity_requirements (opportunity_id);
CREATE INDEX idx_vol_opp_req_requirement_id ON volunteer_opportunity_requirements (requirement_id);

-- Recurrence rules
CREATE INDEX idx_recurrence_rules_entity ON recurrence_rules (entity_type, entity_id);
CREATE INDEX idx_recurrence_rules_dtstart ON recurrence_rules (dtstart);
```

These indexes optimize common query patterns for volunteer management operations.
