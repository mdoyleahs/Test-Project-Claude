from rest_framework import serializers
from .models import Location, Address


class AddressSerializer(serializers.ModelSerializer):
    """Serializer for Address model"""

    addressType = serializers.CharField(source='address_type', allow_null=True, required=False)

    class Meta:
        model = Address
        fields = ['id', 'addressType', 'street', 'line_2', 'city', 'state', 'zip', 'country']


class LocationSerializer(serializers.ModelSerializer):
    """Serializer for Location model with nested address"""

    # Flatten address fields for frontend compatibility
    title = serializers.CharField(source='name')
    address_type = serializers.CharField(source='address.address_type', allow_null=True, required=False)
    street_address = serializers.CharField(source='address.street', allow_null=True, required=False)
    address_line_2 = serializers.CharField(source='address.line_2', allow_null=True, required=False, allow_blank=True)
    city = serializers.CharField(source='address.city', allow_null=True, required=False)
    state = serializers.CharField(source='address.state', allow_null=True, required=False)
    postal_code = serializers.CharField(source='address.zip', allow_null=True, required=False)
    country = serializers.CharField(source='address.country', allow_null=True, required=False)
    created_at = serializers.DateTimeField(read_only=True)

    class Meta:
        model = Location
        fields = [
            'id', 'title', 'address_type', 'street_address', 'address_line_2',
            'city', 'state', 'postal_code', 'country', 'created_at'
        ]

    def create(self, validated_data):
        """Create location with nested address"""
        # Extract address data
        address_data = validated_data.pop('address', {})

        # Create address if data provided
        if address_data and any(address_data.values()):
            address = Address.objects.create(
                address_type=address_data.get('address_type', 'ministry_location'),
                street=address_data.get('street', ''),
                line_2=address_data.get('line_2', ''),
                city=address_data.get('city', ''),
                state=address_data.get('state', ''),
                zip=address_data.get('zip', ''),
                country=address_data.get('country', 'USA')
            )
        else:
            address = None

        # Create location
        location = Location.objects.create(
            name=validated_data.get('name'),
            address=address
        )

        return location

    def update(self, instance, validated_data):
        """Update location with nested address"""
        # Extract address data
        address_data = validated_data.pop('address', {})

        # Update location name
        instance.name = validated_data.get('name', instance.name)

        # Update or create address
        if address_data:
            if instance.address:
                # Update existing address
                for field, value in address_data.items():
                    setattr(instance.address, field, value)
                instance.address.save()
            else:
                # Create new address
                address = Address.objects.create(
                    address_type=address_data.get('address_type', 'ministry_location'),
                    street=address_data.get('street', ''),
                    line_2=address_data.get('line_2', ''),
                    city=address_data.get('city', ''),
                    state=address_data.get('state', ''),
                    zip=address_data.get('zip', ''),
                    country=address_data.get('country', 'USA')
                )
                instance.address = address

        instance.save()
        return instance