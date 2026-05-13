"""
Pantry API Serializers
Follows field-level granularity patterns:
- All update serializers use partial=True
- System fields (id, created_at, created_by) are read-only
- All other fields are independently modifiable
"""
from rest_framework import serializers
from .models import (
    PantryServices,
    PantrySchedules,
    PantryAppointments,
    PantryServiceRequirements
)
from common.models import Requirement


# ==========================================
# PANTRY SERVICE SERIALIZERS
# ==========================================

class PantryServiceListSerializer(serializers.ModelSerializer):
    """Serializer for listing pantry services"""

    class Meta:
        model = PantryServices
        fields = [
            'id',
            'type',
            'location_id',
            'max_appointments_per_slot',
            'visit_limit_days',
            'appointment_duration_minutes',
            'is_active',
            'contact_person',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class PantryServiceDetailSerializer(serializers.ModelSerializer):
    """Serializer for pantry service details"""

    class Meta:
        model = PantryServices
        fields = [
            'id',
            'type',
            'location_id',
            'max_appointments_per_slot',
            'visit_limit_days',
            'appointment_duration_minutes',
            'is_active',
            'contact_person',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class PantryServiceCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating pantry services"""

    class Meta:
        model = PantryServices
        fields = [
            'type',
            'location_id',
            'max_appointments_per_slot',
            'visit_limit_days',
            'appointment_duration_minutes',
            'is_active',
            'contact_person',
        ]


class PantryServiceUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating pantry services with full field-level granularity.
    Supports updating any single field or combination of fields.
    All fields are optional except id (provided in URL).
    """

    class Meta:
        model = PantryServices
        fields = [
            'type',
            'location_id',
            'max_appointments_per_slot',
            'visit_limit_days',
            'appointment_duration_minutes',
            'is_active',
            'contact_person',
        ]
        # All fields optional for partial updates
        extra_kwargs = {
            'type': {'required': False},
            'location_id': {'required': False},
            'max_appointments_per_slot': {'required': False},
            'visit_limit_days': {'required': False},
            'appointment_duration_minutes': {'required': False},
            'is_active': {'required': False},
            'contact_person': {'required': False},
        }


# ==========================================
# PANTRY SCHEDULE SERIALIZERS
# ==========================================

class PantryScheduleListSerializer(serializers.ModelSerializer):
    """Serializer for listing pantry schedules"""

    class Meta:
        model = PantrySchedules
        fields = [
            'id',
            'service_id',
            'day_of_week',
            'start_time',
            'end_time',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class PantryScheduleDetailSerializer(serializers.ModelSerializer):
    """Serializer for pantry schedule details"""

    class Meta:
        model = PantrySchedules
        fields = [
            'id',
            'service_id',
            'day_of_week',
            'start_time',
            'end_time',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class PantryScheduleCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating pantry schedules"""

    class Meta:
        model = PantrySchedules
        fields = [
            'service_id',
            'day_of_week',
            'start_time',
            'end_time',
            'is_active',
        ]


class PantryScheduleUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating pantry schedules with full field-level granularity.
    Supports updating any single field or combination of fields.
    All fields are optional except id (provided in URL).
    """

    class Meta:
        model = PantrySchedules
        fields = [
            'day_of_week',
            'start_time',
            'end_time',
            'is_active',
        ]
        # All fields optional for partial updates
        extra_kwargs = {
            'day_of_week': {'required': False},
            'start_time': {'required': False},
            'end_time': {'required': False},
            'is_active': {'required': False},
        }


# ==========================================
# PANTRY APPOINTMENT SERIALIZERS
# ==========================================

class PantryAppointmentListSerializer(serializers.ModelSerializer):
    """Serializer for listing pantry appointments"""

    class Meta:
        model = PantryAppointments
        fields = [
            'id',
            'service_id',
            'schedule_id',
            'user_id',
            'appointment_date',
            'appointment_time',
            'status',
            'household_size',
            'check_in_time',
            'check_out_time',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class PantryAppointmentDetailSerializer(serializers.ModelSerializer):
    """Serializer for pantry appointment details"""

    class Meta:
        model = PantryAppointments
        fields = [
            'id',
            'service_id',
            'schedule_id',
            'user_id',
            'appointment_date',
            'appointment_time',
            'status',
            'household_size',
            'check_in_time',
            'check_out_time',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class PantryAppointmentCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating/booking pantry appointments"""

    class Meta:
        model = PantryAppointments
        fields = [
            'service_id',
            'schedule_id',
            'user_id',
            'appointment_date',
            'appointment_time',
            'household_size',
        ]


class PantryAppointmentUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating pantry appointments with full field-level granularity.
    Supports updating any single field or combination of fields.
    All fields are optional except id (provided in URL).
    """

    class Meta:
        model = PantryAppointments
        fields = [
            'service_id',
            'schedule_id',
            'appointment_date',
            'appointment_time',
            'status',
            'household_size',
            'check_in_time',
            'check_out_time',
        ]
        # All fields optional for partial updates
        extra_kwargs = {
            'service_id': {'required': False},
            'schedule_id': {'required': False},
            'appointment_date': {'required': False},
            'appointment_time': {'required': False},
            'status': {'required': False},
            'household_size': {'required': False},
            'check_in_time': {'required': False},
            'check_out_time': {'required': False},
        }


# ==========================================
# REQUIREMENT SERIALIZERS
# ==========================================

class RequirementSerializer(serializers.ModelSerializer):
    """Serializer for requirements"""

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
        read_only_fields = ['id', 'created_by', 'updated_by', 'created_at', 'updated_at']


class PantryServiceRequirementSerializer(serializers.ModelSerializer):
    """Serializer for pantry service requirements junction table"""
    requirement_detail = RequirementSerializer(source='requirement_id', read_only=True)

    class Meta:
        model = PantryServiceRequirements
        fields = [
            'id',
            'service_id',
            'requirement_id',
            'requirement_detail',
            'created_by',
            'updated_by',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_by', 'updated_by', 'created_at', 'updated_at']


# ==========================================
# AVAILABLE SLOTS SERIALIZER
# ==========================================

class AvailableSlotSerializer(serializers.Serializer):
    """Serializer for available appointment slots"""
    service_id = serializers.UUIDField()
    schedule_id = serializers.UUIDField()
    date = serializers.DateField()
    time = serializers.TimeField()
    available_capacity = serializers.IntegerField()
    day_of_week = serializers.CharField()
