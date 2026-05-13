"""
Pantry API Views
Implements full field-level granularity for all update operations.
All update views use PATCH method with partial=True in serializers.
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db import connection
from django.shortcuts import get_object_or_404
from datetime import datetime, timedelta, time
from collections import defaultdict

from .models import (
    PantryServices,
    PantrySchedules,
    PantryAppointments,
    PantryServiceRequirements
)
from common.models import Requirement
from .serializers import (
    PantryServiceListSerializer,
    PantryServiceDetailSerializer,
    PantryServiceCreateSerializer,
    PantryServiceUpdateSerializer,
    PantryScheduleListSerializer,
    PantryScheduleDetailSerializer,
    PantryScheduleCreateSerializer,
    PantryScheduleUpdateSerializer,
    PantryAppointmentListSerializer,
    PantryAppointmentDetailSerializer,
    PantryAppointmentCreateSerializer,
    PantryAppointmentUpdateSerializer,
    RequirementSerializer,
    PantryServiceRequirementSerializer,
    AvailableSlotSerializer,
)


# ==========================================
# PANTRY SERVICE ENDPOINTS
# ==========================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def pantry_service_list(request):
    """
    GET: List all pantry services
    POST: Create a new pantry service
    """
    if request.method == 'GET':
        # Get query parameters for filtering
        service_type = request.GET.get('type')
        location_id = request.GET.get('location_id')
        is_active = request.GET.get('is_active')

        # Build query
        query = "SELECT * FROM pantry_services WHERE 1=1"
        params = []

        if service_type:
            query += " AND type = %s"
            params.append(service_type)

        if location_id:
            query += " AND location_id = %s"
            params.append(location_id)

        if is_active is not None:
            query += " AND is_active = %s"
            params.append(is_active.lower() == 'true')

        query += " ORDER BY created_at DESC"

        with connection.cursor() as cursor:
            cursor.execute(query, params)
            columns = [col[0] for col in cursor.description]
            results = [dict(zip(columns, row)) for row in cursor.fetchall()]

        serializer = PantryServiceListSerializer(results, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    elif request.method == 'POST':
        serializer = PantryServiceCreateSerializer(data=request.data)
        if serializer.is_valid():
            # Insert into database
            query = """
                INSERT INTO pantry_services (
                    id, type, location_id, max_appointments_per_slot,
                    visit_limit_days, appointment_duration_minutes,
                    is_active, contact_person
                )
                VALUES (
                    uuid_generate_v4(), %s, %s, %s, %s, %s, %s, %s
                )
                RETURNING *
            """
            params = [
                serializer.validated_data.get('type'),
                serializer.validated_data.get('location_id'),
                serializer.validated_data.get('max_appointments_per_slot'),
                serializer.validated_data.get('visit_limit_days'),
                serializer.validated_data.get('appointment_duration_minutes'),
                serializer.validated_data.get('is_active', True),
                serializer.validated_data.get('contact_person'),
            ]

            with connection.cursor() as cursor:
                cursor.execute(query, params)
                columns = [col[0] for col in cursor.description]
                result = dict(zip(columns, cursor.fetchone()))

            response_serializer = PantryServiceDetailSerializer(result)
            return Response(response_serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def pantry_service_detail(request, service_id):
    """Get pantry service details"""
    query = "SELECT * FROM pantry_services WHERE id = %s"

    with connection.cursor() as cursor:
        cursor.execute(query, [service_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Pantry service not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    serializer = PantryServiceDetailSerializer(result)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def pantry_service_update(request, service_id):
    """
    Update pantry service with full field-level granularity.
    Supports updating any single field or combination of fields.
    Uses PATCH method with partial=True for maximum flexibility.
    """
    # Check if service exists
    check_query = "SELECT id FROM pantry_services WHERE id = %s"
    with connection.cursor() as cursor:
        cursor.execute(check_query, [service_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Pantry service not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    # Validate data using partial serializer
    serializer = PantryServiceUpdateSerializer(data=request.data, partial=True)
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

    # Add updated_at
    update_fields.append("updated_at = NOW()")

    # Add service_id to params
    params.append(service_id)

    query = f"""
        UPDATE pantry_services
        SET {', '.join(update_fields)}
        WHERE id = %s
        RETURNING *
    """

    with connection.cursor() as cursor:
        cursor.execute(query, params)
        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    response_serializer = PantryServiceDetailSerializer(result)
    return Response(response_serializer.data, status=status.HTTP_200_OK)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def pantry_service_delete(request, service_id):
    """Delete pantry service"""
    query = "DELETE FROM pantry_services WHERE id = %s RETURNING id"

    with connection.cursor() as cursor:
        cursor.execute(query, [service_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Pantry service not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    return Response(
        {'message': 'Pantry service deleted successfully'},
        status=status.HTTP_204_NO_CONTENT
    )


# ==========================================
# PANTRY SCHEDULE ENDPOINTS
# ==========================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def pantry_service_schedules(request, service_id):
    """Get all schedules for a pantry service"""
    query = """
        SELECT * FROM pantry_schedules
        WHERE service_id = %s
        ORDER BY
            CASE day_of_week
                WHEN 'monday' THEN 1
                WHEN 'tuesday' THEN 2
                WHEN 'wednesday' THEN 3
                WHEN 'thursday' THEN 4
                WHEN 'friday' THEN 5
                WHEN 'saturday' THEN 6
                WHEN 'sunday' THEN 7
            END,
            start_time
    """

    with connection.cursor() as cursor:
        cursor.execute(query, [service_id])
        columns = [col[0] for col in cursor.description]
        results = [dict(zip(columns, row)) for row in cursor.fetchall()]

    serializer = PantryScheduleListSerializer(results, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def pantry_schedule_create(request):
    """Create a new pantry schedule"""
    serializer = PantryScheduleCreateSerializer(data=request.data)
    if serializer.is_valid():
        # Check for duplicate schedule
        check_query = """
            SELECT id FROM pantry_schedules
            WHERE service_id = %s AND day_of_week = %s
        """
        with connection.cursor() as cursor:
            cursor.execute(check_query, [
                serializer.validated_data.get('service_id'),
                serializer.validated_data.get('day_of_week')
            ])
            if cursor.rowcount > 0:
                return Response(
                    {'error': 'Schedule already exists for this service and day'},
                    status=status.HTTP_400_BAD_REQUEST
                )

        # Insert into database
        query = """
            INSERT INTO pantry_schedules (
                id, service_id, day_of_week, start_time, end_time, is_active
            )
            VALUES (
                uuid_generate_v4(), %s, %s, %s, %s, %s
            )
            RETURNING *
        """
        params = [
            serializer.validated_data.get('service_id'),
            serializer.validated_data.get('day_of_week'),
            serializer.validated_data.get('start_time'),
            serializer.validated_data.get('end_time'),
            serializer.validated_data.get('is_active', True),
        ]

        with connection.cursor() as cursor:
            cursor.execute(query, params)
            columns = [col[0] for col in cursor.description]
            result = dict(zip(columns, cursor.fetchone()))

        response_serializer = PantryScheduleDetailSerializer(result)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def pantry_schedule_update(request, schedule_id):
    """
    Update pantry schedule with full field-level granularity.
    Supports updating any single field or combination of fields.
    Uses PATCH method with partial=True for maximum flexibility.
    """
    # Check if schedule exists
    check_query = "SELECT id FROM pantry_schedules WHERE id = %s"
    with connection.cursor() as cursor:
        cursor.execute(check_query, [schedule_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Pantry schedule not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    # Validate data using partial serializer
    serializer = PantryScheduleUpdateSerializer(data=request.data, partial=True)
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

    # Add updated_at
    update_fields.append("updated_at = NOW()")

    # Add schedule_id to params
    params.append(schedule_id)

    query = f"""
        UPDATE pantry_schedules
        SET {', '.join(update_fields)}
        WHERE id = %s
        RETURNING *
    """

    with connection.cursor() as cursor:
        cursor.execute(query, params)
        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    response_serializer = PantryScheduleDetailSerializer(result)
    return Response(response_serializer.data, status=status.HTTP_200_OK)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def pantry_schedule_delete(request, schedule_id):
    """Delete pantry schedule"""
    query = "DELETE FROM pantry_schedules WHERE id = %s RETURNING id"

    with connection.cursor() as cursor:
        cursor.execute(query, [schedule_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Pantry schedule not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    return Response(
        {'message': 'Pantry schedule deleted successfully'},
        status=status.HTTP_204_NO_CONTENT
    )


# ==========================================
# AVAILABLE SLOTS ENDPOINT
# ==========================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def pantry_available_slots(request):
    """
    Get available appointment slots for a service
    Query params:
    - service_id (required)
    - start_date (optional, defaults to today)
    - end_date (optional, defaults to 30 days from start_date)
    """
    service_id = request.GET.get('service_id')
    if not service_id:
        return Response(
            {'error': 'service_id is required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    start_date = request.GET.get('start_date', datetime.now().date())
    if isinstance(start_date, str):
        start_date = datetime.strptime(start_date, '%Y-%m-%d').date()

    end_date = request.GET.get('end_date', start_date + timedelta(days=30))
    if isinstance(end_date, str):
        end_date = datetime.strptime(end_date, '%Y-%m-%d').date()

    # Get service details
    service_query = "SELECT * FROM pantry_services WHERE id = %s AND is_active = true"
    with connection.cursor() as cursor:
        cursor.execute(service_query, [service_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Active pantry service not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        columns = [col[0] for col in cursor.description]
        service = dict(zip(columns, cursor.fetchone()))

    # Get active schedules for this service
    schedule_query = """
        SELECT * FROM pantry_schedules
        WHERE service_id = %s AND is_active = true
    """
    with connection.cursor() as cursor:
        cursor.execute(schedule_query, [service_id])
        columns = [col[0] for col in cursor.description]
        schedules = [dict(zip(columns, row)) for row in cursor.fetchall()]

    if not schedules:
        return Response(
            {'error': 'No active schedules found for this service'},
            status=status.HTTP_404_NOT_FOUND
        )

    # Get existing appointments
    appointments_query = """
        SELECT appointment_date, appointment_time, COUNT(*) as count
        FROM pantry_appointments
        WHERE service_id = %s
            AND appointment_date BETWEEN %s AND %s
            AND status IN ('scheduled', 'completed')
        GROUP BY appointment_date, appointment_time
    """
    with connection.cursor() as cursor:
        cursor.execute(appointments_query, [service_id, start_date, end_date])
        appointments = {}
        for row in cursor.fetchall():
            key = f"{row[0]}_{row[1]}"
            appointments[key] = row[2]

    # Generate available slots
    available_slots = []
    duration_minutes = service['appointment_duration_minutes']
    max_per_slot = service['max_appointments_per_slot']

    # Map day names to weekday numbers
    day_map = {
        'monday': 0, 'tuesday': 1, 'wednesday': 2, 'thursday': 3,
        'friday': 4, 'saturday': 5, 'sunday': 6
    }

    # Create schedule lookup by weekday
    schedule_by_day = {day_map[s['day_of_week']]: s for s in schedules}

    current_date = start_date
    while current_date <= end_date:
        weekday = current_date.weekday()

        if weekday in schedule_by_day:
            schedule = schedule_by_day[weekday]
            start_time = schedule['start_time']
            end_time = schedule['end_time']

            # Generate time slots
            current_time = datetime.combine(current_date, start_time)
            end_datetime = datetime.combine(current_date, end_time)

            while current_time < end_datetime:
                slot_time = current_time.time()
                key = f"{current_date}_{slot_time}"
                booked_count = appointments.get(key, 0)
                available_capacity = max_per_slot - booked_count

                if available_capacity > 0:
                    available_slots.append({
                        'service_id': service_id,
                        'schedule_id': schedule['id'],
                        'date': current_date,
                        'time': slot_time,
                        'available_capacity': available_capacity,
                        'day_of_week': schedule['day_of_week'],
                    })

                current_time += timedelta(minutes=duration_minutes)

        current_date += timedelta(days=1)

    serializer = AvailableSlotSerializer(available_slots, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


# ==========================================
# PANTRY APPOINTMENT ENDPOINTS
# ==========================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def pantry_appointment_list(request):
    """
    List pantry appointments with optional filtering
    Query params:
    - user_id
    - service_id
    - status
    - start_date
    - end_date
    """
    user_id = request.GET.get('user_id')
    service_id = request.GET.get('service_id')
    appointment_status = request.GET.get('status')
    start_date = request.GET.get('start_date')
    end_date = request.GET.get('end_date')

    # Build query
    query = "SELECT * FROM pantry_appointments WHERE 1=1"
    params = []

    if user_id:
        query += " AND user_id = %s"
        params.append(user_id)

    if service_id:
        query += " AND service_id = %s"
        params.append(service_id)

    if appointment_status:
        query += " AND status = %s"
        params.append(appointment_status)

    if start_date:
        query += " AND appointment_date >= %s"
        params.append(start_date)

    if end_date:
        query += " AND appointment_date <= %s"
        params.append(end_date)

    query += " ORDER BY appointment_date DESC, appointment_time DESC"

    with connection.cursor() as cursor:
        cursor.execute(query, params)
        columns = [col[0] for col in cursor.description]
        results = [dict(zip(columns, row)) for row in cursor.fetchall()]

    serializer = PantryAppointmentListSerializer(results, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def pantry_appointment_book(request):
    """Book a new pantry appointment"""
    serializer = PantryAppointmentCreateSerializer(data=request.data)
    if serializer.is_valid():
        # Check if slot is available
        service_id = serializer.validated_data.get('service_id')
        appointment_date = serializer.validated_data.get('appointment_date')
        appointment_time = serializer.validated_data.get('appointment_time')
        user_id = serializer.validated_data.get('user_id')

        # Get service details
        service_query = "SELECT * FROM pantry_services WHERE id = %s AND is_active = true"
        with connection.cursor() as cursor:
            cursor.execute(service_query, [service_id])
            if cursor.rowcount == 0:
                return Response(
                    {'error': 'Active pantry service not found'},
                    status=status.HTTP_404_NOT_FOUND
                )
            columns = [col[0] for col in cursor.description]
            service = dict(zip(columns, cursor.fetchone()))

        # Check visit limit
        visit_limit_query = """
            SELECT COUNT(*) as count
            FROM pantry_appointments
            WHERE user_id = %s
                AND service_id = %s
                AND appointment_date >= %s
                AND status IN ('scheduled', 'completed')
        """
        limit_date = appointment_date - timedelta(days=service['visit_limit_days'])
        with connection.cursor() as cursor:
            cursor.execute(visit_limit_query, [user_id, service_id, limit_date])
            recent_visits = cursor.fetchone()[0]

        if recent_visits >= 1:
            return Response(
                {'error': f'Visit limit exceeded. Must wait {service["visit_limit_days"]} days between appointments'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check slot capacity
        capacity_query = """
            SELECT COUNT(*) as count
            FROM pantry_appointments
            WHERE service_id = %s
                AND appointment_date = %s
                AND appointment_time = %s
                AND status IN ('scheduled', 'completed')
        """
        with connection.cursor() as cursor:
            cursor.execute(capacity_query, [service_id, appointment_date, appointment_time])
            booked_count = cursor.fetchone()[0]

        if booked_count >= service['max_appointments_per_slot']:
            return Response(
                {'error': 'This time slot is fully booked'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check for duplicate appointment
        duplicate_query = """
            SELECT id FROM pantry_appointments
            WHERE service_id = %s
                AND appointment_date = %s
                AND appointment_time = %s
                AND user_id = %s
        """
        with connection.cursor() as cursor:
            cursor.execute(duplicate_query, [
                service_id,
                appointment_date,
                appointment_time,
                user_id
            ])
            if cursor.rowcount > 0:
                return Response(
                    {'error': 'Appointment already exists for this user at this time'},
                    status=status.HTTP_400_BAD_REQUEST
                )

        # Create appointment
        query = """
            INSERT INTO pantry_appointments (
                id, service_id, schedule_id, user_id,
                appointment_date, appointment_time, household_size, status
            )
            VALUES (
                uuid_generate_v4(), %s, %s, %s, %s, %s, %s, 'scheduled'
            )
            RETURNING *
        """
        params = [
            service_id,
            serializer.validated_data.get('schedule_id'),
            user_id,
            appointment_date,
            appointment_time,
            serializer.validated_data.get('household_size'),
        ]

        with connection.cursor() as cursor:
            cursor.execute(query, params)
            columns = [col[0] for col in cursor.description]
            result = dict(zip(columns, cursor.fetchone()))

        response_serializer = PantryAppointmentDetailSerializer(result)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def pantry_appointment_detail(request, appointment_id):
    """Get pantry appointment details"""
    query = "SELECT * FROM pantry_appointments WHERE id = %s"

    with connection.cursor() as cursor:
        cursor.execute(query, [appointment_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Pantry appointment not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    serializer = PantryAppointmentDetailSerializer(result)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def pantry_appointment_update(request, appointment_id):
    """
    Update pantry appointment with full field-level granularity.
    Supports updating any single field or combination of fields.
    Uses PATCH method with partial=True for maximum flexibility.
    Common use cases:
    - Update status: {"status": "completed"}
    - Check in: {"check_in_time": "2025-10-13T10:00:00Z"}
    - Check out: {"check_out_time": "2025-10-13T10:30:00Z"}
    - Update household size: {"household_size": 4}
    """
    # Check if appointment exists
    check_query = "SELECT id FROM pantry_appointments WHERE id = %s"
    with connection.cursor() as cursor:
        cursor.execute(check_query, [appointment_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Pantry appointment not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    # Validate data using partial serializer
    serializer = PantryAppointmentUpdateSerializer(data=request.data, partial=True)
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

    # Add updated_at
    update_fields.append("updated_at = NOW()")

    # Add appointment_id to params
    params.append(appointment_id)

    query = f"""
        UPDATE pantry_appointments
        SET {', '.join(update_fields)}
        WHERE id = %s
        RETURNING *
    """

    with connection.cursor() as cursor:
        cursor.execute(query, params)
        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    response_serializer = PantryAppointmentDetailSerializer(result)
    return Response(response_serializer.data, status=status.HTTP_200_OK)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def pantry_appointment_cancel(request, appointment_id):
    """Cancel pantry appointment (soft delete by setting status to 'cancelled')"""
    query = """
        UPDATE pantry_appointments
        SET status = 'cancelled', updated_at = NOW()
        WHERE id = %s
        RETURNING *
    """

    with connection.cursor() as cursor:
        cursor.execute(query, [appointment_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Pantry appointment not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    serializer = PantryAppointmentDetailSerializer(result)
    return Response(serializer.data, status=status.HTTP_200_OK)


# ==========================================
# PANTRY SERVICE REQUIREMENTS ENDPOINTS
# ==========================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def pantry_service_requirements(request, service_id):
    """Get all requirements for a pantry service"""
    query = """
        SELECT psr.*, r.requirement
        FROM pantry_service_requirements psr
        JOIN requirements r ON psr.requirement_id = r.id
        WHERE psr.service_id = %s
        ORDER BY r.requirement
    """

    with connection.cursor() as cursor:
        cursor.execute(query, [service_id])
        columns = [col[0] for col in cursor.description]
        results = [dict(zip(columns, row)) for row in cursor.fetchall()]

    serializer = PantryServiceRequirementSerializer(results, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def pantry_service_requirement_add(request, service_id):
    """Add a requirement to a pantry service"""
    requirement_id = request.data.get('requirement_id')
    if not requirement_id:
        return Response(
            {'error': 'requirement_id is required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Check for duplicate
    check_query = """
        SELECT id FROM pantry_service_requirements
        WHERE service_id = %s AND requirement_id = %s
    """
    with connection.cursor() as cursor:
        cursor.execute(check_query, [service_id, requirement_id])
        if cursor.rowcount > 0:
            return Response(
                {'error': 'Requirement already added to this service'},
                status=status.HTTP_400_BAD_REQUEST
            )

    # Insert
    query = """
        INSERT INTO pantry_service_requirements (
            id, service_id, requirement_id, created_by
        )
        VALUES (
            uuid_generate_v4(), %s, %s, %s
        )
        RETURNING *
    """
    params = [service_id, requirement_id, str(request.user.id)]

    with connection.cursor() as cursor:
        cursor.execute(query, params)
        columns = [col[0] for col in cursor.description]
        result = dict(zip(columns, cursor.fetchone()))

    serializer = PantryServiceRequirementSerializer(result)
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def pantry_service_requirement_remove(request, service_id, requirement_id):
    """Remove a requirement from a pantry service"""
    query = """
        DELETE FROM pantry_service_requirements
        WHERE service_id = %s AND requirement_id = %s
        RETURNING id
    """

    with connection.cursor() as cursor:
        cursor.execute(query, [service_id, requirement_id])
        if cursor.rowcount == 0:
            return Response(
                {'error': 'Service requirement not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    return Response(
        {'message': 'Requirement removed from service successfully'},
        status=status.HTTP_204_NO_CONTENT
    )
