"""
Views for user profile management.
Ensures users can only access and modify their own profile data.
"""

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db import transaction

from apps.authentication.models import Profile, User
from apps.households.models import Person
from .serializers import UserSettingsSerializer


@api_view(['GET', 'PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def user_settings_view(request):
    """
    Retrieve or update user settings.
    Users can only access their own settings.

    GET: Retrieve current user's settings
    PUT/PATCH: Update current user's settings
    """
    user = request.user

    # Get or create profile for the user
    try:
        profile = Profile.objects.select_related(
            'person',
            'address',
            'user__emergency_contact__person'
        ).get(user=user)
    except Profile.DoesNotExist:
        # Create profile if it doesn't exist
        with transaction.atomic():
            # Create person first
            person = Person.objects.create(
                first_name='',
                last_name='',
                email=user.email
            )
            # Create profile
            profile = Profile.objects.create(
                user=user,
                person=person,
                profile_complete=False
            )

    if request.method == 'GET':
        serializer = UserSettingsSerializer(profile)
        return Response(serializer.data)

    elif request.method in ['PUT', 'PATCH']:
        serializer = UserSettingsSerializer(
            profile,
            data=request.data,
            partial=(request.method == 'PATCH')
        )

        if serializer.is_valid():
            with transaction.atomic():
                serializer.save()

                # Update profile_complete status
                profile.refresh_from_db()
                if profile.person and profile.person.first_name and profile.person.last_name:
                    profile.profile_complete = True
                    profile.save()

            return Response(serializer.data, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def check_profile_complete(request):
    """
    Check if the current user's profile is complete.
    """
    try:
        profile = Profile.objects.get(user=request.user)
        return Response({
            'profile_complete': profile.profile_complete,
            'has_emergency_contact': bool(request.user.emergency_contact),
            'has_address': bool(profile.address)
        })
    except Profile.DoesNotExist:
        return Response({
            'profile_complete': False,
            'has_emergency_contact': False,
            'has_address': False
        })
