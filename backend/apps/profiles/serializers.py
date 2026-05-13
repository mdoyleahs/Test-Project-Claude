"""
Serializers for user profile management.
Handles complex nested relationships between profiles, persons, addresses, and emergency contacts.
"""

from rest_framework import serializers
from apps.authentication.models import (
    User, Profile, Address, CommunicationPreference
)
from apps.households.models import Person, EmergencyContact


class AddressSerializer(serializers.ModelSerializer):
    """Serializer for Address model"""
    class Meta:
        model = Address
        fields = [
            'street', 'line_2', 'city',
            'state', 'zip', 'country'
        ]


class EmergencyContactPersonSerializer(serializers.ModelSerializer):
    """Serializer for Person data within emergency contact"""
    class Meta:
        model = Person
        fields = ['first_name', 'last_name', 'phone', 'email']


class EmergencyContactSerializer(serializers.Serializer):
    """
    Custom serializer for emergency contact handling.
    Creates/updates both Person and EmergencyContact records.
    """
    name = serializers.CharField(source='person.full_name', read_only=True)
    emergency_contact_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    emergency_contact_phone = serializers.CharField(write_only=True, required=False, allow_blank=True)
    emergency_contact_email = serializers.EmailField(write_only=True, required=False, allow_blank=True)
    emergency_contact_relationship = serializers.ChoiceField(
        choices=['spouse', 'sibling', 'child', 'friend', 'aunt', 'uncle', 'mother', 'father', 'pastor', 'other'],
        required=False,
        allow_blank=True
    )


class CommunicationPreferenceSerializer(serializers.ModelSerializer):
    """Serializer for communication preferences"""
    communication_preferences = serializers.SerializerMethodField()

    class Meta:
        model = CommunicationPreference
        fields = ['communication_preferences']

    def get_communication_preferences(self, obj):
        """Convert boolean fields to array format matching frontend"""
        preferences = []
        if obj.email_enabled:
            preferences.append('Email')
        if obj.sms_enabled:
            preferences.append('SMS')
        if obj.phone_enabled:
            preferences.append('Phone')
        return preferences


