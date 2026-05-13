from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from .models import Location, Address
from .serializers import LocationSerializer


# ============================================================================
# PUBLIC ENDPOINTS (No Authentication Required)
# ============================================================================

@api_view(['GET'])
@permission_classes([AllowAny])
def locations_public(request):
    """
    Get all active locations for public display.
    Returns locations that are marked as active.
    No authentication required - safe for public website.
    """
    try:
        locations = Location.objects.select_related('address').filter(
            is_active=True
        ).order_by('name')
        serializer = LocationSerializer(locations, many=True)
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
def location_detail_public(request, location_id):
    """
    Get detailed information for a specific location (public view).
    No authentication required.
    """
    try:
        location = Location.objects.select_related('address').get(
            id=location_id,
            is_active=True
        )
        serializer = LocationSerializer(location)
        return Response({
            'status': 'success',
            'data': serializer.data
        }, status=status.HTTP_200_OK)
    except Location.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Location not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({
            'status': 'error',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ============================================================================
# AUTHENTICATED ENDPOINTS (Require Login)
# ============================================================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def locations_list(request):
    """
    GET: List all locations
    POST: Create a new location
    """
    if request.method == 'GET':
        try:
            locations = Location.objects.select_related('address').order_by('-created_at')
            serializer = LocationSerializer(locations, many=True)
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
            serializer = LocationSerializer(data=request.data)
            if serializer.is_valid():
                location = serializer.save()
                return Response({
                    'status': 'success',
                    'data': LocationSerializer(location).data
                }, status=status.HTTP_201_CREATED)
            return Response({
                'status': 'error',
                'message': 'Validation failed',
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({
                'status': 'error',
                'message': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def location_detail(request, location_id):
    """
    GET: Retrieve a location
    PATCH: Update a location
    DELETE: Delete a location
    """
    try:
        location = Location.objects.select_related('address').get(id=location_id)
    except Location.DoesNotExist:
        return Response({
            'status': 'error',
            'message': 'Location not found'
        }, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        serializer = LocationSerializer(location)
        return Response({
            'status': 'success',
            'data': serializer.data
        }, status=status.HTTP_200_OK)

    elif request.method == 'PATCH':
        try:
            serializer = LocationSerializer(location, data=request.data, partial=True)
            if serializer.is_valid():
                location = serializer.save()
                return Response({
                    'status': 'success',
                    'data': LocationSerializer(location).data
                }, status=status.HTTP_200_OK)
            return Response({
                'status': 'error',
                'message': 'Validation failed',
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({
                'status': 'error',
                'message': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    elif request.method == 'DELETE':
        try:
            # Delete address if exists and not used by other locations
            if location.address:
                if not Location.objects.exclude(id=location.id).filter(address=location.address).exists():
                    location.address.delete()

            location.delete()
            return Response({
                'status': 'success',
                'message': 'Location deleted successfully'
            }, status=status.HTTP_204_NO_CONTENT)
        except Exception as e:
            return Response({
                'status': 'error',
                'message': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)