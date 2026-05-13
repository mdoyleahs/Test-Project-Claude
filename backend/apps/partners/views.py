"""
Partners API Views
Implements full field-level granularity for all update operations.
All update views use PATCH method with partial=True in serializers.
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db import connection

from .models import Partners
from .serializers import (
    PartnerListSerializer,
    PartnerDetailSerializer,
    PartnerCreateSerializer,
    PartnerUpdateSerializer,
)


# ==========================================
# PARTNER ENDPOINTS
# ==========================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def partner_list(request):
    """
    GET: List all partners
    POST: Create a new partner
    """
    if request.method == 'GET':
        # Get query parameters for filtering
        partner_type = request.GET.get('type')
        is_active = request.GET.get('is_active')
        display_on_website = request.GET.get('display_on_website')

        # Build query
        query = "SELECT * FROM partners WHERE 1=1"
        params = []

        if partner_type:
            query += " AND partner_type = %s"
            params.append(partner_type)

        if is_active is not None:
            query += " AND is_active = %s"
            params.append(is_active.lower() == 'true')

        if display_on_website is not None:
            query += " AND display_on_website = %s"
            params.append(display_on_website.lower() == 'true')

        query += " ORDER BY display_order NULLS LAST, name"

        with connection.cursor() as cursor:
            cursor.execute(query, params)
            columns = [col[0] for col in cursor.description]
            results = [dict(zip(columns, row)) for row in cursor.fetchall()]

        serializer = PartnerListSerializer(results, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    elif request.method == 'POST':
        serializer = PartnerCreateSerializer(data=request.data)
        if serializer.is_valid():
            # Insert into database
            query = """
                INSERT INTO partners (
                    id, name, description, partner_logo_id, website,
                    partner_type, is_active, display_on_website, display_order,
                    contact_name_id, partnership_start_date, partnership_end_date,
                    notes, created_by
                )
                VALUES (
                    uuid_generate_v4(), %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
                )
                RETURNING *
            """
            params = [
                serializer.validated_data.get('name'),
                serializer.validated_data.get('description'),
                serializer.validated_data.get('partner_logo_id'),
                serializer.validated_data.get('website'),
                serializer.validated_data.get('partner_type'),
                serializer.validated_data.get('is_active', True),
                serializer.validated_data.get('display_on_website', False),
                serializer.validated_data.get('display_order'),
                serializer.validated_data.get('contact_name_id'),
                serializer.validated_data.get('partnership_start_date'),
                serializer.validated_data.get('partnership_end_date'),
                serializer.validated_data.get('notes'),
                str(request.user.id),
            ]

            with connection.cursor() as cursor:
                cursor.execute(query, params)
                columns = [col[0] for col in cursor.description]
                result = dict(zip(columns, cursor.fetchone()))

            response_serializer = PartnerDetailSerializer(result)
            return Response(response_serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def partner_detail(request, partner_id):
    """Get partner details"""
    query = "SELECT * FROM partners WHERE id = %s"

    with connection.cursor() as cursor:
        cursor.execute(query, [partner_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Partner not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    serializer = PartnerDetailSerializer(result)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def partner_update(request, partner_id):
    """
    Update partner with full field-level granularity.
    Supports updating any single field or combination of fields.
    Uses PATCH method with partial=True for maximum flexibility.
    """
    # Check if partner exists
    check_query = "SELECT id FROM partners WHERE id = %s"
    with connection.cursor() as cursor:
        cursor.execute(check_query, [partner_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Partner not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    # Validate data using partial serializer
    serializer = PartnerUpdateSerializer(data=request.data, partial=True)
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

    # Add updated_by and updated_at
    update_fields.append("updated_by = %s")
    params.append(str(request.user.id))
    update_fields.append("updated_at = NOW()")

    # Add partner_id to params
    params.append(partner_id)

    query = f"""
        UPDATE partners
        SET {', '.join(update_fields)}
        WHERE id = %s
        RETURNING *
    """

    with connection.cursor() as cursor:
        cursor.execute(query, params)
        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    response_serializer = PartnerDetailSerializer(result)
    return Response(response_serializer.data, status=status.HTTP_200_OK)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def partner_delete(request, partner_id):
    """Delete partner (soft delete by setting is_active to False)"""
    query = """
        UPDATE partners
        SET is_active = false, updated_by = %s, updated_at = NOW()
        WHERE id = %s
        RETURNING *
    """

    with connection.cursor() as cursor:
        cursor.execute(query, [str(request.user.id), partner_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Partner not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    serializer = PartnerDetailSerializer(result)
    return Response(serializer.data, status=status.HTTP_200_OK)


# ==========================================
# PARTNER RELATIONSHIP ENDPOINTS
# ==========================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def partner_donations(request, partner_id):
    """
    Get all donations from a partner
    Note: This requires a partner_id field in the donations table
    """
    # Check if partner exists
    check_query = "SELECT id FROM partners WHERE id = %s"
    with connection.cursor() as cursor:
        cursor.execute(check_query, [partner_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Partner not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    # Check if donations table has partner_id column
    check_column_query = """
        SELECT column_name
        FROM information_schema.columns
        WHERE table_name = 'donations'
        AND column_name = 'partner_id'
    """

    with connection.cursor() as cursor:
        cursor.execute(check_column_query)
        if cursor.rowcount == 0:
            return Response(
                {
                    'message': 'Partner donations feature not yet implemented',
                    'note': 'The donations table does not have a partner_id column'
                },
                status=status.HTTP_501_NOT_IMPLEMENTED
            )

        # If column exists, get donations
        query = """
            SELECT * FROM donations
            WHERE partner_id = %s
            ORDER BY donation_date DESC
        """
        cursor.execute(query, [partner_id])
        columns = [col[0] for col in cursor.description]
        results = [dict(zip(columns, row)) for row in cursor.fetchall()]

    return Response(results, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def partner_events(request, partner_id):
    """
    Get all events associated with a partner
    Note: This requires a partner_id field in the events table or a junction table
    """
    # Check if partner exists
    check_query = "SELECT id FROM partners WHERE id = %s"
    with connection.cursor() as cursor:
        cursor.execute(check_query, [partner_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Partner not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    # Check if events table has partner_id column
    check_column_query = """
        SELECT column_name
        FROM information_schema.columns
        WHERE table_name = 'events'
        AND column_name = 'partner_id'
    """

    with connection.cursor() as cursor:
        cursor.execute(check_column_query)
        if cursor.rowcount == 0:
            return Response(
                {
                    'message': 'Partner events feature not yet implemented',
                    'note': 'The events table does not have a partner_id column'
                },
                status=status.HTTP_501_NOT_IMPLEMENTED
            )

        # If column exists, get events
        query = """
            SELECT * FROM events
            WHERE partner_id = %s
            ORDER BY event_date DESC
        """
        cursor.execute(query, [partner_id])
        columns = [col[0] for col in cursor.description]
        results = [dict(zip(columns, row)) for row in cursor.fetchall()]

    return Response(results, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def partner_volunteers(request, partner_id):
    """
    Get all volunteers from a partner organization
    Note: This requires a partner_id field in the volunteer_signups table or profiles table
    """
    # Check if partner exists
    check_query = "SELECT id FROM partners WHERE id = %s"
    with connection.cursor() as cursor:
        cursor.execute(check_query, [partner_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Partner not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    # Check if volunteer_signups table has partner_id column
    check_column_query = """
        SELECT column_name
        FROM information_schema.columns
        WHERE table_name = 'volunteer_signups'
        AND column_name = 'partner_id'
    """

    with connection.cursor() as cursor:
        cursor.execute(check_column_query)
        if cursor.rowcount == 0:
            return Response(
                {
                    'message': 'Partner volunteers feature not yet implemented',
                    'note': 'The volunteer_signups table does not have a partner_id column'
                },
                status=status.HTTP_501_NOT_IMPLEMENTED
            )

        # If column exists, get volunteers
        query = """
            SELECT vs.*, u.email, u.first_name, u.last_name
            FROM volunteer_signups vs
            JOIN users u ON vs.user_id = u.id
            WHERE vs.partner_id = %s
            ORDER BY vs.created_at DESC
        """
        cursor.execute(query, [partner_id])
        columns = [col[0] for col in cursor.description]
        results = [dict(zip(columns, row)) for row in cursor.fetchall()]

    return Response(results, status=status.HTTP_200_OK)
