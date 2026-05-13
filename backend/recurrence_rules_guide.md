# KC Dream Center - Recurrence Rules Implementation Guide

## Overview

The KC Dream Center uses RFC 5545 RRULE standard for handling recurring events, volunteer opportunities, and other scheduled items. This provides Google Calendar-level recurrence functionality.

## Database Structure

### recurrence_rules Table

```sql
Table recurrence_rules {
  id uuid [pk]
  entity_type varchar(50) [not null] // "volunteer_opportunity", "event", etc.
  entity_id uuid [not null] // ID of the entity this rule applies to
  rrule text [not null] // RFC 5545 RRULE string
  dtstart timestamp [not null] // First occurrence date/time
  dtend timestamp // End of recurrence series (optional)
  timezone varchar(50) [default: 'America/Chicago'] // Timezone context
  exceptions timestamp[] // Array of exception dates
  created_at timestamp [default: `now()`]
  updated_at timestamp [default: `now()`]

  Indexes {
    (entity_type, entity_id)
    dtstart
  }
}
```

### Entity Relationship

Recurrence rules use a **polymorphic relationship** pattern:
- `entity_type`: Identifies what type of entity recurs
- `entity_id`: The UUID of the specific entity
- No direct foreign key needed - relationship is logical

## RRULE Format

RRULE follows RFC 5545 standard. Format: `FREQ=frequency[;param=value]*`

### Core Parameters

- **FREQ**: Required frequency (DAILY, WEEKLY, MONTHLY, YEARLY)
- **INTERVAL**: How often (every N periods)
- **COUNT**: Number of occurrences
- **UNTIL**: End date (format: YYYYMMDDTHHMMSSZ)
- **BYDAY**: Days of week (MO, TU, WE, TH, FR, SA, SU)
- **BYMONTHDAY**: Day of month (1-31)
- **BYMONTH**: Month (1-12)

## Common RRULE Examples

### Basic Patterns

```sql
-- Every day
"FREQ=DAILY"

-- Every week (same day as dtstart)
"FREQ=WEEKLY"

-- Every 2 weeks
"FREQ=WEEKLY;INTERVAL=2"

-- Every month (same date as dtstart)
"FREQ=MONTHLY"

-- Every year
"FREQ=YEARLY"
```

### Specific Days

```sql
-- Every Tuesday
"FREQ=WEEKLY;BYDAY=TU"

-- Every Tuesday and Thursday
"FREQ=WEEKLY;BYDAY=TU,TH"

-- Every weekday (Monday through Friday)
"FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR"

-- Every weekend
"FREQ=WEEKLY;BYDAY=SA,SU"
```

### Monthly Patterns

```sql
-- 15th of every month
"FREQ=MONTHLY;BYMONTHDAY=15"

-- Last day of every month
"FREQ=MONTHLY;BYMONTHDAY=-1"

-- Second Tuesday of every month
"FREQ=MONTHLY;BYDAY=2TU"

-- Last Friday of every month
"FREQ=MONTHLY;BYDAY=-1FR"
```

### Limited Occurrences

```sql
-- Daily for 10 days
"FREQ=DAILY;COUNT=10"

-- Weekly until December 31, 2025
"FREQ=WEEKLY;UNTIL=20251231T235959Z"

-- Every other Wednesday, 5 times
"FREQ=WEEKLY;INTERVAL=2;BYDAY=WE;COUNT=5"
```

## Django Implementation

### Models

```python
from dateutil.rrule import rrulestr
from django.contrib.postgres.fields import ArrayField

class RecurrenceRule(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    entity_type = models.CharField(max_length=50)
    entity_id = models.UUIDField()
    rrule = models.TextField()
    dtstart = models.DateTimeField()
    dtend = models.DateTimeField(null=True, blank=True)
    timezone = models.CharField(max_length=50, default='America/Chicago')
    exceptions = ArrayField(models.DateTimeField(), default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=['entity_type', 'entity_id']),
            models.Index(fields=['dtstart']),
        ]

    def get_occurrences(self, start_date=None, end_date=None, count=None):
        """Generate occurrence dates using dateutil.rrule"""
        from dateutil.rrule import rrulestr
        from pytz import timezone
        
        # Parse the RRULE
        rule = rrulestr(self.rrule, dtstart=self.dtstart)
        
        # Get occurrences
        if count:
            occurrences = list(rule[:count])
        elif end_date:
            occurrences = list(rule.between(start_date or self.dtstart, end_date))
        else:
            # Default to next 50 occurrences
            occurrences = list(rule[:50])
        
        # Remove exceptions
        return [occ for occ in occurrences if occ not in self.exceptions]
```

### Usage in Volunteer Opportunities

```python
class VolunteerOpportunity(models.Model):
    # ... existing fields
    
    @property
    def recurrence_rule(self):
        """Get the recurrence rule for this opportunity"""
        return RecurrenceRule.objects.filter(
            entity_type='volunteer_opportunity',
            entity_id=self.id
        ).first()
    
    def get_next_occurrences(self, count=10):
        """Get next occurrence dates"""
        rule = self.recurrence_rule
        if rule:
            return rule.get_occurrences(count=count)
        return []
    
    def add_exception(self, exception_date):
        """Cancel a specific occurrence"""
        rule = self.recurrence_rule
        if rule:
            rule.exceptions.append(exception_date)
            rule.save()
```

