"""
System Administration API Views
Superadmin-only endpoints with full field-level granularity
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny
from rest_framework.response import Response
from django.db import connection
from .serializers import (
    OrganizationSettingsSerializer,
    OrganizationSettingsUpdateSerializer,
    IntegrationListSerializer,
    IntegrationDetailSerializer,
    IntegrationUpdateSerializer,
    CommunicationSettingsSerializer,
    CommunicationSettingsUpdateSerializer,
    AuditLogSerializer,
)


# Organization Settings Endpoints
@api_view(['GET'])
@permission_classes([AllowAny])
def organization_settings_public(request):
    """Get public organization settings (unauthenticated) - safe fields only"""
    query = """
        SELECT
            os.name,
            os.phone,
            os.email,
            os.website,
            os.facebook_url,
            os.twitter_url,
            os.instagram_url,
            os.youtube_url,
            os.linkedin_url,
            a.street as address_street,
            a.line_2 as address_line_2,
            a.city as address_city,
            a.state as address_state,
            a.zip as address_zip,
            a.country as address_country
        FROM organization_settings os
        LEFT JOIN addresses a ON os.address_id = a.id
        LIMIT 1
    """

    with connection.cursor() as cursor:
        cursor.execute(query)
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Organization settings not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    return Response(result, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def organization_settings(request):
    """Get organization settings (single record) with address and logo details"""
    query = """
        SELECT
            os.*,
            a.street as address_street,
            a.line_2 as address_line_2,
            a.city as address_city,
            a.state as address_state,
            a.zip as address_zip,
            a.country as address_country,
            img.title as logo_title,
            img.blob_url as logo_blob_url,
            img.alt_text as logo_alt_text
        FROM organization_settings os
        LEFT JOIN addresses a ON os.address_id = a.id
        LEFT JOIN image_library img ON os.logo_id = img.id
        LIMIT 1
    """

    with connection.cursor() as cursor:
        cursor.execute(query)
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Organization settings not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    # Construct full logo URL if exists
    if result.get('logo_blob_url'):
        from core.azure_storage import AzureStorage
        result['logo_url'] = AzureStorage.get_blob_url(result['logo_blob_url'], is_public=True)
    else:
        result['logo_url'] = None

    serializer = OrganizationSettingsSerializer(result)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated, IsAdminUser])
def organization_settings_update(request):
    """Update organization settings with full field-level granularity"""
    import uuid

    # Get current settings
    check_query = "SELECT id, address_id FROM organization_settings LIMIT 1"
    with connection.cursor() as cursor:
        cursor.execute(check_query)
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Organization settings not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        row = cursor.fetchone()
        settings_id = row[0]
        current_address_id = row[1]

    # Handle address fields separately
    address_fields = {
        'address_street': request.data.get('address_street'),
        'address_line_2': request.data.get('address_line_2'),
        'address_city': request.data.get('address_city'),
        'address_state': request.data.get('address_state'),
        'address_zip': request.data.get('address_zip'),
        'address_country': request.data.get('address_country'),
    }

    # Remove None values and check if any address fields are being updated
    address_updates = {k: v for k, v in address_fields.items() if v is not None}

    if address_updates:
        # Remove address_ prefix for database columns
        db_address_fields = {k.replace('address_', ''): v for k, v in address_updates.items()}

        if current_address_id:
            # Update existing address
            addr_update_fields = []
            addr_params = []
            for field, value in db_address_fields.items():
                addr_update_fields.append(f"{field} = %s")
                addr_params.append(value)

            addr_update_fields.append("updated_at = NOW()")
            addr_params.append(current_address_id)

            addr_query = f"""
                UPDATE addresses
                SET {', '.join(addr_update_fields)}
                WHERE id = %s
            """
            with connection.cursor() as cursor:
                cursor.execute(addr_query, addr_params)
        else:
            # Create new address
            new_address_id = uuid.uuid4()
            addr_query = """
                INSERT INTO addresses (id, address_type, street, line_2, city, state, zip, country, created_at, updated_at)
                VALUES (%s, 'ministry_location', %s, %s, %s, %s, %s, %s, NOW(), NOW())
            """
            addr_params = [
                new_address_id,
                db_address_fields.get('street', ''),
                db_address_fields.get('line_2'),
                db_address_fields.get('city', ''),
                db_address_fields.get('state', ''),
                db_address_fields.get('zip', ''),
                db_address_fields.get('country', 'USA'),
            ]
            with connection.cursor() as cursor:
                cursor.execute(addr_query, addr_params)

            # Update organization_settings with new address_id
            request.data['address_id'] = str(new_address_id)

    # Create a copy of request data for validation (without address fields)
    validation_data = {k: v for k, v in request.data.items() if k not in address_fields.keys()}

    # Validate remaining organization settings data
    serializer = OrganizationSettingsUpdateSerializer(data=validation_data, partial=True)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    # Build dynamic UPDATE query for organization_settings
    update_fields = []
    params = []

    for field, value in serializer.validated_data.items():
        update_fields.append(f"{field} = %s")
        params.append(value)

    if update_fields:
        update_fields.append("updated_at = NOW()")
        params.append(settings_id)

        query = f"""
            UPDATE organization_settings
            SET {', '.join(update_fields)}
            WHERE id = %s
        """

        with connection.cursor() as cursor:
            cursor.execute(query, params)

    # Return updated settings with address details
    result_query = """
        SELECT
            os.*,
            a.street as address_street,
            a.line_2 as address_line_2,
            a.city as address_city,
            a.state as address_state,
            a.zip as address_zip,
            a.country as address_country
        FROM organization_settings os
        LEFT JOIN addresses a ON os.address_id = a.id
        WHERE os.id = %s
    """

    with connection.cursor() as cursor:
        cursor.execute(result_query, [settings_id])
        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    response_serializer = OrganizationSettingsSerializer(result)
    return Response(response_serializer.data, status=status.HTTP_200_OK)


# Integration Endpoints
@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def integration_list(request):
    """List all integrations"""
    integration_type = request.GET.get('type')
    enabled = request.GET.get('enabled')

    query = "SELECT * FROM integrations WHERE 1=1"
    params = []

    if integration_type:
        query += " AND type = %s"
        params.append(integration_type)

    if enabled is not None:
        query += " AND enabled = %s"
        params.append(enabled.lower() == 'true')

    query += " ORDER BY name"

    with connection.cursor() as cursor:
        cursor.execute(query, params)
        columns = [col[0] for col in cursor.description]
        results = [dict(zip(columns, row)) for row in cursor.fetchall()]

    serializer = IntegrationListSerializer(results, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsAdminUser])
def integration_create(request):
    """Create a new integration"""
    import uuid
    import json

    # Validate required fields
    required_fields = ['type', 'name']
    for field in required_fields:
        if field not in request.data:
            return Response(
                {'error': f'Missing required field: {field}'},
                status=status.HTTP_400_BAD_REQUEST
            )

    integration_id = uuid.uuid4()
    query = """
        INSERT INTO integrations (
            id, type, name, enabled, status, config, sync_frequency,
            created_at, updated_at
        )
        VALUES (%s, %s, %s, %s, %s, %s, %s, NOW(), NOW())
        RETURNING *
    """

    config = request.data.get('config', {})
    if isinstance(config, dict):
        config = json.dumps(config)

    params = [
        integration_id,
        request.data['type'],
        request.data['name'],
        request.data.get('enabled', False),
        request.data.get('status', 'disconnected'),
        config,
        request.data.get('sync_frequency')
    ]

    with connection.cursor() as cursor:
        cursor.execute(query, params)
        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    serializer = IntegrationDetailSerializer(result)
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def integration_detail(request, integration_id):
    """Get integration details"""
    query = "SELECT * FROM integrations WHERE id = %s"

    with connection.cursor() as cursor:
        cursor.execute(query, [integration_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Integration not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    serializer = IntegrationDetailSerializer(result)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated, IsAdminUser])
def integration_update(request, integration_id):
    """Update integration with full field-level granularity"""
    # Check if integration exists
    check_query = "SELECT id FROM integrations WHERE id = %s"
    with connection.cursor() as cursor:
        cursor.execute(check_query, [integration_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Integration not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    # Validate data
    serializer = IntegrationUpdateSerializer(data=request.data, partial=True)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    # Build dynamic UPDATE query
    update_fields = []
    params = []

    for field, value in serializer.validated_data.items():
        update_fields.append(f"{field} = %s")
        params.append(value)

    if not update_fields:
        return Response(
            {'error': 'No valid fields to update'},
            status=status.HTTP_400_BAD_REQUEST
        )

    update_fields.append("updated_at = NOW()")
    params.append(integration_id)

    query = f"""
        UPDATE integrations
        SET {', '.join(update_fields)}
        WHERE id = %s
        RETURNING *
    """

    with connection.cursor() as cursor:
        cursor.execute(query, params)
        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    response_serializer = IntegrationDetailSerializer(result)
    return Response(response_serializer.data, status=status.HTTP_200_OK)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated, IsAdminUser])
def integration_delete(request, integration_id):
    """Delete an integration"""
    query = "DELETE FROM integrations WHERE id = %s RETURNING id"

    with connection.cursor() as cursor:
        cursor.execute(query, [integration_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Integration not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    return Response({'message': 'Integration deleted successfully'}, status=status.HTTP_200_OK)


# Audit Log Endpoints (Read-Only)
@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def audit_log_list(request):
    """List audit logs with filtering"""
    table_name = request.GET.get('table')
    action = request.GET.get('action')
    user_id = request.GET.get('user_id')
    limit = int(request.GET.get('limit', 100))

    query = "SELECT * FROM audit_logs WHERE 1=1"
    params = []

    if table_name:
        query += " AND table_name = %s"
        params.append(table_name)

    if action:
        query += " AND action = %s"
        params.append(action)

    if user_id:
        query += " AND user_id = %s"
        params.append(user_id)

    query += " ORDER BY created_at DESC LIMIT %s"
    params.append(limit)

    with connection.cursor() as cursor:
        cursor.execute(query, params)
        columns = [col[0] for col in cursor.description]
        results = [dict(zip(columns, row)) for row in cursor.fetchall()]

    serializer = AuditLogSerializer(results, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def audit_log_by_user(request, user_id):
    """Get audit logs for a specific user"""
    limit = int(request.GET.get('limit', 100))

    query = """
        SELECT * FROM audit_logs
        WHERE user_id = %s
        ORDER BY created_at DESC
        LIMIT %s
    """

    with connection.cursor() as cursor:
        cursor.execute(query, [user_id, limit])
        columns = [col[0] for col in cursor.description]
        results = [dict(zip(columns, row)) for row in cursor.fetchall()]

    serializer = AuditLogSerializer(results, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def audit_log_by_resource(request, resource_table, resource_id):
    """Get audit logs for a specific resource"""
    limit = int(request.GET.get('limit', 100))

    query = """
        SELECT * FROM audit_logs
        WHERE table_name = %s AND record_id = %s
        ORDER BY created_at DESC
        LIMIT %s
    """

    with connection.cursor() as cursor:
        cursor.execute(query, [resource_table, resource_id, limit])
        columns = [col[0] for col in cursor.description]
        results = [dict(zip(columns, row)) for row in cursor.fetchall()]

    serializer = AuditLogSerializer(results, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


# Communication Settings Endpoints
@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def communication_settings(request):
    """Get communication settings (single record)"""
    query = "SELECT * FROM communication_settings LIMIT 1"

    with connection.cursor() as cursor:
        cursor.execute(query)
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Communication settings not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    serializer = CommunicationSettingsSerializer(result)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsAdminUser])
def communication_settings_create(request):
    """Create initial communication settings (only if none exist)"""
    import uuid

    # Check if settings already exist
    check_query = "SELECT id FROM communication_settings LIMIT 1"
    with connection.cursor() as cursor:
        cursor.execute(check_query)
        if cursor.rowcount > 0:
            return Response(
                {'error': 'Communication settings already exist. Use PATCH to update.'},
                status=status.HTTP_400_BAD_REQUEST
            )

    # Create with default values
    settings_id = uuid.uuid4()
    query = """
        INSERT INTO communication_settings (
            id, push_notifications_enabled, email_notifications_enabled, sms_notifications_enabled,
            created_at, updated_at
        )
        VALUES (%s, %s, %s, %s, NOW(), NOW())
        RETURNING *
    """

    with connection.cursor() as cursor:
        cursor.execute(query, [settings_id, False, True, False])
        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    serializer = CommunicationSettingsSerializer(result)
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated, IsAdminUser])
def communication_settings_update(request):
    """Update communication settings with full field-level granularity"""
    # Get current settings ID
    check_query = "SELECT id FROM communication_settings LIMIT 1"
    with connection.cursor() as cursor:
        cursor.execute(check_query)
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Communication settings not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        settings_id = cursor.fetchone()[0]

    # Validate data
    serializer = CommunicationSettingsUpdateSerializer(data=request.data, partial=True)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    # Build dynamic UPDATE query
    update_fields = []
    params = []

    for field, value in serializer.validated_data.items():
        update_fields.append(f"{field} = %s")
        params.append(value)

    if not update_fields:
        return Response(
            {'error': 'No valid fields to update'},
            status=status.HTTP_400_BAD_REQUEST
        )

    update_fields.append("updated_at = NOW()")
    params.append(settings_id)

    query = f"""
        UPDATE communication_settings
        SET {', '.join(update_fields)}
        WHERE id = %s
        RETURNING *
    """

    with connection.cursor() as cursor:
        cursor.execute(query, params)
        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    response_serializer = CommunicationSettingsSerializer(result)
    return Response(response_serializer.data, status=status.HTTP_200_OK)


# System Stats Endpoint
@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def system_stats(request):
    """Get system statistics"""
    stats = {}

    with connection.cursor() as cursor:
        # Count various entities
        cursor.execute("SELECT COUNT(*) FROM users")
        stats['total_users'] = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM events")
        stats['total_events'] = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM donations")
        stats['total_donations'] = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM partners WHERE is_active = true")
        stats['active_partners'] = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM pantry_appointments WHERE status = 'scheduled'")
        stats['scheduled_appointments'] = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM audit_logs WHERE created_at >= NOW() - INTERVAL '24 hours'")
        stats['audit_logs_24h'] = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM integrations WHERE enabled = true")
        stats['active_integrations'] = cursor.fetchone()[0]

    return Response(stats, status=status.HTTP_200_OK)
