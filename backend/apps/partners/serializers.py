"""
Partners API Serializers
Follows field-level granularity patterns:
- All update serializers use partial=True
- System fields (id, created_at, created_by, updated_at, updated_by) are read-only
- All other fields are independently modifiable
"""
from rest_framework import serializers
from .models import Partners


# ==========================================
# PARTNER SERIALIZERS
# ==========================================

class PartnerListSerializer(serializers.ModelSerializer):
    """Serializer for listing partners"""

    class Meta:
        model = Partners
        fields = [
            'id',
            'name',
            'description',
            'partner_logo_id',
            'website',
            'partner_type',
            'is_active',
            'display_on_website',
            'display_order',
            'contact_name_id',
            'partnership_start_date',
            'partnership_end_date',
            'notes',
            'created_by',
            'updated_by',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_by', 'updated_by', 'created_at', 'updated_at']


class PartnerDetailSerializer(serializers.ModelSerializer):
    """Serializer for partner details"""

    class Meta:
        model = Partners
        fields = [
            'id',
            'name',
            'description',
            'partner_logo_id',
            'website',
            'partner_type',
            'is_active',
            'display_on_website',
            'display_order',
            'contact_name_id',
            'partnership_start_date',
            'partnership_end_date',
            'notes',
            'created_by',
            'updated_by',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_by', 'updated_by', 'created_at', 'updated_at']


class PartnerCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating partners"""

    class Meta:
        model = Partners
        fields = [
            'name',
            'description',
            'partner_logo_id',
            'website',
            'partner_type',
            'is_active',
            'display_on_website',
            'display_order',
            'contact_name_id',
            'partnership_start_date',
            'partnership_end_date',
            'notes',
        ]


class PartnerUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating partners with full field-level granularity.
    Supports updating any single field or combination of fields.
    All fields are optional except id (provided in URL).
    """

    class Meta:
        model = Partners
        fields = [
            'name',
            'description',
            'partner_logo_id',
            'website',
            'partner_type',
            'is_active',
            'display_on_website',
            'display_order',
            'contact_name_id',
            'partnership_start_date',
            'partnership_end_date',
            'notes',
        ]
        # All fields optional for partial updates
        extra_kwargs = {
            'name': {'required': False},
            'description': {'required': False},
            'partner_logo_id': {'required': False},
            'website': {'required': False},
            'partner_type': {'required': False},
            'is_active': {'required': False},
            'display_on_website': {'required': False},
            'display_order': {'required': False},
            'contact_name_id': {'required': False},
            'partnership_start_date': {'required': False},
            'partnership_end_date': {'required': False},
            'notes': {'required': False},
        }
