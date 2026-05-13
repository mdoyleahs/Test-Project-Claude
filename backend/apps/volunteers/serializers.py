"""
Serializers for Volunteer Opportunities API

All serializers support partial updates (PATCH) for field-level granularity.
System fields (id, created_at, created_by) are read-only.
"""

from rest_framework import serializers
from .models import (
    VolunteerOpportunity,
    VolunteerOpportunityOccurrence,
    VolunteerRegistration,
    VolunteerOpportunityRequirement,
    Requirement,
    RecurrenceRule,
    VOLUNTEER_CATEGORY_CHOICES,
    VOLUNTEER_STATUS_CHOICES
)
from datetime import datetime


# ============================================================================
# VOLUNTEER OPPORTUNITIES
# ============================================================================

class VolunteerOpportunitySerializer(serializers.ModelSerializer):
    """
    Serializer for volunteer opportunities

    Supports partial updates (PATCH) - all fields except id, created_at, created_by are modifiable
    """

    class Meta:
        model = VolunteerOpportunity
        fields = [
            'id',
            'title',
            'description',
            'featured_image_id',
            'category',
            'location_id',
            'minimum_age',
            'is_transportation_required',
            'contact_person',
            'is_active',
            'created_by',
            'updated_by',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'created_by']
        extra_kwargs = {
            'title': {'required': False},
            'category': {'required': False},
        }


class VolunteerOpportunityCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating volunteer opportunities

    Requires: title, category
    Optional: all other fields
    """

    class Meta:
        model = VolunteerOpportunity
        fields = [
            'title',
            'description',
            'featured_image_id',
            'category',
            'location_id',
            'minimum_age',
            'is_transportation_required',
            'contact_person',
            'is_active',
            'created_by',
            'updated_by',
        ]
        extra_kwargs = {
            'title': {'required': True},
            'category': {'required': True},
        }


class VolunteerOpportunityUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating volunteer opportunities (partial updates)

    All fields are optional - supports updating single fields or any combination
    """

    class Meta:
        model = VolunteerOpportunity
        fields = [
            'title',
            'description',
            'featured_image_id',
            'category',
            'location_id',
            'minimum_age',
            'is_transportation_required',
            'contact_person',
            'is_active',
            'updated_by',
        ]
        extra_kwargs = {
            field: {'required': False} for field in fields
        }


# ============================================================================
# VOLUNTEER OPPORTUNITY OCCURRENCES
# ============================================================================

class VolunteerOpportunityOccurrenceSerializer(serializers.ModelSerializer):
    """
    Serializer for volunteer opportunity occurrences

    Supports partial updates (PATCH) - all fields except id, created_at, created_by are modifiable
    """

    class Meta:
        model = VolunteerOpportunityOccurrence
        fields = [
            'id',
            'opportunity_id',
            'recurrence_rule_id',
            'occurrence_datetime',
            'end_datetime',
            'timezone',
            'max_volunteers',
            'is_cancelled',
            'cancellation_reason',
            'is_individually_modified',
            'override_title',
            'override_description',
            'override_location_id',
            'override_minimum_age',
            'override_transportation_required',
            'override_featured_image_id',
            'created_by',
            'updated_by',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'created_by']
        extra_kwargs = {
            'opportunity_id': {'required': False},
            'occurrence_datetime': {'required': False},
            'end_datetime': {'required': False},
            'max_volunteers': {'required': False},
        }


class VolunteerOpportunityOccurrenceCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating volunteer opportunity occurrences

    Requires: opportunity_id, occurrence_datetime, end_datetime, max_volunteers
    Optional: all other fields
    """

    class Meta:
        model = VolunteerOpportunityOccurrence
        fields = [
            'opportunity_id',
            'recurrence_rule_id',
            'occurrence_datetime',
            'end_datetime',
            'timezone',
            'max_volunteers',
            'is_cancelled',
            'cancellation_reason',
            'is_individually_modified',
            'override_title',
            'override_description',
            'override_location_id',
            'override_minimum_age',
            'override_transportation_required',
            'override_featured_image_id',
            'created_by',
            'updated_by',
        ]
        extra_kwargs = {
            'opportunity_id': {'required': True},
            'occurrence_datetime': {'required': True},
            'end_datetime': {'required': True},
            'max_volunteers': {'required': True},
        }


class VolunteerOpportunityOccurrenceUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating volunteer opportunity occurrences (partial updates)

    All fields are optional - supports updating single fields or any combination
    """

    class Meta:
        model = VolunteerOpportunityOccurrence
        fields = [
            'occurrence_datetime',
            'end_datetime',
            'timezone',
            'max_volunteers',
            'is_cancelled',
            'cancellation_reason',
            'is_individually_modified',
            'override_title',
            'override_description',
            'override_location_id',
            'override_minimum_age',
            'override_transportation_required',
            'override_featured_image_id',
            'updated_by',
        ]
        extra_kwargs = {
            field: {'required': False} for field in fields
        }


# ============================================================================
# VOLUNTEER REGISTRATIONS
# ============================================================================

