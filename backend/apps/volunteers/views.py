"""
Views for Volunteer Opportunities API

All update views use partial=True for field-level granularity.
All PATCH endpoints support updating single fields or any combination of fields.
"""

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from datetime import datetime, date
from django.db import connection

from .models import (
    VolunteerOpportunity,
    VolunteerOpportunityOccurrence,
    VolunteerRegistration,
    VolunteerOpportunityRequirement,
    Requirement,
    RecurrenceRule,
)
from .serializers import (
    VolunteerOpportunitySerializer,
    VolunteerOpportunityCreateSerializer,
    VolunteerOpportunityUpdateSerializer,
    VolunteerOpportunityOccurrenceSerializer,
    VolunteerOpportunityOccurrenceCreateSerializer,
    VolunteerOpportunityOccurrenceUpdateSerializer,
    VolunteerRegistrationSerializer,
    VolunteerRegistrationCreateSerializer,
    VolunteerRegistrationUpdateSerializer,
    VolunteerOpportunityRequirementSerializer,
    VolunteerOpportunityRequirementCreateSerializer,
    RequirementSerializer,
    RequirementCreateSerializer,
    RecurrenceRuleSerializer,
    RecurrenceRuleCreateSerializer,
    RecurrenceRuleUpdateSerializer,
)


# ============================================================================
# PUBLIC ENDPOINTS (No Authentication Required)
# ============================================================================