class UserSettingsSerializer(serializers.Serializer):
    """
    Comprehensive serializer for user settings page.
    Maps all frontend fields to exact database columns.
    """
    # Profile Tab - Person fields via profiles.person_id
    first_name = serializers.CharField(max_length=100)
    last_name = serializers.CharField(max_length=100)
    email = serializers.EmailField(read_only=True)  # Read-only from users.email
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    date_of_birth = serializers.DateField(required=False, allow_null=True)
    gender = serializers.ChoiceField(choices=['male', 'female'], required=False, allow_blank=True)

    # Personal Info Tab - Address fields via profiles.address_id
    address_street = serializers.CharField(
        source='address.street', max_length=255,
        required=False, allow_blank=True
    )
    address_line_2 = serializers.CharField(
        source='address.line_2', max_length=255,
        required=False, allow_blank=True
    )
    address_city = serializers.CharField(
        source='address.city', max_length=100,
        required=False, allow_blank=True
    )
    address_state = serializers.CharField(
        source='address.state', max_length=50,
        required=False, allow_blank=True
    )
    address_zip = serializers.CharField(
        source='address.zip', max_length=20,
        required=False, allow_blank=True
    )
    address_country = serializers.CharField(
        source='address.country', max_length=100,
        required=False, default='United States'
    )

    # Personal Info Tab - Emergency Contact
    emergency_contact_name = serializers.CharField(required=False, allow_blank=True)
    emergency_contact_phone = serializers.CharField(required=False, allow_blank=True)
    emergency_contact_email = serializers.EmailField(required=False, allow_blank=True)
    emergency_contact_relationship = serializers.ChoiceField(
        choices=['spouse', 'sibling', 'child', 'friend', 'aunt', 'uncle', 'mother', 'father', 'pastor', 'other'],
        required=False, allow_blank=True
    )

    # Volunteer Tab
    has_volunteered_before = serializers.BooleanField(required=False)
    volunteer_availability = serializers.ChoiceField(
        choices=['daily', 'weekly', 'monthly', 'quarterly', 'never'],
        required=False, allow_blank=True
    )
    days_available = serializers.ListField(
        child=serializers.ChoiceField(choices=['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']),
        required=False, default=list
    )
    communication_preferences = serializers.ListField(
        child=serializers.ChoiceField(choices=['SMS', 'Email', 'Phone']),
        required=False, default=list
    )

    def to_representation(self, instance):
        """
        Serialize from Profile instance to frontend format.
        Handles nested relationships and data transformation.
        """
        user = instance.user
        person = instance.person
        address = instance.address
        emergency_contact = user.emergency_contact

        data = {
            # Profile Tab
            'first_name': person.first_name if person else '',
            'last_name': person.last_name if person else '',
            'email': user.email,
            'phone': person.phone if person else '',
            'date_of_birth': person.date_of_birth if person else None,
            'gender': person.gender if person else '',

            # Personal Info - Address
            'address_street': address.street if address else '',
            'address_line_2': address.line_2 if address else '',
            'address_city': address.city if address else '',
            'address_state': address.state if address else '',
            'address_zip': address.zip if address else '',
            'address_country': address.country if address else 'United States',

            # Personal Info - Emergency Contact
            'emergency_contact_name': '',
            'emergency_contact_phone': '',
            'emergency_contact_email': '',
            'emergency_contact_relationship': '',

            # Volunteer Tab
            'has_volunteered_before': instance.has_volunteered_before,
            'volunteer_availability': instance.volunteer_availability or '',
            'days_available': instance.days_available or [],
            'communication_preferences': []
        }

        # Handle emergency contact if exists
        if emergency_contact and emergency_contact.person:
            ec_person = emergency_contact.person
            data['emergency_contact_name'] = f"{ec_person.first_name} {ec_person.last_name}".strip()
            data['emergency_contact_phone'] = ec_person.phone or ''
            data['emergency_contact_email'] = ec_person.email or ''
            data['emergency_contact_relationship'] = emergency_contact.relationship or ''

        # Handle communication preferences
        try:
            comm_prefs = CommunicationPreference.objects.get(user=user)
            preferences = []
            if comm_prefs.email_enabled:
                preferences.append('Email')
            if comm_prefs.sms_enabled:
                preferences.append('SMS')
            if comm_prefs.phone_enabled:
                preferences.append('Phone')
            data['communication_preferences'] = preferences
        except CommunicationPreference.DoesNotExist:
            pass

        return data

    def update(self, instance, validated_data):
        """
        Update Profile and related models from validated data.
        Handles creation of Address and EmergencyContact if needed.
        """
        # Extract nested data
        address_data = validated_data.pop('address', {})

        # Update Person fields
        person = instance.person
        if person:
            person.first_name = validated_data.get('first_name', person.first_name)
            person.last_name = validated_data.get('last_name', person.last_name)
            person.phone = validated_data.get('phone', person.phone)
            person.date_of_birth = validated_data.get('date_of_birth', person.date_of_birth)
            person.gender = validated_data.get('gender', person.gender)
            person.save()

        # Handle Address creation/update
        if address_data and any(address_data.values()):
            if instance.address:
                # Update existing address
                for key, value in address_data.items():
                    setattr(instance.address, key, value)
                instance.address.save()
            else:
                # Create new address
                address = Address.objects.create(address_type='persons_address', **address_data)
                instance.address = address

        # Handle Emergency Contact
        emergency_name = validated_data.get('emergency_contact_name', '').strip()
        if emergency_name:
            # Parse name into first and last
            name_parts = emergency_name.split(' ', 1)
            ec_first_name = name_parts[0] if name_parts else ''
            ec_last_name = name_parts[1] if len(name_parts) > 1 else ''

            emergency_contact = instance.user.emergency_contact
            if emergency_contact and emergency_contact.person:
                # Update existing emergency contact person
                ec_person = emergency_contact.person
                ec_person.first_name = ec_first_name
                ec_person.last_name = ec_last_name
                ec_person.phone = validated_data.get('emergency_contact_phone', ec_person.phone)
                ec_person.email = validated_data.get('emergency_contact_email', ec_person.email)
                ec_person.save()

                # Update relationship
                emergency_contact.relationship = validated_data.get('emergency_contact_relationship', emergency_contact.relationship)
                emergency_contact.save()
            else:
                # Create new emergency contact
                ec_person = Person.objects.create(
                    first_name=ec_first_name,
                    last_name=ec_last_name,
                    phone=validated_data.get('emergency_contact_phone', ''),
                    email=validated_data.get('emergency_contact_email', '')
                )

                if emergency_contact:
                    # Update existing EmergencyContact with new person
                    emergency_contact.person = ec_person
                    emergency_contact.relationship = validated_data.get('emergency_contact_relationship', '')
                    emergency_contact.save()
                else:
                    # Create new EmergencyContact
                    emergency_contact = EmergencyContact.objects.create(
                        person=ec_person,
                        relationship=validated_data.get('emergency_contact_relationship', '')
                    )
                    instance.user.emergency_contact = emergency_contact
                    instance.user.save()

        # Update Profile fields
        if 'has_volunteered_before' in validated_data:
            instance.has_volunteered_before = validated_data['has_volunteered_before']

        if 'volunteer_availability' in validated_data:
            instance.volunteer_availability = validated_data['volunteer_availability']

        if 'days_available' in validated_data:
            instance.days_available = validated_data['days_available']

        # Handle Communication Preferences
        if 'communication_preferences' in validated_data:
            prefs_list = validated_data['communication_preferences']
            comm_prefs, created = CommunicationPreference.objects.get_or_create(
                user=instance.user,
                defaults={
                    'email_enabled': 'Email' in prefs_list,
                    'sms_enabled': 'SMS' in prefs_list,
                    'phone_enabled': 'Phone' in prefs_list
                }
            )
            if not created:
                comm_prefs.email_enabled = 'Email' in prefs_list
                comm_prefs.sms_enabled = 'SMS' in prefs_list
                comm_prefs.phone_enabled = 'Phone' in prefs_list
                comm_prefs.save()

        instance.save()
        return instance