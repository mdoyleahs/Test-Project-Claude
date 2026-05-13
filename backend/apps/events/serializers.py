from rest_framework import serializers
from .models import Event, EventRegistration, Requirement, EventRequirement
from datetime import datetime


class EventSerializer(serializers.ModelSerializer):
    """Serializer for Event model with related data"""

    # Related data fields (read-only)
    location = serializers.SerializerMethodField()
    contactPerson = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField()

    # Computed fields (read-only)
    spotsRemaining = serializers.SerializerMethodField()
    isFull = serializers.SerializerMethodField()
    isPast = serializers.SerializerMethodField()

    # Formatted fields for output
    eventDate = serializers.DateField(source='event_date', format='%Y-%m-%d')
    startTime = serializers.TimeField(source='start_time', format='%H:%M')
    endTime = serializers.TimeField(source='end_time', format='%H:%M')
    maxAttendees = serializers.IntegerField(source='max_attendees')
    currentAttendees = serializers.SerializerMethodField(read_only=True)
    isActive = serializers.BooleanField(source='is_active')
    featuredImageId = serializers.UUIDField(source='featured_image_id', allow_null=True, required=False)
    locationId = serializers.UUIDField(source='location_id', allow_null=True, required=False, write_only=True)
    contactPersonId = serializers.UUIDField(source='contact_person', allow_null=True, required=False, write_only=True)
    createdAt = serializers.DateTimeField(source='created_at', format='%Y-%m-%d', read_only=True)

    class Meta:
        model = Event
        fields = [
            'id', 'title', 'description', 'category', 'eventDate', 'startTime',
            'endTime', 'location', 'locationId', 'maxAttendees', 'currentAttendees',
            'spotsRemaining', 'isFull', 'isPast', 'contactPerson', 'contactPersonId',
            'isActive', 'featuredImageId', 'image', 'createdAt'
        ]
        read_only_fields = ['id', 'createdAt']

    def get_location(self, obj):
        """Get location name from locations table"""
        if obj.location_id:
            try:
                from apps.locations.models import Location
                location = Location.objects.get(id=obj.location_id)
                return location.name
            except Location.DoesNotExist:
                return "Location not found"
        return "Kansas City Dream Center"

    def get_image(self, obj):
        """Get featured image URL from image library"""
        if obj.featured_image_id:
            try:
                from apps.media.models import ImageLibrary
                from core.azure_storage import AzureStorage
                image = ImageLibrary.objects.get(id=obj.featured_image_id)
                return AzureStorage.get_blob_url(image.blob_url, is_public=True)
            except ImageLibrary.DoesNotExist:
                return None
        return None

    def get_contactPerson(self, obj):
        """Get contact person name - simplified for now"""
        # TODO: Join with users table to get actual contact person name
        if obj.contact_person:
            return f"Contact {obj.contact_person}"
        return None

    def get_currentAttendees(self, obj):
        """Calculate current attendees from registrations"""
        return obj.current_attendees

    def get_spotsRemaining(self, obj):
        """Calculate remaining spots"""
        current = obj.current_attendees
        return obj.max_attendees - current

    def get_isFull(self, obj):
        """Check if event is full"""
        return obj.current_attendees >= obj.max_attendees

    def get_isPast(self, obj):
        """Check if event is in the past"""
        from datetime import date
        return obj.event_date < date.today()