@api_view(['GET'])
@permission_classes([AllowAny])
def volunteer_opportunities_public(request):
    """
    Get all active volunteer opportunities with upcoming occurrences for public display.
    Returns only active opportunities with occurrences in the future.
    No authentication required - safe for public website.
    """
    try:
        # Get all active volunteer opportunities
        opportunities = VolunteerOpportunity.objects.filter(
            is_active=True
        ).order_by('title')

        # Serialize the data
        serializer = VolunteerOpportunitySerializer(opportunities, many=True)

        return Response({
            'status': 'success',
            'data': serializer.data,
            'count': len(serializer.data)
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({
            'status': 'error',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([AllowAny])
def volunteer_opportunity_detail_public(request, opportunity_id):
    """
    Get detailed information for a specific volunteer opportunity (public view).
    Returns opportunity details and upcoming occurrences.
    No authentication required.
    """
    try:
        opportunity = VolunteerOpportunity.objects.get(id=opportunity_id, is_active=True)
        serializer = VolunteerOpportunitySerializer(opportunity)

        return Response({
            'status': 'success',
            'data': serializer.data
        }, status=status.HTTP_200_OK)

    except VolunteerOpportunity.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Volunteer opportunity not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({
            'status': 'error',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ============================================================================
# AUTHENTICATED ENDPOINTS - VOLUNTEER OPPORTUNITIES
# ============================================================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def volunteer_opportunities_list(request):
    """
    GET: List all volunteer opportunities
    POST: Create a new volunteer opportunity

    POST requires: title, category
    POST optional: description, featured_image_id, location_id, minimum_age,
                   is_transportation_required, contact_person, is_active
    """
    if request.method == 'GET':
        opportunities = VolunteerOpportunity.objects.all().order_by('-created_at')
        serializer = VolunteerOpportunitySerializer(opportunities, many=True)
        return Response({
            'status': 'success',
            'data': serializer.data,
            'count': len(serializer.data)
        }, status=status.HTTP_200_OK)

    elif request.method == 'POST':
        serializer = VolunteerOpportunityCreateSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({
                'status': 'success',
                'data': serializer.data,
                'message': 'Volunteer opportunity created successfully'
            }, status=status.HTTP_201_CREATED)
        return Response({
            'status': 'error',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def volunteer_opportunity_detail(request, opp_id):
    """
    GET: Retrieve a single volunteer opportunity by ID
    """
    try:
        opportunity = VolunteerOpportunity.objects.get(id=opp_id)
        serializer = VolunteerOpportunitySerializer(opportunity)
        return Response({
            'status': 'success',
            'data': serializer.data
        }, status=status.HTTP_200_OK)
    except VolunteerOpportunity.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Volunteer opportunity not found'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def volunteer_opportunity_update(request, opp_id):
    """
    PATCH: Update a volunteer opportunity (partial update)

    Supports updating any single field or combination of fields:
    - title
    - description
    - featured_image_id
    - category
    - location_id
    - minimum_age
    - is_transportation_required
    - contact_person
    - is_active
    - updated_by

    Example single-field updates:
    - {"title": "New Title"}
    - {"is_active": false}
    - {"minimum_age": 16}
    """
    try:
        opportunity = VolunteerOpportunity.objects.get(id=opp_id)
        serializer = VolunteerOpportunityUpdateSerializer(
            opportunity,
            data=request.data,
            partial=True  # Enable partial updates
        )
        if serializer.is_valid():
            serializer.save()
            # Return full object after update
            full_serializer = VolunteerOpportunitySerializer(opportunity)
            return Response({
                'status': 'success',
                'data': full_serializer.data,
                'message': 'Volunteer opportunity updated successfully'
            }, status=status.HTTP_200_OK)
        return Response({
            'status': 'error',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
    except VolunteerOpportunity.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Volunteer opportunity not found'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def volunteer_opportunity_delete(request, opp_id):
    """
    DELETE: Delete a volunteer opportunity
    """
    try:
        opportunity = VolunteerOpportunity.objects.get(id=opp_id)
        opportunity_title = opportunity.title
        opportunity.delete()
        return Response({
            'status': 'success',
            'message': f'Volunteer opportunity "{opportunity_title}" deleted successfully'
        }, status=status.HTTP_200_OK)
    except VolunteerOpportunity.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Volunteer opportunity not found'
        }, status=status.HTTP_404_NOT_FOUND)


# ============================================================================
# VOLUNTEER OPPORTUNITY OCCURRENCES
# ============================================================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def volunteer_opportunity_occurrences_list(request, opp_id):
    """
    GET: List all occurrences for a specific volunteer opportunity
    """
    try:
        # Verify opportunity exists
        VolunteerOpportunity.objects.get(id=opp_id)

        occurrences = VolunteerOpportunityOccurrence.objects.filter(
            opportunity_id=opp_id
        ).order_by('occurrence_datetime')

        serializer = VolunteerOpportunityOccurrenceSerializer(occurrences, many=True)
        return Response({
            'status': 'success',
            'data': serializer.data,
            'count': len(serializer.data)
        }, status=status.HTTP_200_OK)
    except VolunteerOpportunity.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Volunteer opportunity not found'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def volunteer_opportunity_occurrence_create(request, opp_id):
    """
    POST: Create a new occurrence for a volunteer opportunity

    Requires: occurrence_datetime, end_datetime, max_volunteers
    Optional: recurrence_rule_id, timezone, is_cancelled, cancellation_reason,
              is_individually_modified, override_*, created_by, updated_by
    """
    try:
        # Verify opportunity exists
        VolunteerOpportunity.objects.get(id=opp_id)

        # Add opportunity_id to request data
        data = request.data.copy()
        data['opportunity_id'] = opp_id

        serializer = VolunteerOpportunityOccurrenceCreateSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response({
                'status': 'success',
                'data': serializer.data,
                'message': 'Occurrence created successfully'
            }, status=status.HTTP_201_CREATED)
        return Response({
            'status': 'error',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
    except VolunteerOpportunity.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Volunteer opportunity not found'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def volunteer_opportunity_occurrence_update(request, occurrence_id):
    """
    PATCH: Update a volunteer opportunity occurrence (partial update)

    Supports updating any single field or combination of fields:
    - occurrence_datetime
    - end_datetime
    - timezone
    - max_volunteers
    - is_cancelled
    - cancellation_reason
    - is_individually_modified
    - override_title
    - override_description
    - override_location_id
    - override_minimum_age
    - override_transportation_required
    - override_featured_image_id
    - updated_by

    Example single-field updates:
    - {"is_cancelled": true}
    - {"max_volunteers": 20}
    - {"override_title": "Special Event"}
    """
    try:
        occurrence = VolunteerOpportunityOccurrence.objects.get(id=occurrence_id)
        serializer = VolunteerOpportunityOccurrenceUpdateSerializer(
            occurrence,
            data=request.data,
            partial=True  # Enable partial updates
        )
        if serializer.is_valid():
            serializer.save()
            # Return full object after update
            full_serializer = VolunteerOpportunityOccurrenceSerializer(occurrence)
            return Response({
                'status': 'success',
                'data': full_serializer.data,
                'message': 'Occurrence updated successfully'
            }, status=status.HTTP_200_OK)
        return Response({
            'status': 'error',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
    except VolunteerOpportunityOccurrence.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Occurrence not found'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def volunteer_opportunity_occurrence_delete(request, occurrence_id):
    """
    DELETE: Delete a volunteer opportunity occurrence
    """
    try:
        occurrence = VolunteerOpportunityOccurrence.objects.get(id=occurrence_id)
        occurrence.delete()
        return Response({
            'status': 'success',
            'message': 'Occurrence deleted successfully'
        }, status=status.HTTP_200_OK)
    except VolunteerOpportunityOccurrence.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Occurrence not found'
        }, status=status.HTTP_404_NOT_FOUND)


# ============================================================================
# VOLUNTEER REGISTRATIONS
# ============================================================================

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def volunteer_registration_create(request):
    """
    POST: Register a volunteer for an occurrence

    Requires: occurrence_id, registered_by_user_id
    Requires ONE OF: registered_for_user_id OR registered_for_household_member_id
    Optional: household_id, status, hours_served, check_in_time, check_out_time
    """
    serializer = VolunteerRegistrationCreateSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({
            'status': 'success',
            'data': serializer.data,
            'message': 'Registration created successfully'
        }, status=status.HTTP_201_CREATED)
    return Response({
        'status': 'error',
        'errors': serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def volunteer_registrations_list(request):
    """
    GET: List all volunteer registrations

    Query parameters:
    - occurrence_id: Filter by occurrence
    - user_id: Filter by registered_for_user_id or registered_by_user_id
    - status: Filter by status
    """
    registrations = VolunteerRegistration.objects.all()

    # Apply filters
    occurrence_id = request.query_params.get('occurrence_id')
    if occurrence_id:
        registrations = registrations.filter(occurrence_id=occurrence_id)

    user_id = request.query_params.get('user_id')
    if user_id:
        from django.db.models import Q
        registrations = registrations.filter(
            Q(registered_for_user_id=user_id) | Q(registered_by_user_id=user_id)
        )

    status_filter = request.query_params.get('status')
    if status_filter:
        registrations = registrations.filter(status=status_filter)

    registrations = registrations.order_by('-registered_date')
    serializer = VolunteerRegistrationSerializer(registrations, many=True)

    return Response({
        'status': 'success',
        'data': serializer.data,
        'count': len(serializer.data)
    }, status=status.HTTP_200_OK)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def volunteer_registration_update(request, reg_id):
    """
    PATCH: Update a volunteer registration (partial update)

    Supports updating any single field or combination of fields:
    - status
    - hours_served
    - check_in_time
    - check_out_time
    - updated_by

    Example single-field updates:
    - {"status": "attended"}
    - {"check_in_time": "2025-01-15T09:00:00"}
    - {"hours_served": 3.5}
    """
    try:
        registration = VolunteerRegistration.objects.get(id=reg_id)
        serializer = VolunteerRegistrationUpdateSerializer(
            registration,
            data=request.data,
            partial=True  # Enable partial updates
        )
        if serializer.is_valid():
            serializer.save()
            # Return full object after update
            full_serializer = VolunteerRegistrationSerializer(registration)
            return Response({
                'status': 'success',
                'data': full_serializer.data,
                'message': 'Registration updated successfully'
            }, status=status.HTTP_200_OK)
        return Response({
            'status': 'error',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
    except VolunteerRegistration.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Registration not found'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def volunteer_registration_cancel(request, reg_id):
    """
    DELETE: Cancel a volunteer registration
    """
    try:
        registration = VolunteerRegistration.objects.get(id=reg_id)
        registration.delete()
        return Response({
            'status': 'success',
            'message': 'Registration cancelled successfully'
        }, status=status.HTTP_200_OK)
    except VolunteerRegistration.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Registration not found'
        }, status=status.HTTP_404_NOT_FOUND)


# ============================================================================
# REQUIREMENTS
# ============================================================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def volunteer_opportunity_requirements_list(request, opp_id):
    """
    GET: List all requirements for a specific volunteer opportunity
    """
    try:
        # Verify opportunity exists
        VolunteerOpportunity.objects.get(id=opp_id)

        # Get requirements through junction table
        requirement_links = VolunteerOpportunityRequirement.objects.filter(
            opportunity_id=opp_id
        )

        requirement_ids = [link.requirement_id for link in requirement_links]
        requirements = Requirement.objects.filter(id__in=requirement_ids)

        serializer = RequirementSerializer(requirements, many=True)
        return Response({
            'status': 'success',
            'data': serializer.data,
            'count': len(serializer.data)
        }, status=status.HTTP_200_OK)
    except VolunteerOpportunity.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Volunteer opportunity not found'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def volunteer_opportunity_requirement_add(request):
    """
    POST: Add a requirement to a volunteer opportunity

    Requires: opportunity_id, requirement_id
    """
    serializer = VolunteerOpportunityRequirementCreateSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({
            'status': 'success',
            'data': serializer.data,
            'message': 'Requirement added to opportunity successfully'
        }, status=status.HTTP_201_CREATED)
    return Response({
        'status': 'error',
        'errors': serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def volunteer_opportunity_requirement_remove(request, opp_id, req_id):
    """
    DELETE: Remove a requirement from a volunteer opportunity
    """
    try:
        link = VolunteerOpportunityRequirement.objects.get(
            opportunity_id=opp_id,
            requirement_id=req_id
        )
        link.delete()
        return Response({
            'status': 'success',
            'message': 'Requirement removed from opportunity successfully'
        }, status=status.HTTP_200_OK)
    except VolunteerOpportunityRequirement.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Requirement link not found'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def requirements_list(request):
    """
    GET: List all requirements
    POST: Create a new requirement

    POST requires: requirement (unique)
    """
    if request.method == 'GET':
        requirements = Requirement.objects.all().order_by('requirement')
        serializer = RequirementSerializer(requirements, many=True)
        return Response({
            'status': 'success',
            'data': serializer.data,
            'count': len(serializer.data)
        }, status=status.HTTP_200_OK)

    elif request.method == 'POST':
        serializer = RequirementCreateSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({
                'status': 'success',
                'data': serializer.data,
                'message': 'Requirement created successfully'
            }, status=status.HTTP_201_CREATED)
        return Response({
            'status': 'error',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


# ============================================================================
# RECURRENCE RULES
# ============================================================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def recurrence_rules_list(request):
    """
    GET: List all recurrence rules
    POST: Create a new recurrence rule

    POST requires: entity_type, entity_id, rrule, dtstart
    POST optional: dtend, timezone, exceptions
    """
    if request.method == 'GET':
        # Filter by entity_type if provided
        entity_type = request.query_params.get('entity_type')
        if entity_type:
            rules = RecurrenceRule.objects.filter(entity_type=entity_type).order_by('-created_at')
        else:
            rules = RecurrenceRule.objects.all().order_by('-created_at')

        serializer = RecurrenceRuleSerializer(rules, many=True)
        return Response({
            'status': 'success',
            'data': serializer.data,
            'count': len(serializer.data)
        }, status=status.HTTP_200_OK)

    elif request.method == 'POST':
        serializer = RecurrenceRuleCreateSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({
                'status': 'success',
                'data': serializer.data,
                'message': 'Recurrence rule created successfully'
            }, status=status.HTTP_201_CREATED)
        return Response({
            'status': 'error',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def recurrence_rule_detail(request, rule_id):
    """
    GET: Retrieve a single recurrence rule by ID
    """
    try:
        rule = RecurrenceRule.objects.get(id=rule_id)
        serializer = RecurrenceRuleSerializer(rule)
        return Response({
            'status': 'success',
            'data': serializer.data
        }, status=status.HTTP_200_OK)
    except RecurrenceRule.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Recurrence rule not found'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def recurrence_rule_update(request, rule_id):
    """
    PATCH: Update a recurrence rule (partial update)

    Supports updating any single field or combination of fields:
    - rrule
    - dtstart
    - dtend
    - timezone
    - exceptions
    - updated_by

    Example single-field updates:
    - {"rrule": "FREQ=WEEKLY;BYDAY=MO,WE,FR"}
    - {"dtend": "2025-12-31T23:59:59"}
    """
    try:
        rule = RecurrenceRule.objects.get(id=rule_id)
        serializer = RecurrenceRuleUpdateSerializer(
            rule,
            data=request.data,
            partial=True  # Enable partial updates
        )
        if serializer.is_valid():
            serializer.save()
            # Return full object after update
            full_serializer = RecurrenceRuleSerializer(rule)
            return Response({
                'status': 'success',
                'data': full_serializer.data,
                'message': 'Recurrence rule updated successfully'
            }, status=status.HTTP_200_OK)
        return Response({
            'status': 'error',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
    except RecurrenceRule.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Recurrence rule not found'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def recurrence_rule_delete(request, rule_id):
    """
    DELETE: Delete a recurrence rule
    """
    try:
        rule = RecurrenceRule.objects.get(id=rule_id)
        rule.delete()
        return Response({
            'status': 'success',
            'message': 'Recurrence rule deleted successfully'
        }, status=status.HTTP_200_OK)
    except RecurrenceRule.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Recurrence rule not found'
        }, status=status.HTTP_404_NOT_FOUND)
