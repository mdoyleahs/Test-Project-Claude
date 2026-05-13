"""
Household Management Serializers

Serializers for households, household members, persons, and emergency contacts.
All update serializers support partial updates (PATCH method).
"""
from rest_framework import serializers
from .models import Household, HouseholdMember, Person, EmergencyContact, UserEmergencyContact
from apps.users.models import User


# ==================== Person Serializers ====================

class PersonSerializer(serializers.ModelSerializer):
    """
    Person serializer for read operations.
    """
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = Person
        fields = [
            'id', 'first_name', 'last_name', 'full_name', 'email',
            'phone', 'date_of_birth', 'gender', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'full_name']


class PersonCreateSerializer(serializers.ModelSerializer):
    """
    Person serializer for create operations.
    """
    class Meta:
        model = Person
        fields = [
            'first_name', 'last_name', 'email', 'phone',
            'date_of_birth', 'gender'
        ]


class PersonUpdateSerializer(serializers.ModelSerializer):
    """
    Person serializer for update operations.
    Supports partial updates - all fields except ID are optional.
    """
    class Meta:
        model = Person
        fields = [
            'first_name', 'last_name', 'email', 'phone',
            'date_of_birth', 'gender'
        ]
        extra_kwargs = {
            'first_name': {'required': False},
            'last_name': {'required': False},
            'email': {'required': False},
            'phone': {'required': False},
            'date_of_birth': {'required': False},
            'gender': {'required': False},
        }


# ==================== Household Serializers ====================

