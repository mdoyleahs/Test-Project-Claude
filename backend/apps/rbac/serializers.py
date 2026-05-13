from rest_framework import serializers
from .models import Role, Permission, RolePermission


class PermissionSerializer(serializers.ModelSerializer):
    """
    Serializer for Permission model.
    """
    class Meta:
        model = Permission
        fields = [
            'id',
            'name',
            'description',
            'resource',
            'action',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class PermissionUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for partial Permission updates (PATCH).
    All fields are optional except ID.
    """
    class Meta:
        model = Permission
        fields = [
            'name',
            'description',
            'resource',
            'action',
            'is_active',
        ]
        extra_kwargs = {
            'name': {'required': False},
            'description': {'required': False},
            'resource': {'required': False},
            'action': {'required': False},
            'is_active': {'required': False},
        }


class RoleSerializer(serializers.ModelSerializer):
    """
    Serializer for Role model.
    """
    class Meta:
        model = Role
        fields = [
            'id',
            'name',
            'description',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class RoleUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for partial Role updates (PATCH).
    All fields are optional except ID.
    """
    class Meta:
        model = Role
        fields = [
            'name',
            'description',
            'is_active',
        ]
        extra_kwargs = {
            'name': {'required': False},
            'description': {'required': False},
            'is_active': {'required': False},
        }


class RoleDetailSerializer(serializers.ModelSerializer):
    """
    Detailed Role serializer with permission information.
    """
    permissions = serializers.SerializerMethodField()

    class Meta:
        model = Role
        fields = [
            'id',
            'name',
            'description',
            'is_active',
            'created_at',
            'updated_at',
            'permissions',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_permissions(self, obj):
        """Get all permissions associated with this role."""
        role_permissions = RolePermission.objects.filter(role=obj).select_related('permission')
        permissions = [rp.permission for rp in role_permissions]
        return PermissionSerializer(permissions, many=True).data


class RolePermissionSerializer(serializers.ModelSerializer):
    """
    Serializer for RolePermission model.
    """
    permission_details = PermissionSerializer(source='permission', read_only=True)
    role_details = RoleSerializer(source='role', read_only=True)

    class Meta:
        model = RolePermission
        fields = [
            'id',
            'role',
            'permission',
            'granted_by',
            'granted_at',
            'created_at',
            'role_details',
            'permission_details',
        ]
        read_only_fields = ['id', 'granted_at', 'created_at']


class AddPermissionToRoleSerializer(serializers.Serializer):
    """
    Serializer for adding a permission to a role.
    """
    permission_id = serializers.UUIDField(required=True)
    granted_by = serializers.UUIDField(required=False, allow_null=True)

    def validate_permission_id(self, value):
        """Validate that the permission exists."""
        if not Permission.objects.filter(id=value).exists():
            raise serializers.ValidationError("Permission does not exist.")
        return value