## API Implementation

### Creating a Recurring Volunteer Opportunity

```python
# POST /api/volunteer-opportunities/
{
    "title": "Weekly Food Bank Volunteer",
    "description": "Help distribute food to families in need",
    "category": "food_distribution",
    "max_volunteers": 10,
    "minimum_age": 16,
    "contact_person": "person-uuid",
    "recurrence": {
        "rrule": "FREQ=WEEKLY;BYDAY=TU",
        "dtstart": "2025-01-14T09:00:00",
        "timezone": "America/Chicago"
    }
}
```

### Getting Upcoming Occurrences

```python
# GET /api/volunteer-opportunities/{id}/occurrences/?start=2025-01-01&end=2025-12-31
{
    "occurrences": [
        {
            "date": "2025-01-14T09:00:00",
            "volunteers_needed": 10,
            "volunteers_registered": 3
        },
        {
            "date": "2025-01-21T09:00:00", 
            "volunteers_needed": 10,
            "volunteers_registered": 0
        }
        // ... more occurrences
    ]
}
```

### Canceling a Single Occurrence

```python
# POST /api/volunteer-opportunities/{id}/cancel-occurrence/
{
    "date": "2025-01-21T09:00:00",
    "reason": "Holiday closure"
}
```

## Frontend Implementation (React)

### Using RRULE.js

```bash
npm install rrule
```

```typescript
import { RRule } from 'rrule';

// Parse RRULE from API
const rule = RRule.fromString('FREQ=WEEKLY;BYDAY=TU');

// Generate next 10 occurrences
const occurrences = rule.all((date, i) => i < 10);

// Display human-readable text
const humanText = rule.toText(); // "every week on Tuesday"
```

### Recurrence Builder Component

```typescript
interface RecurrenceBuilderProps {
  onChange: (rrule: string) => void;
}

const RecurrenceBuilder: React.FC<RecurrenceBuilderProps> = ({ onChange }) => {
  const [frequency, setFrequency] = useState('WEEKLY');
  const [interval, setInterval] = useState(1);
  const [days, setDays] = useState<string[]>([]);
  
  const buildRRule = () => {
    const parts = [`FREQ=${frequency}`];
    
    if (interval > 1) {
      parts.push(`INTERVAL=${interval}`);
    }
    
    if (days.length > 0) {
      parts.push(`BYDAY=${days.join(',')}`);
    }
    
    const rrule = parts.join(';');
    onChange(rrule);
  };
  
  // ... rest of component
};
```

## Testing RRULE Patterns

### Common Test Cases

```python
def test_weekly_recurrence():
    rule = RecurrenceRule.objects.create(
        entity_type='volunteer_opportunity',
        entity_id=opportunity.id,
        rrule='FREQ=WEEKLY;BYDAY=TU',
        dtstart=datetime(2025, 1, 14, 9, 0)  # Tuesday
    )
    
    occurrences = rule.get_occurrences(count=4)
    
    # Should be 4 consecutive Tuesdays
    assert len(occurrences) == 4
    assert all(occ.weekday() == 1 for occ in occurrences)  # Tuesday = 1

def test_monthly_second_tuesday():
    rule = RecurrenceRule.objects.create(
        entity_type='volunteer_opportunity',
        entity_id=opportunity.id,
        rrule='FREQ=MONTHLY;BYDAY=2TU',
        dtstart=datetime(2025, 1, 14, 9, 0)  # 2nd Tuesday of January
    )
    
    occurrences = rule.get_occurrences(count=3)
    
    # Should be 2nd Tuesday of next 3 months
    assert len(occurrences) == 3
    for occ in occurrences:
        # Verify it's the 2nd Tuesday of the month
        assert occ.weekday() == 1  # Tuesday
        assert 8 <= occ.day <= 14  # 2nd week of month
```

## Libraries and Resources

### Python Libraries
- `python-dateutil` - Core RRULE parsing and generation
- `pytz` - Timezone handling

### JavaScript Libraries  
- `rrule.js` - RRULE parsing and generation for frontend
- `moment-timezone` - Timezone handling

### Online Tools
- [RRULE.js Demo](https://jkbrzt.github.io/rrule/) - Test RRULE patterns
- [RFC 5545 Specification](https://tools.ietf.org/html/rfc5545) - Official standard

## Best Practices

1. **Always specify timezone** in the recurrence rule
2. **Use dtstart** to define the first occurrence time
3. **Store exceptions** as array of timestamps for cancelled occurrences  
4. **Validate RRULE** strings before saving to database
5. **Limit occurrence generation** to prevent infinite loops
6. **Cache generated occurrences** for better performance
7. **Handle timezone conversions** carefully for display

This system provides the same recurrence capabilities as Google Calendar while maintaining a clean, extensible database des