class EventRegistrationSerializer(serializers.ModelSerializer):
    """Serializer for EventRegistration model - matches new database schema"""

    eventId = serializers.UUIDField(source='event_id')
    householdId = serializers.UUIDField(source='household_id', allow_null=True, required=False)
    registeredByUserId = serializers.UUIDField(source='registered_by_user_id')
    registeredForUserId = serializers.UUIDField(source='registered_for_user_id', allow_null=True, required=False)
    registeredForHouseholdMemberId = serializers.UUIDField(source='registered_for_household_member_id', allow_null=True, required=False)
    registeredDate = serializers.DateTimeField(source='registered_date', format='%Y-%m-%d %H:%M:%S', read_only=True)
    numberOfAttendees = serializers.IntegerField(source='number_of_attendees', default=1)
    checkInTime = serializers.DateTimeField(source='check_in_time', format='%Y-%m-%d %H:%M:%S', allow_null=True, required=False)
    checkOutTime = serializers.DateTimeField(source='check_out_time', format='%Y-%m-%d %H:%M:%S', allow_null=True, required=False)
    event = EventSerializer(read_only=True)

    # User name fields
    registeredByUserName = serializers.SerializerMethodField()
    registeredForUserName = serializers.SerializerMethodField()

    class Meta:
        model = EventRegistration
        fields = [
            'id', 'eventId', 'householdId', 'registeredByUserId', 'registeredByUserName',
            'registeredForUserId', 'registeredForUserName', 'registeredForHouseholdMemberId',
            'registeredDate', 'status', 'numberOfAttendees', 'checkInTime', 'checkOutTime', 'event'
        ]
        read_only_fields = ['id', 'registeredDate', 'event', 'registeredByUserName', 'registeredForUserName']

    def get_registeredByUserName(self, obj):
        """Get the name of the user who created the registration"""
        if obj.registered_by_user_id:
            try:
                from django.contrib.auth import get_user_model
                User = get_user_model()
                user = User.objects.get(id=obj.registered_by_user_id)
                return f"{user.first_name} {user.last_name}".strip() or user.email
            except User.DoesNotExist:
                return None
        return None

    def get_registeredForUserName(self, obj):
        """Get the name of the user who is registered for the event"""
        if obj.registered_for_user_id:
            try:
                from django.contrib.auth import get_user_model
                User = get_user_model()
                user = User.objects.get(id=obj.registered_for_user_id)
                return f"{user.first_name} {user.last_name}".strip() or user.email
            except User.DoesNotExist:
                return None
        return None


class RequirementSerializer(serializers.ModelSerializer):
    """Serializer for Requirement model"""

    createdBy = serializers.UUIDField(source='created_by', allow_null=True, required=False)
    updatedBy = serializers.UUIDField(source='updated_by', allow_null=True, required=False)
    createdAt = serializers.DateTimeField(source='created_at', format='%Y-%m-%d %H:%M:%S', read_only=True)
    updatedAt = serializers.DateTimeField(source='updated_at', format='%Y-%m-%d %H:%M:%S', read_only=True)

    class Meta:
        model = Requirement
        fields = ['id', 'requirement', 'createdBy', 'updatedBy', 'createdAt', 'updatedAt']
        read_only_fields = ['id', 'createdAt', 'updatedAt']


class EventRequirementSerializer(serializers.ModelSerializer):
    """Serializer for EventRequirement model"""

    eventId = serializers.UUIDField(source='event_id')
    requirementId = serializers.UUIDField(source='requirement_id')
    requirement = serializers.SerializerMethodField()
    createdBy = serializers.UUIDField(source='created_by', allow_null=True, required=False)
    updatedBy = serializers.UUIDField(source='updated_by', allow_null=True, required=False)
    createdAt = serializers.DateTimeField(source='created_at', format='%Y-%m-%d %H:%M:%S', read_only=True)
    updatedAt = serializers.DateTimeField(source='updated_at', format='%Y-%m-%d %H:%M:%S', read_only=True)

    class Meta:
        model = EventRequirement
        fields = ['id', 'eventId', 'requirementId', 'requirement', 'createdBy', 'updatedBy', 'createdAt', 'updatedAt']
        read_only_fields = ['id', 'createdAt', 'updatedAt']

    def get_requirement(self, obj):
        """Get the full requirement object"""
        try:
            requirement = Requirement.objects.get(id=obj.requirement_id)
            return RequirementSerializer(requirement).data
        except Requirement.DoesNotExist:
            return None


class EventDetailSerializer(EventSerializer):
    """Extended serializer with registration information and requirements"""

    registrations = serializers.SerializerMethodField()
    requirements = serializers.SerializerMethodField()

    class Meta(EventSerializer.Meta):
        fields = EventSerializer.Meta.fields + ['registrations', 'requirements']

    def get_registrations(self, obj):
        """Get all registrations for this event"""
        registrations = EventRegistration.objects.filter(event_id=obj.id)
        return EventRegistrationSerializer(registrations, many=True).data

    def get_requirements(self, obj):
        """Get all requirements for this event"""
        event_requirements = EventRequirement.objects.filter(event_id=obj.id)
        return EventRequirementSerializer(event_requirements, many=True).data