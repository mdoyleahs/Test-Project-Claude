from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db import IntegrityError, transaction
from .models import Role, Permission, RolePermission
from .serializers import (
    RoleSerializer,
    RoleUpdateSerializer,
    RoleDetailSerializer,
    PermissionSerializer,
    PermissionUpdateSerializer,
    RolePermissionSerializer,
    AddPermissionToRoleSerializer,
)


# ==================== Role Views ====================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def role_list_create(request):
    """
    GET: List all roles
    POST: Create a new role
    """
    if request.method == 'GET':
        roles = Role.objects.all()
        serializer = RoleSerializer(roles, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        serializer = RoleSerializer(data=request.data)
        if serializer.is_valid():
            try:
                role = serializer.save()
                return Response(
                    RoleSerializer(role).data,
                    status=status.HTTP_201_CREATED
                )
            except IntegrityError as e:
                return Response(
                    {'error': 'Role with this name already exists.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def role_detail(request, role_id):
    """
    GET: Retrieve a specific role by ID
    """
    try:
        role = Role.objects.get(id=role_id)
        serializer = RoleSerializer(role)
        return Response(serializer.data)
    except Role.DoesNotExist:
        return Response(
            {'error': 'Role not found.'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def role_update(request, role_id):
    """
    PATCH: Update a role (partial updates supported)
    Supports updating any single field or combination of fields.
    """
    try:
        role = Role.objects.get(id=role_id)
    except Role.DoesNotExist:
        return Response(
            {'error': 'Role not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = RoleUpdateSerializer(role, data=request.data, partial=True)
    if serializer.is_valid():
        try:
            updated_role = serializer.save()
            return Response(RoleSerializer(updated_role).data)
        except IntegrityError as e:
            return Response(
                {'error': 'Role with this name already exists.'},
                status=status.HTTP_400_BAD_REQUEST
            )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def role_delete(request, role_id):
    """
    DELETE: Delete a role
    """
    try:
        role = Role.objects.get(id=role_id)
        role_name = role.name
        role.delete()
        return Response(
            {'message': f'Role "{role_name}" deleted successfully.'},
            status=status.HTTP_200_OK
        )
    except Role.DoesNotExist:
        return Response(
            {'error': 'Role not found.'},
            status=status.HTTP_404_NOT_FOUND
        )


# ==================== Role Permission Views ====================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def role_permissions(request, role_id):
    """
    GET: List all permissions for a specific role
    """
    try:
        role = Role.objects.get(id=role_id)
        serializer = RoleDetailSerializer(role)
        return Response(serializer.data)
    except Role.DoesNotExist:
        return Response(
            {'error': 'Role not found.'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def role_add_permission(request, role_id):
    """
    POST: Add a permission to a role
    """
    try:
        role = Role.objects.get(id=role_id)
    except Role.DoesNotExist:
        return Response(
            {'error': 'Role not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = AddPermissionToRoleSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    permission_id = serializer.validated_data['permission_id']
    granted_by = serializer.validated_data.get('granted_by')

    try:
        permission = Permission.objects.get(id=permission_id)
    except Permission.DoesNotExist:
        return Response(
            {'error': 'Permission not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    # Check if permission is already assigned to role
    if RolePermission.objects.filter(role=role, permission=permission).exists():
        return Response(
            {'error': 'Permission already assigned to this role.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Create role-permission relationship
    role_permission = RolePermission.objects.create(
        role=role,
        permission=permission,
        granted_by=granted_by
    )

    return Response(
        RolePermissionSerializer(role_permission).data,
        status=status.HTTP_201_CREATED
    )


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def role_remove_permission(request, role_id, permission_id):
    """
    DELETE: Remove a permission from a role
    """
    try:
        role = Role.objects.get(id=role_id)
    except Role.DoesNotExist:
        return Response(
            {'error': 'Role not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    try:
        permission = Permission.objects.get(id=permission_id)
    except Permission.DoesNotExist:
        return Response(
            {'error': 'Permission not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    try:
        role_permission = RolePermission.objects.get(role=role, permission=permission)
        role_permission.delete()
        return Response(
            {'message': f'Permission "{permission.name}" removed from role "{role.name}" successfully.'},
            status=status.HTTP_200_OK
        )
    except RolePermission.DoesNotExist:
        return Response(
            {'error': 'Permission not assigned to this role.'},
            status=status.HTTP_404_NOT_FOUND
        )


# ==================== Permission Views ====================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def permission_list(request):
    """
    GET: List all permissions
    """
    permissions = Permission.objects.all()
    serializer = PermissionSerializer(permissions, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def permission_detail(request, permission_id):
    """
    GET: Retrieve a specific permission by ID
    """
    try:
        permission = Permission.objects.get(id=permission_id)
        serializer = PermissionSerializer(permission)
        return Response(serializer.data)
    except Permission.DoesNotExist:
        return Response(
            {'error': 'Permission not found.'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def permission_update(request, permission_id):
    """
    PATCH: Update a permission (partial updates supported)
    Supports updating any single field or combination of fields.
    """
    try:
        permission = Permission.objects.get(id=permission_id)
    except Permission.DoesNotExist:
        return Response(
            {'error': 'Permission not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = PermissionUpdateSerializer(permission, data=request.data, partial=True)
    if serializer.is_valid():
        try:
            updated_permission = serializer.save()
            return Response(PermissionSerializer(updated_permission).data)
        except IntegrityError as e:
            return Response(
                {'error': 'Permission with this name already exists.'},
                status=status.HTTP_400_BAD_REQUEST
            )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
