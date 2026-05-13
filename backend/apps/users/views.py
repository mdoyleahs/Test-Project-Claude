"""
Views for users app with full field-level granularity support.
All update views support partial=True for single-field updates via PATCH.
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404

from apps.authentication.models import (
    Profile, Address, UserRole, Role, CommunicationPreference
)
from apps.households.models import Person, EmergencyContact, UserEmergencyContact
from .serializers import (
    # User serializers
    UserListSerializer, UserDetailSerializer, UserCreateSerializer, UserUpdateSerializer,
    # Profile serializers
    ProfileSerializer, ProfileUpdateSerializer,
    # Person serializers
    PersonSerializer, PersonUpdateSerializer,
    # Address serializers
    AddressSerializer, AddressCreateSerializer, AddressUpdateSerializer,
    # Role serializers
    RoleSerializer, UserRoleSerializer, UserRoleCreateSerializer, UserRoleUpdateSerializer,
    # Emergency contact serializers
    EmergencyContactSerializer, EmergencyContactCreateSerializer,
    EmergencyContactUpdateSerializer, UserEmergencyContactSerializer,
    UserEmergencyContactCreateSerializer, UserEmergencyContactUpdateSerializer,
    # Communication preference serializers
    CommunicationPreferenceSerializer, CommunicationPreferenceUpdateSerializer,
)
from core.permissions import IsOwnerOrStaff

User = get_user_model()


# ============================================================================
# User ViewSet
# ============================================================================

class UserViewSet(viewsets.ModelViewSet):
    """
    ViewSet for User management with full CRUD operations.
    Supports partial updates via PATCH for single-field updates.
    """
    queryset = User.active.select_related('profile__person', 'profile__address').all()
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        """Return appropriate serializer based on action"""
        if self.action == 'list':
            return UserListSerializer
        elif self.action == 'create':
            return UserCreateSerializer
        elif self.action in ['update', 'partial_update', 'update_user']:
            return UserUpdateSerializer
        return UserDetailSerializer

    def get_permissions(self):
        """Custom permissions based on action"""
        if self.action in ['retrieve', 'update', 'partial_update']:
            return [IsOwnerOrStaff()]
        return [IsAuthenticated()]

    def get_queryset(self):
        """Filter queryset based on user permissions and query parameters"""
        # Check if we should include deleted users
        is_deleted = self.request.query_params.get('is_deleted', 'false').lower() == 'true'

        # Start with appropriate base queryset
        if is_deleted:
            # Show only deleted users
            queryset = User.objects.filter(is_deleted=True).select_related('profile__person', 'profile__address')
        else:
            # Show only active (non-deleted) users
            queryset = User.active.select_related('profile__person', 'profile__address')

        # Apply permission filtering
        if self.request.user.is_staff:
            return queryset
        return queryset.filter(id=self.request.user.id)

    @action(detail=False, methods=['get'])
    def me(self, request):
        """Get current user's profile"""
        serializer = UserDetailSerializer(request.user)
        return Response(serializer.data)

    @action(detail=True, methods=['patch'], url_path='update')
    def update_user(self, request, pk=None):
        """
        Update user fields with partial=True support.
        Allows updating any single field or combination of fields.
        """
        user = self.get_object()
        serializer = UserUpdateSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(UserDetailSerializer(user).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ============================================================================
# Profile ViewSet
# ============================================================================

class ProfileViewSet(viewsets.ViewSet):
    """
    ViewSet for Profile management.
    Nested under users: /api/users/<user_id>/profile/
    """
    permission_classes = [IsAuthenticated]

    def retrieve(self, request, user_pk=None):
        """Get user's profile"""
        user = get_object_or_404(User, pk=user_pk)
        if not (request.user.is_staff or request.user.id == user.id):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )

        if not hasattr(user, 'profile'):
            return Response(
                {'error': 'Profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = ProfileSerializer(user.profile)
        return Response(serializer.data)

    @action(detail=False, methods=['patch'], url_path='update')
    def update_profile(self, request, user_pk=None):
        """
        Update profile fields with partial=True support.
        Allows updating any single field or combination of fields.
        """
        user = get_object_or_404(User, pk=user_pk)
        if not (request.user.is_staff or request.user.id == user.id):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )

        if not hasattr(user, 'profile'):
            return Response(
                {'error': 'Profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = ProfileUpdateSerializer(
            user.profile,
            data=request.data,
            partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(ProfileSerializer(user.profile).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ============================================================================
# Person ViewSet (for updating profile person data)
# ============================================================================

class PersonViewSet(viewsets.ViewSet):
    """
    ViewSet for Person management.
    Nested under users: /api/users/<user_id>/person/
    """
    permission_classes = [IsAuthenticated]

    def retrieve(self, request, user_pk=None):
        """Get user's person data"""
        user = get_object_or_404(User, pk=user_pk)
        if not (request.user.is_staff or request.user.id == user.id):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )

        if not hasattr(user, 'profile') or not user.profile.person:
            return Response(
                {'error': 'Person data not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = PersonSerializer(user.profile.person)
        return Response(serializer.data)

    @action(detail=False, methods=['patch'], url_path='update')
    def update_person(self, request, user_pk=None):
        """
        Update person fields with partial=True support.
        Allows updating any single field or combination of fields.
        """
        user = get_object_or_404(User, pk=user_pk)
        if not (request.user.is_staff or request.user.id == user.id):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )

        if not hasattr(user, 'profile') or not user.profile.person:
            return Response(
                {'error': 'Person data not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = PersonUpdateSerializer(
            user.profile.person,
            data=request.data,
            partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(PersonSerializer(user.profile.person).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ============================================================================
# Address ViewSet
# ============================================================================

class AddressViewSet(viewsets.ViewSet):
    """
    ViewSet for Address management.
    Nested under users: /api/users/<user_id>/address/
    """
    permission_classes = [IsAuthenticated]

    def retrieve(self, request, user_pk=None):
        """Get user's address"""
        user = get_object_or_404(User, pk=user_pk)
        if not (request.user.is_staff or request.user.id == user.id):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )

        if not hasattr(user, 'profile') or not user.profile.address:
            return Response(
                {'error': 'Address not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = AddressSerializer(user.profile.address)
        return Response(serializer.data)

    def create(self, request, user_pk=None):
        """Create address for user"""
        user = get_object_or_404(User, pk=user_pk)
        if not (request.user.is_staff or request.user.id == user.id):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )

        if not hasattr(user, 'profile'):
            return Response(
                {'error': 'Profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = AddressCreateSerializer(data=request.data)
        if serializer.is_valid():
            address = serializer.save()
            user.profile.address = address
            user.profile.save()
            return Response(
                AddressSerializer(address).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['patch'], url_path='update')
    def update_address(self, request, user_pk=None):
        """
        Update address fields with partial=True support.
        Allows updating any single field or combination of fields.
        """
        user = get_object_or_404(User, pk=user_pk)
        if not (request.user.is_staff or request.user.id == user.id):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )

        if not hasattr(user, 'profile') or not user.profile.address:
            return Response(
                {'error': 'Address not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = AddressUpdateSerializer(
            user.profile.address,
            data=request.data,
            partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(AddressSerializer(user.profile.address).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ============================================================================
# UserRole ViewSet
# ============================================================================

class UserRoleViewSet(viewsets.ViewSet):
    """
    ViewSet for UserRole management.
    Nested under users: /api/users/<user_id>/roles/
    """
    permission_classes = [IsAuthenticated]

    def list(self, request, user_pk=None):
        """List all roles for a user"""
        user = get_object_or_404(User, pk=user_pk)
        if not (request.user.is_staff or request.user.id == user.id):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )

        user_roles = UserRole.objects.filter(user=user).select_related('role')
        serializer = UserRoleSerializer(user_roles, many=True)
        return Response(serializer.data)

    def create(self, request, user_pk=None):
        """Assign a role to a user"""
        if not request.user.is_staff:
            return Response(
                {'error': 'Only staff can assign roles'},
                status=status.HTTP_403_FORBIDDEN
            )

        user = get_object_or_404(User, pk=user_pk)
        data = request.data.copy()
        data['user_id'] = str(user.id)
        data['assigned_by'] = str(request.user.id)

        serializer = UserRoleCreateSerializer(data=data)
        if serializer.is_valid():
            user_role = serializer.save()
            return Response(
                UserRoleSerializer(user_role).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['patch'])
    def update(self, request, user_pk=None, pk=None):
        """
        Update user role with partial=True support.
        Allows updating any single field (mainly is_active).
        """
        if not request.user.is_staff:
            return Response(
                {'error': 'Only staff can update roles'},
                status=status.HTTP_403_FORBIDDEN
            )

        user_role = get_object_or_404(UserRole, pk=pk, user_id=user_pk)
        serializer = UserRoleUpdateSerializer(
            user_role,
            data=request.data,
            partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(UserRoleSerializer(user_role).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ============================================================================
# EmergencyContact ViewSet
# ============================================================================

class EmergencyContactViewSet(viewsets.ViewSet):
    """
    ViewSet for EmergencyContact management.
    Nested under users: /api/users/<user_id>/emergency-contacts/
    """
    permission_classes = [IsAuthenticated]

    def list(self, request, user_pk=None):
        """List all emergency contacts for a user"""
        user = get_object_or_404(User, pk=user_pk)
        if not (request.user.is_staff or request.user.id == user.id):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )

        user_emergency_contacts = UserEmergencyContact.objects.filter(
            user=user
        ).select_related('emergency_contact__person').order_by('priority')

        serializer = UserEmergencyContactSerializer(user_emergency_contacts, many=True)
        return Response(serializer.data)

    def create(self, request, user_pk=None):
        """Create and link an emergency contact to a user"""
        user = get_object_or_404(User, pk=user_pk)
        if not (request.user.is_staff or request.user.id == user.id):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Create the emergency contact (including person)
        ec_serializer = EmergencyContactCreateSerializer(data=request.data)
        if not ec_serializer.is_valid():
            return Response(ec_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        emergency_contact = ec_serializer.save()

        # Link it to the user
        link_data = {
            'user_id': str(user.id),
            'emergency_contact_id': str(emergency_contact.id),
            'priority': request.data.get('priority', 1)
        }
        link_serializer = UserEmergencyContactCreateSerializer(data=link_data)
        if link_serializer.is_valid():
            user_ec_link = link_serializer.save()
            return Response(
                UserEmergencyContactSerializer(user_ec_link).data,
                status=status.HTTP_201_CREATED
            )

        # Rollback emergency contact if linking fails
        emergency_contact.delete()
        return Response(link_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def retrieve(self, request, user_pk=None, pk=None):
        """Get a specific emergency contact"""
        user = get_object_or_404(User, pk=user_pk)
        if not (request.user.is_staff or request.user.id == user.id):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )

        user_ec_link = get_object_or_404(
            UserEmergencyContact,
            pk=pk,
            user=user
        )
        serializer = UserEmergencyContactSerializer(user_ec_link)
        return Response(serializer.data)

    @action(detail=True, methods=['patch'])
    def update(self, request, user_pk=None, pk=None):
        """
        Update emergency contact link with partial=True support.
        Allows updating priority field.
        """
        user = get_object_or_404(User, pk=user_pk)
        if not (request.user.is_staff or request.user.id == user.id):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )

        user_ec_link = get_object_or_404(
            UserEmergencyContact,
            pk=pk,
            user=user
        )

        serializer = UserEmergencyContactUpdateSerializer(
            user_ec_link,
            data=request.data,
            partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(UserEmergencyContactSerializer(user_ec_link).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def destroy(self, request, user_pk=None, pk=None):
        """Delete emergency contact link"""
        user = get_object_or_404(User, pk=user_pk)
        if not (request.user.is_staff or request.user.id == user.id):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )

        user_ec_link = get_object_or_404(
            UserEmergencyContact,
            pk=pk,
            user=user
        )
        user_ec_link.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ============================================================================
# CommunicationPreference ViewSet
# ============================================================================

class CommunicationPreferenceViewSet(viewsets.ViewSet):
    """
    ViewSet for CommunicationPreference management.
    Nested under users: /api/users/<user_id>/preferences/
    """
    permission_classes = [IsAuthenticated]

    def retrieve(self, request, user_pk=None):
        """Get user's communication preferences"""
        user = get_object_or_404(User, pk=user_pk)
        if not (request.user.is_staff or request.user.id == user.id):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )

        if not hasattr(user, 'communication_preferences'):
            # Create default preferences if they don't exist
            prefs = CommunicationPreference.objects.create(user=user)
        else:
            prefs = user.communication_preferences

        serializer = CommunicationPreferenceSerializer(prefs)
        return Response(serializer.data)

    @action(detail=False, methods=['patch'], url_path='update')
    def update_preferences(self, request, user_pk=None):
        """
        Update communication preferences with partial=True support.
        Allows updating any single field or combination of fields.
        """
        user = get_object_or_404(User, pk=user_pk)
        if not (request.user.is_staff or request.user.id == user.id):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )

        if not hasattr(user, 'communication_preferences'):
            prefs = CommunicationPreference.objects.create(user=user)
        else:
            prefs = user.communication_preferences

        serializer = CommunicationPreferenceUpdateSerializer(
            prefs,
            data=request.data,
            partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(CommunicationPreferenceSerializer(prefs).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ============================================================================
# Role ViewSet (for listing available roles)
# ============================================================================

class RoleViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for Role management (read-only for regular users).
    Staff can view all available roles.
    """
    queryset = Role.objects.filter(is_active=True)
    serializer_class = RoleSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """Only staff can view roles"""
        if self.request.user.is_staff:
            return self.queryset
        return Role.objects.none()
