from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from datetime import datetime, date
from .models import Event, EventRegistration, Requirement, EventRequirement
from .serializers import (
    EventSerializer, EventDetailSerializer, EventRegistrationSerializer,
    RequirementSerializer, EventRequirementSerializer
)


# ============================================================================
# PUBLIC ENDPOINTS (No Authentication Required)
# ============================================================================

@api_view(['GET'])
@permission_classes([AllowAny])
def get_upcoming_events_public(request):
    """
    Get all upcoming events for public display.
    Returns events with event_date >= today, ordered by date and time.
    No authentication required - safe for public website.
    """
    try:
        # Get all future events that are active
        upcoming_events = Event.objects.filter(
            event_date__gte=date.today(),
            is_active=True
        ).order_by('event_date', 'start_time')

        # Serialize the data
        serializer = EventSerializer(upcoming_events, many=True)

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
def get_event_detail_public(request, event_id):
    """
    Get detailed information for a specific event (public view).
    Does not include registration list - only public event information.
    No authentication required.
    """
    try:
        event = Event.objects.get(id=event_id, is_active=True)
        serializer = EventSerializer(event)

        return Response({
            'status': 'success',
            'data': serializer.data
        }, status=status.HTTP_200_OK)

    except Event.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Event not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({
            'status': 'error',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ============================================================================
# AUTHENTICATED ENDPOINTS (Require Login)
# ============================================================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_upcoming_events(request):
    """
    Get all upcoming events.
    Returns events with event_date >= today, ordered by date and time.
    """
    try:
        # Get all future events that are active
        upcoming_events = Event.objects.filter(
            event_date__gte=date.today(),
            is_active=True
        ).order_by('event_date', 'start_time')

        # Serialize the data
        serializer = EventSerializer(upcoming_events, many=True)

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
@permission_classes([IsAuthenticated])
def get_past_events(request):
    """
    Get all past events.
    Returns events with event_date < today, ordered by date descending.
    """
    try:
        # Get all past events
        past_events = Event.objects.filter(
            event_date__lt=date.today()
        ).order_by('-event_date', '-start_time')[:50]  # Limit to 50 most recent

        # Serialize the data
        serializer = EventSerializer(past_events, many=True)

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
@permission_classes([IsAuthenticated])
def get_event_detail(request, event_id):
    """
    Get detailed information for a specific event including registrations.
    """
    try:
        event = Event.objects.get(id=event_id)
        serializer = EventDetailSerializer(event)

        return Response({
            'status': 'success',
            'data': serializer.data
        }, status=status.HTTP_200_OK)

    except Event.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Event not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({
            'status': 'error',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_event(request):
    """
    Create a new event.
    """
    try:
        # Add created_by from authenticated user
        data = request.data.copy()
        data['created_by'] = str(request.user.id)

        serializer = EventSerializer(data=data)
        if serializer.is_valid():
            event = Event.objects.create(**serializer.validated_data)
            return Response({
                'status': 'success',
                'data': EventSerializer(event).data,
                'message': 'Event created successfully'
            }, status=status.HTTP_201_CREATED)

        return Response({
            'status': 'error',
            'message': 'Invalid data',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    except Exception as e:
        return Response({
            'status': 'error',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_event(request, event_id):
    """
    Update an existing event.
    """
    try:
        event = Event.objects.get(id=event_id)
        serializer = EventSerializer(event, data=request.data, partial=True)

        if serializer.is_valid():
            for key, value in serializer.validated_data.items():
                setattr(event, key, value)
            event.save()

            return Response({
                'status': 'success',
                'data': EventSerializer(event).data,
                'message': 'Event updated successfully'
            }, status=status.HTTP_200_OK)

        return Response({
            'status': 'error',
            'message': 'Invalid data',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    except Event.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Event not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({
            'status': 'error',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_event(request, event_id):
    """
    Delete an event (soft delete by setting is_active to False).
    """
    try:
        event = Event.objects.get(id=event_id)
        event.is_active = False
        event.save()

        return Response({
            'status': 'success',
            'message': 'Event deleted successfully'
        }, status=status.HTTP_200_OK)

    except Event.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Event not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({
            'status': 'error',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def register_for_event(request):
    """
    Register for an event. Supports registering:
    - Current user (no registeredForUserId or registeredForHouseholdMemberId)
    - Another user (provide registeredForUserId)
    - A household member (provide registeredForHouseholdMemberId)

    Request body:
    - eventId (required): UUID of the event
    - householdId (optional): UUID of the household
    - registeredForUserId (optional): UUID of user being registered
    - registeredForHouseholdMemberId (optional): UUID of household member being registered
    - numberOfAttendees (optional): Number of attendees (default: 1)
    """
    try:
        data = request.data.copy()

        # Set who is creating the registration
        data['registeredByUserId'] = str(request.user.id)

        # If no registeredForUserId or registeredForHouseholdMemberId, register current user
        if not data.get('registeredForUserId') and not data.get('registeredForHouseholdMemberId'):
            data['registeredForUserId'] = str(request.user.id)

        # Check if event exists and is not full
        event = Event.objects.get(id=data['eventId'])
        current_count = event.current_attendees
        if current_count >= event.max_attendees:
            return Response({
                'status': 'error',
                'message': 'Event is full'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Check for existing registration
        event_id = data['eventId']
        registered_for_user = data.get('registeredForUserId')
        registered_for_member = data.get('registeredForHouseholdMemberId')

        # Check for existing registration (any status)
        existing_registration = None
        if registered_for_user:
            existing_registration = EventRegistration.objects.filter(
                event_id=event_id,
                registered_for_user_id=registered_for_user
            ).first()
        elif registered_for_member:
            existing_registration = EventRegistration.objects.filter(
                event_id=event_id,
                registered_for_household_member_id=registered_for_member
            ).first()

        # If already actively registered, return error
        if existing_registration and existing_registration.status == 'registered':
            return Response({
                'status': 'error',
                'message': 'Already registered for this event'
            }, status=status.HTTP_400_BAD_REQUEST)

        # If previously cancelled, reactivate the registration
        if existing_registration and existing_registration.status == 'cancelled':
            from django.utils import timezone

            # Use serializer to validate and convert the data
            serializer = EventRegistrationSerializer(data=data, partial=True)
            if serializer.is_valid():
                existing_registration.status = 'registered'
                existing_registration.number_of_attendees = serializer.validated_data.get('number_of_attendees', 1)
                existing_registration.registered_date = timezone.now()
                existing_registration.save()

                # Attach event object for serialization
                existing_registration.event = event

                return Response({
                    'status': 'success',
                    'data': EventRegistrationSerializer(existing_registration).data,
                    'message': 'Registration reactivated successfully'
                }, status=status.HTTP_200_OK)

        serializer = EventRegistrationSerializer(data=data)
        if serializer.is_valid():
            registration = EventRegistration.objects.create(**serializer.validated_data)

            # Attach event object for serialization
            registration.event = event

            return Response({
                'status': 'success',
                'data': EventRegistrationSerializer(registration).data,
                'message': 'Registration successful'
            }, status=status.HTTP_201_CREATED)

        return Response({
            'status': 'error',
            'message': 'Invalid data',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    except Event.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Event not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({
            'status': 'error',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_event_registrations(request, event_id):
    """
    Get all registrations for a specific event.
    """
    try:
        registrations = EventRegistration.objects.filter(event_id=event_id)
        serializer = EventRegistrationSerializer(registrations, many=True)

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
@permission_classes([IsAuthenticated])
def get_my_event_registrations(request):
    """
    Get all event registrations for the authenticated user.
    Returns registrations where the user is the registrant (registered_for_user_id).
    Includes the event details with each registration.
    """
    try:
        user_id = request.user.id

        # Get registrations where user is registered
        registrations = EventRegistration.objects.filter(
            registered_for_user_id=user_id
        ).order_by('-registered_date')

        # Manually attach event objects to each registration
        # Since event_id is a UUIDField (not ForeignKey), we need to fetch events separately
        event_ids = [reg.event_id for reg in registrations]
        events = {str(event.id): event for event in Event.objects.filter(id__in=event_ids)}

        # Attach event objects to registrations for serializer
        for registration in registrations:
            registration.event = events.get(str(registration.event_id))

        serializer = EventRegistrationSerializer(registrations, many=True)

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


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_registration(request, registration_id):
    """
    Update an event registration (e.g., cancel it, update attendee count).
    Only the user who registered can modify their registration.
    """
    try:
        registration = EventRegistration.objects.get(
            id=registration_id,
            registered_for_user_id=request.user.id
        )

        # Update status if provided
        if 'status' in request.data:
            registration.status = request.data['status']

        # Update number of attendees if provided
        if 'numberOfAttendees' in request.data:
            registration.number_of_attendees = request.data['numberOfAttendees']

        registration.save()

        # Attach event object for serialization
        event = Event.objects.get(id=registration.event_id)
        registration.event = event

        serializer = EventRegistrationSerializer(registration)
        return Response({
            'status': 'success',
            'data': serializer.data
        }, status=status.HTTP_200_OK)

    except EventRegistration.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Registration not found or you do not have permission to modify it'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({
            'status': 'error',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def requirements_list(request):
    """
    GET: List all requirements
    POST: Create a new requirement
    """
    if request.method == 'GET':
        try:
            requirements = Requirement.objects.all()
            serializer = RequirementSerializer(requirements, many=True)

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

    elif request.method == 'POST':
        try:
            data = request.data.copy()
            data['createdBy'] = str(request.user.id)

            serializer = RequirementSerializer(data=data)
            if serializer.is_valid():
                requirement = Requirement.objects.create(**serializer.validated_data)
                return Response({
                    'status': 'success',
                    'data': RequirementSerializer(requirement).data,
                    'message': 'Requirement created successfully'
                }, status=status.HTTP_201_CREATED)

            return Response({
                'status': 'error',
                'message': 'Invalid data',
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        except Exception as e:
            return Response({
                'status': 'error',
                'message': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def requirement_detail(request, requirement_id):
    """
    GET: Get a specific requirement
    PATCH: Update a requirement
    DELETE: Delete a requirement
    """
    if request.method == 'GET':
        try:
            requirement = Requirement.objects.get(id=requirement_id)
            serializer = RequirementSerializer(requirement)

            return Response({
                'status': 'success',
                'data': serializer.data
            }, status=status.HTTP_200_OK)

        except Requirement.DoesNotExist:
            return Response({
                'status': 'error',
                'message': 'Requirement not found'
            }, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({
                'status': 'error',
                'message': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    elif request.method == 'PATCH':
        try:
            requirement = Requirement.objects.get(id=requirement_id)
            data = request.data.copy()
            data['updatedBy'] = str(request.user.id)

            serializer = RequirementSerializer(requirement, data=data, partial=True)
            if serializer.is_valid():
                for key, value in serializer.validated_data.items():
                    setattr(requirement, key, value)
                requirement.save()

                return Response({
                    'status': 'success',
                    'data': RequirementSerializer(requirement).data,
                    'message': 'Requirement updated successfully'
                }, status=status.HTTP_200_OK)

            return Response({
                'status': 'error',
                'message': 'Invalid data',
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        except Requirement.DoesNotExist:
            return Response({
                'status': 'error',
                'message': 'Requirement not found'
            }, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({
                'status': 'error',
                'message': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    elif request.method == 'DELETE':
        try:
            requirement = Requirement.objects.get(id=requirement_id)
            requirement.delete()

            return Response({
                'status': 'success',
                'message': 'Requirement deleted successfully'
            }, status=status.HTTP_204_NO_CONTENT)

        except Requirement.DoesNotExist:
            return Response({
                'status': 'error',
                'message': 'Requirement not found'
            }, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({
                'status': 'error',
                'message': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_event_requirements(request, event_id):
    """
    Get all requirements for a specific event
    """
    try:
        event_requirements = EventRequirement.objects.filter(event_id=event_id)
        serializer = EventRequirementSerializer(event_requirements, many=True)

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


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_event_requirement(request):
    """
    Add a requirement to an event
    Request body:
    - eventId (required): UUID of the event
    - requirementId (required): UUID of the requirement
    """
    try:
        data = request.data.copy()
        data['createdBy'] = str(request.user.id)

        # Check if event exists
        Event.objects.get(id=data['eventId'])

        # Check if requirement exists
        Requirement.objects.get(id=data['requirementId'])

        # Check for duplicate
        existing = EventRequirement.objects.filter(
            event_id=data['eventId'],
            requirement_id=data['requirementId']
        ).first()

        if existing:
            return Response({
                'status': 'error',
                'message': 'This requirement is already added to the event'
            }, status=status.HTTP_400_BAD_REQUEST)

        serializer = EventRequirementSerializer(data=data)
        if serializer.is_valid():
            event_requirement = EventRequirement.objects.create(**serializer.validated_data)
            return Response({
                'status': 'success',
                'data': EventRequirementSerializer(event_requirement).data,
                'message': 'Requirement added to event successfully'
            }, status=status.HTTP_201_CREATED)

        return Response({
            'status': 'error',
            'message': 'Invalid data',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    except Event.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Event not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Requirement.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Requirement not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({
            'status': 'error',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def remove_event_requirement(request, event_requirement_id):
    """
    Remove a requirement from an event
    """
    try:
        event_requirement = EventRequirement.objects.get(id=event_requirement_id)
        event_requirement.delete()

        return Response({
            'status': 'success',
            'message': 'Requirement removed from event successfully'
        }, status=status.HTTP_204_NO_CONTENT)

    except EventRequirement.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Event requirement not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({
            'status': 'error',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