class VolunteerRegistrationSerializer(serializers.ModelSerializer):
    """
    Serializer for volunteer registrations

    Supports partial updates (PATCH) - all fields except id, created_at, created_by are modifiable
    """

    class Meta:
        model = VolunteerRegistration
        fields = [
            'id',
            'occurrence_id',
            'household_id',
            'registered_by_user_id',
            'registered_for_user_id',
            'registered_for_household_member_id',
            'registered_date',
            'status',
            'hours_served',
            'check_in_time',
            'check_out_time',
            'created_by',
            'updated_by',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'created_by', 'registered_date']
        extra_kwargs = {
            'occurrence_id': {'required': False},
            'registered_by_user_id': {'required': False},
        }


class VolunteerRegistrationCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating volunteer registrations

    Requires: occurrence_id, registered_by_user_id
    Either registered_for_user_id OR registered_for_household_member_id is required
    Optional: household_id, status, hours_served, check_in_time, check_out_time
    """

    class Meta:
        model = VolunteerRegistration
        fields = [
            'occurrence_id',
            'household_id',
            'registered_by_user_id',
            'registered_for_user_id',
            'registered_for_household_member_id',
            'status',
            'hours_served',
            'check_in_time',
            'check_out_time',
            'created_by',
            'updated_by',
        ]
        extra_kwargs = {
            'occurrence_id': {'required': True},
            'registered_by_user_id': {'required': True},
        }

    def validate(self, data):
        """Ensure either registered_for_user_id or registered_for_household_member_id is provided"""
        if not data.get('registered_for_user_id') and not data.get('registered_for_household_member_id'):
            raise serializers.ValidationError(
                "Either registered_for_user_id or registered_for_household_member_id must be provided"
            )
        return data


class VolunteerRegistrationUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating volunteer registrations (partial updates)

    All fields are optional - supports updating single fields or any combination
    Common use cases:
    - Update status only
    - Update check_in_time only
    - Update check_out_time only
    - Update hours_served only
    """

    class Meta:
        model = VolunteerRegistration
        fields = [
            'status',
            'hours_served',
            'check_in_time',
            'check_out_time',
            'updated_by',
        ]
        extra_kwargs = {
            field: {'required': False} for field in fields
        }


# ============================================================================
# REQUIREMENTS
# ============================================================================

class RequirementSerializer(serializers.ModelSerializer):
    """
    Serializer for requirements (shared across volunteers, events, pantry)

    Supports partial updates (PATCH) - all fields except id, created_at, created_by are modifiable
    """

    class Meta:
        model = Requirement
        fields = [
            'id',
            'requirement',
            'created_by',
            'updated_by',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'created_by']
        extra_kwargs = {
            'requirement': {'required': False},
        }


class RequirementCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating requirements

    Requires: requirement (unique)
    """

    class Meta:
        model = Requirement
        fields = [
            'requirement',
            'created_by',
            'updated_by',
        ]
        extra_kwargs = {
            'requirement': {'required': True},
        }


# ============================================================================
# VOLUNTEER OPPORTUNITY REQUIREMENTS (JUNCTION TABLE)
# ============================================================================

class VolunteerOpportunityRequirementSerializer(serializers.ModelSerializer):
    """
    Serializer for volunteer opportunity requirements junction table
    """

    class Meta:
        model = VolunteerOpportunityRequirement
        fields = [
            'id',
            'opportunity_id',
            'requirement_id',
            'created_by',
            'updated_by',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'created_by']


class VolunteerOpportunityRequirementCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for adding requirements to volunteer opportunities

    Requires: opportunity_id, requirement_id
    """

    class Meta:
        model = VolunteerOpportunityRequirement
        fields = [
            'opportunity_id',
            'requirement_id',
            'created_by',
            'updated_by',
        ]
        extra_kwargs = {
            'opportunity_id': {'required': True},
            'requirement_id': {'required': True},
        }


# ============================================================================
# RECURRENCE RULES
# ============================================================================

class RecurrenceRuleSerializer(serializers.ModelSerializer):
    """
    Serializer for recurrence rules (shared across volunteers, events, pantry)

    Supports partial updates (PATCH) - all fields except id, created_at, created_by are modifiable
    """

    class Meta:
        model = RecurrenceRule
        fields = [
            'id',
            'entity_type',
            'entity_id',
            'rrule',
            'dtstart',
            'dtend',
            'timezone',
            'exceptions',
            'created_by',
            'updated_by',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'created_by']
        extra_kwargs = {
            'entity_type': {'required': False},
            'entity_id': {'required': False},
            'rrule': {'required': False},
            'dtstart': {'required': False},
        }


class RecurrenceRuleCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating recurrence rules

    Requires: entity_type, entity_id, rrule, dtstart
    Optional: dtend, timezone, exceptions
    """

    class Meta:
        model = RecurrenceRule
        fields = [
            'entity_type',
            'entity_id',
            'rrule',
            'dtstart',
            'dtend',
            'timezone',
            'exceptions',
            'created_by',
            'updated_by',
        ]
        extra_kwargs = {
            'entity_type': {'required': True},
            'entity_id': {'required': True},
            'rrule': {'required': True},
            'dtstart': {'required': True},
        }


class RecurrenceRuleUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating recurrence rules (partial updates)

    All fields are optional - supports updating single fields or any combination
    """

    class Meta:
        model = RecurrenceRule
        fields = [
            'rrule',
            'dtstart',
            'dtend',
            'timezone',
            'exceptions',
            'updated_by',
        ]
        extra_kwargs = {
            field: {'required': False} for field in fields
        }