class HouseholdSerializer(serializers.ModelSerializer):
    """
    Household serializer for read operations.
    """
    primary_contact_user_id = serializers.UUIDField(source='primary_contact_user.id', read_only=True)
    primary_contact_email = serializers.EmailField(source='primary_contact_user.email', read_only=True)
    member_count = serializers.SerializerMethodField()

    class Meta:
        model = Household
        fields = [
            'id', 'name', 'primary_contact_user_id', 'primary_contact_email',
            'member_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_member_count(self, obj):
        return obj.members.count()


class HouseholdCreateSerializer(serializers.ModelSerializer):
    """
    Household serializer for create operations.
    """
    primary_contact_user_id = serializers.UUIDField(write_only=True)

    class Meta:
        model = Household
        fields = ['name', 'primary_contact_user_id']

    def validate_primary_contact_user_id(self, value):
        if not User.active.filter(id=value).exists():
            raise serializers.ValidationError("User with this ID does not exist.")
        return value

    def create(self, validated_data):
        primary_contact_user_id = validated_data.pop('primary_contact_user_id')
        user = User.active.get(id=primary_contact_user_id)
        validated_data['primary_contact_user'] = user
        return super().create(validated_data)


class HouseholdUpdateSerializer(serializers.ModelSerializer):
    """
    Household serializer for update operations.
    Supports partial updates - all fields are optional.
    """
    primary_contact_user_id = serializers.UUIDField(write_only=True, required=False)

    class Meta:
        model = Household
        fields = ['name', 'primary_contact_user_id']
        extra_kwargs = {
            'name': {'required': False},
        }

    def validate_primary_contact_user_id(self, value):
        if not User.active.filter(id=value).exists():
            raise serializers.ValidationError("User with this ID does not exist.")
        return value

    def update(self, instance, validated_data):
        if 'primary_contact_user_id' in validated_data:
            primary_contact_user_id = validated_data.pop('primary_contact_user_id')
            instance.primary_contact_user = User.active.get(id=primary_contact_user_id)
        return super().update(instance, validated_data)


# ==================== Household Member Serializers ====================

class HouseholdMemberSerializer(serializers.ModelSerializer):
    """
    Household member serializer for read operations.
    """
    user_id = serializers.UUIDField(source='user.id', read_only=True)
    user_email = serializers.EmailField(source='user.email', read_only=True)
    person_id = serializers.UUIDField(source='person.id', read_only=True)
    person_name = serializers.CharField(source='person.full_name', read_only=True)
    household_id = serializers.UUIDField(source='household.id', read_only=True)
    household_name = serializers.CharField(source='household.name', read_only=True)

    class Meta:
        model = HouseholdMember
        fields = [
            'id', 'user_id', 'user_email', 'person_id', 'person_name',
            'household_id', 'household_name', 'relationship', 'is_minor',
            'waiver_completed', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class HouseholdMemberCreateSerializer(serializers.ModelSerializer):
    """
    Household member serializer for create operations.
    """
    user_id = serializers.UUIDField(write_only=True)
    person_id = serializers.UUIDField(write_only=True)
    household_id = serializers.UUIDField(write_only=True)

    class Meta:
        model = HouseholdMember
        fields = [
            'user_id', 'person_id', 'household_id', 'relationship',
            'is_minor', 'waiver_completed'
        ]

    def validate_user_id(self, value):
        if not User.active.filter(id=value).exists():
            raise serializers.ValidationError("User with this ID does not exist.")
        return value

    def validate_person_id(self, value):
        if not Person.objects.filter(id=value).exists():
            raise serializers.ValidationError("Person with this ID does not exist.")
        return value

    def validate_household_id(self, value):
        if not Household.objects.filter(id=value).exists():
            raise serializers.ValidationError("Household with this ID does not exist.")
        return value

    def create(self, validated_data):
        user_id = validated_data.pop('user_id')
        person_id = validated_data.pop('person_id')
        household_id = validated_data.pop('household_id')

        validated_data['user'] = User.active.get(id=user_id)
        validated_data['person'] = Person.objects.get(id=person_id)
        validated_data['household'] = Household.objects.get(id=household_id)

        return super().create(validated_data)


class HouseholdMemberUpdateSerializer(serializers.ModelSerializer):
    """
    Household member serializer for update operations.
    Supports partial updates - all fields are optional.
    """
    user_id = serializers.UUIDField(write_only=True, required=False)
    person_id = serializers.UUIDField(write_only=True, required=False)
    household_id = serializers.UUIDField(write_only=True, required=False)

    class Meta:
        model = HouseholdMember
        fields = [
            'user_id', 'person_id', 'household_id', 'relationship',
            'is_minor', 'waiver_completed'
        ]
        extra_kwargs = {
            'relationship': {'required': False},
            'is_minor': {'required': False},
            'waiver_completed': {'required': False},
        }

    def validate_user_id(self, value):
        if not User.active.filter(id=value).exists():
            raise serializers.ValidationError("User with this ID does not exist.")
        return value

    def validate_person_id(self, value):
        if not Person.objects.filter(id=value).exists():
            raise serializers.ValidationError("Person with this ID does not exist.")
        return value

    def validate_household_id(self, value):
        if not Household.objects.filter(id=value).exists():
            raise serializers.ValidationError("Household with this ID does not exist.")
        return value

    def update(self, instance, validated_data):
        if 'user_id' in validated_data:
            instance.user = User.active.get(id=validated_data.pop('user_id'))
        if 'person_id' in validated_data:
            instance.person = Person.objects.get(id=validated_data.pop('person_id'))
        if 'household_id' in validated_data:
            instance.household = Household.objects.get(id=validated_data.pop('household_id'))

        return super().update(instance, validated_data)


# ==================== Emergency Contact Serializers ====================

class EmergencyContactSerializer(serializers.ModelSerializer):
    """
    Emergency contact serializer for read operations.
    """
    person_id = serializers.UUIDField(source='person.id', read_only=True)
    person_name = serializers.CharField(source='person.full_name', read_only=True)
    person_email = serializers.EmailField(source='person.email', read_only=True)
    person_phone = serializers.CharField(source='person.phone', read_only=True)

    class Meta:
        model = EmergencyContact
        fields = [
            'id', 'person_id', 'person_name', 'person_email', 'person_phone',
            'relationship', 'other_relationship_description',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class EmergencyContactCreateSerializer(serializers.ModelSerializer):
    """
    Emergency contact serializer for create operations.
    """
    person_id = serializers.UUIDField(write_only=True)

    class Meta:
        model = EmergencyContact
        fields = ['person_id', 'relationship', 'other_relationship_description']

    def validate_person_id(self, value):
        if not Person.objects.filter(id=value).exists():
            raise serializers.ValidationError("Person with this ID does not exist.")
        return value

    def create(self, validated_data):
        person_id = validated_data.pop('person_id')
        validated_data['person'] = Person.objects.get(id=person_id)
        return super().create(validated_data)


class EmergencyContactUpdateSerializer(serializers.ModelSerializer):
    """
    Emergency contact serializer for update operations.
    Supports partial updates - all fields are optional.
    """
    person_id = serializers.UUIDField(write_only=True, required=False)

    class Meta:
        model = EmergencyContact
        fields = ['person_id', 'relationship', 'other_relationship_description']
        extra_kwargs = {
            'relationship': {'required': False},
            'other_relationship_description': {'required': False},
        }

    def validate_person_id(self, value):
        if not Person.objects.filter(id=value).exists():
            raise serializers.ValidationError("Person with this ID does not exist.")
        return value

    def update(self, instance, validated_data):
        if 'person_id' in validated_data:
            instance.person = Person.objects.get(id=validated_data.pop('person_id'))
        return super().update(instance, validated_data)


# ==================== User Emergency Contact Serializers ====================

class UserEmergencyContactSerializer(serializers.ModelSerializer):
    """
    User emergency contact serializer for read operations.
    """
    user_id = serializers.UUIDField(source='user.id', read_only=True)
    user_email = serializers.EmailField(source='user.email', read_only=True)
    emergency_contact_id = serializers.UUIDField(source='emergency_contact.id', read_only=True)
    contact_person_name = serializers.CharField(source='emergency_contact.person.full_name', read_only=True)
    contact_person_phone = serializers.CharField(source='emergency_contact.person.phone', read_only=True)
    contact_relationship = serializers.CharField(source='emergency_contact.relationship', read_only=True)

    class Meta:
        model = UserEmergencyContact
        fields = [
            'id', 'user_id', 'user_email', 'emergency_contact_id',
            'contact_person_name', 'contact_person_phone', 'contact_relationship',
            'priority', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class UserEmergencyContactCreateSerializer(serializers.ModelSerializer):
    """
    User emergency contact serializer for create operations.
    """
    user_id = serializers.UUIDField(write_only=True)
    emergency_contact_id = serializers.UUIDField(write_only=True)

    class Meta:
        model = UserEmergencyContact
        fields = ['user_id', 'emergency_contact_id', 'priority']

    def validate_user_id(self, value):
        if not User.active.filter(id=value).exists():
            raise serializers.ValidationError("User with this ID does not exist.")
        return value

    def validate_emergency_contact_id(self, value):
        if not EmergencyContact.objects.filter(id=value).exists():
            raise serializers.ValidationError("Emergency contact with this ID does not exist.")
        return value

    def validate(self, data):
        # Check for duplicate user-contact pairing
        if UserEmergencyContact.objects.filter(
            user_id=data['user_id'],
            emergency_contact_id=data['emergency_contact_id']
        ).exists():
            raise serializers.ValidationError("This user-emergency contact pairing already exists.")
        return data

    def create(self, validated_data):
        user_id = validated_data.pop('user_id')
        emergency_contact_id = validated_data.pop('emergency_contact_id')

        validated_data['user'] = User.active.get(id=user_id)
        validated_data['emergency_contact'] = EmergencyContact.objects.get(id=emergency_contact_id)

        return super().create(validated_data)


class UserEmergencyContactUpdateSerializer(serializers.ModelSerializer):
    """
    User emergency contact serializer for update operations.
    Supports partial updates - all fields are optional.
    """
    user_id = serializers.UUIDField(write_only=True, required=False)
    emergency_contact_id = serializers.UUIDField(write_only=True, required=False)

    class Meta:
        model = UserEmergencyContact
        fields = ['user_id', 'emergency_contact_id', 'priority']
        extra_kwargs = {
            'priority': {'required': False},
        }

    def validate_user_id(self, value):
        if not User.active.filter(id=value).exists():
            raise serializers.ValidationError("User with this ID does not exist.")
        return value

    def validate_emergency_contact_id(self, value):
        if not EmergencyContact.objects.filter(id=value).exists():
            raise serializers.ValidationError("Emergency contact with this ID does not exist.")
        return value

    def update(self, instance, validated_data):
        if 'user_id' in validated_data:
            instance.user = User.active.get(id=validated_data.pop('user_id'))
        if 'emergency_contact_id' in validated_data:
            instance.emergency_contact = EmergencyContact.objects.get(id=validated_data.pop('emergency_contact_id'))

        return super().update(instance, validated_data)
