from django.db import models
from django.contrib.postgres.fields import ArrayField
import uuid


class Requirement(models.Model):
    """Shared model for requirements table - used by events, pantry services, and volunteer opportunities"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    requirement = models.CharField(max_length=255, unique=True)
    created_by = models.UUIDField(db_column='created_by', null=True, blank=True)
    updated_by = models.UUIDField(db_column='updated_by', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'requirements'
        managed = False
        ordering = ['requirement']

    def __str__(self):
        return self.requirement


class RecurrenceRule(models.Model):
    """Shared model for recurrence_rules table - used for recurring events, pantry schedules, and volunteer opportunities"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    entity_type = models.CharField(max_length=50)
    entity_id = models.UUIDField()
    rrule = models.TextField()
    dtstart = models.DateTimeField()
    dtend = models.DateTimeField(null=True, blank=True)
    timezone = models.CharField(max_length=50, default='America/Chicago')
    exceptions = ArrayField(models.DateTimeField(), null=True, blank=True)
    created_by = models.UUIDField(db_column='created_by', null=True, blank=True)
    updated_by = models.UUIDField(db_column='updated_by', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'recurrence_rules'
        managed = False
        indexes = [
            models.Index(fields=['entity_type', 'entity_id']),
            models.Index(fields=['dtstart']),
        ]

    def __str__(self):
        return f"{self.entity_type} {self.entity_id} - {self.rrule}"
