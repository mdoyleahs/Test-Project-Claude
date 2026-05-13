"""
Household Management Views

ViewSets for households, household members, persons, and emergency contacts.
All update endpoints support partial updates via PATCH method.
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404

from .models import Household, HouseholdMember, Person, EmergencyContact, UserEmergencyContact
from .serializers import (
    HouseholdSerializer, HouseholdCreateSerializer, HouseholdUpdateSerializer,
    HouseholdMemberSerializer, HouseholdMemberCreateSerializer, HouseholdMemberUpdateSerializer,
    PersonSerializer, PersonCreateSerializer, PersonUpdateSerializer,
    EmergencyContactSerializer, EmergencyContactCreateSerializer, EmergencyContactUpdateSerializer,
    UserEmergencyContactSerializer, UserEmergencyContactCreateSerializer, UserEmergencyContactUpdateSerializer
)


# ==================== Person Views ====================

class PersonViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing persons.

    Endpoints:
    - GET /api/households/persons/ - List all persons
    - POST /api/households/persons/ - Create a new person
    - GET /api/households/persons/{id}/ - Retrieve a person
    - PATCH /api/households/persons/{id}/update/ - Partially update a person
    - DELETE /api/households/persons/{id}/delete/ - Delete a person
    """
    queryset = Person.objects.all()
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'create':
            return PersonCreateSerializer
        elif self.action == 'update':
            return PersonUpdateSerializer
        return PersonSerializer

    def list(self, request):
        """List all persons"""
        queryset = self.get_queryset()
        serializer = PersonSerializer(queryset, many=True)
        return Response(serializer.data)

    def create(self, request):
        """Create a new person"""
        serializer = PersonCreateSerializer(data=request.data)
        if serializer.is_valid():
            person = serializer.save()
            return Response(
                PersonSerializer(person).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def retrieve(self, request, pk=None):
        """Retrieve a single person"""
        person = get_object_or_404(Person, pk=pk)
        serializer = PersonSerializer(person)
        return Response(serializer.data)

    @action(detail=True, methods=['patch'], url_path='update')
    def update_person(self, request, pk=None):
        """Partially update a person (supports single-field updates)"""
        person = get_object_or_404(Person, pk=pk)
        serializer = PersonUpdateSerializer(person, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(PersonSerializer(person).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['delete'], url_path='delete')
    def delete_person(self, request, pk=None):
        """Delete a person"""
        person = get_object_or_404(Person, pk=pk)
        person.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ==================== Household Views ====================

class HouseholdViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing households.

    Endpoints:
    - GET /api/households/ - List all households
    - POST /api/households/ - Create a new household
    - GET /api/households/{id}/ - Retrieve a household
    - PATCH /api/households/{id}/update/ - Partially update a household
    - DELETE /api/households/{id}/delete/ - Delete a household
    - GET /api/households/{id}/members/ - List household members
    - POST /api/households/{id}/members/ - Add a member to household
    """
    queryset = Household.objects.all()
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'create':
            return HouseholdCreateSerializer
        elif self.action == 'update':
            return HouseholdUpdateSerializer
        return HouseholdSerializer

    def list(self, request):
        """List all households"""
        queryset = self.get_queryset()
        serializer = HouseholdSerializer(queryset, many=True)
        return Response(serializer.data)

    def create(self, request):
        """Create a new household"""
        serializer = HouseholdCreateSerializer(data=request.data)
        if serializer.is_valid():
            household = serializer.save()
            return Response(
                HouseholdSerializer(household).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def retrieve(self, request, pk=None):
        """Retrieve a single household"""
        household = get_object_or_404(Household, pk=pk)
        serializer = HouseholdSerializer(household)
        return Response(serializer.data)

    @action(detail=True, methods=['patch'], url_path='update')
    def update_household(self, request, pk=None):
        """Partially update a household (supports single-field updates)"""
        household = get_object_or_404(Household, pk=pk)
        serializer = HouseholdUpdateSerializer(household, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(HouseholdSerializer(household).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['delete'], url_path='delete')
    def delete_household(self, request, pk=None):
        """Delete a household"""
        household = get_object_or_404(Household, pk=pk)
        household.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=['get'], url_path='members')
    def list_members(self, request, pk=None):
        """List all members of a household"""
        household = get_object_or_404(Household, pk=pk)
        members = household.members.all()
        serializer = HouseholdMemberSerializer(members, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'], url_path='members')
    def add_member(self, request, pk=None):
        """Add a member to the household"""
        household = get_object_or_404(Household, pk=pk)

        # Add household_id to the request data
        data = request.data.copy()
        data['household_id'] = str(household.id)

        serializer = HouseholdMemberCreateSerializer(data=data)
        if serializer.is_valid():
            member = serializer.save()
            return Response(
                HouseholdMemberSerializer(member).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ==================== Household Member Views ====================

class HouseholdMemberViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing household members.

    Endpoints:
    - GET /api/households/members/ - List all household members
    - POST /api/households/members/ - Create a new household member
    - GET /api/households/members/{id}/ - Retrieve a household member
    - PATCH /api/households/members/{id}/update/ - Partially update a household member
    - DELETE /api/households/members/{id}/delete/ - Delete a household member
    """
    queryset = HouseholdMember.objects.all()
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'create':
            return HouseholdMemberCreateSerializer
        elif self.action == 'update':
            return HouseholdMemberUpdateSerializer
        return HouseholdMemberSerializer

    def list(self, request):
        """List all household members"""
        queryset = self.get_queryset()
        serializer = HouseholdMemberSerializer(queryset, many=True)
        return Response(serializer.data)

    def create(self, request):
        """Create a new household member"""
        serializer = HouseholdMemberCreateSerializer(data=request.data)
        if serializer.is_valid():
            member = serializer.save()
            return Response(
                HouseholdMemberSerializer(member).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def retrieve(self, request, pk=None):
        """Retrieve a single household member"""
        member = get_object_or_404(HouseholdMember, pk=pk)
        serializer = HouseholdMemberSerializer(member)
        return Response(serializer.data)

    @action(detail=True, methods=['patch'], url_path='update')
    def update_member(self, request, pk=None):
        """Partially update a household member (supports single-field updates)"""
        member = get_object_or_404(HouseholdMember, pk=pk)
        serializer = HouseholdMemberUpdateSerializer(member, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(HouseholdMemberSerializer(member).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['delete'], url_path='delete')
    def delete_member(self, request, pk=None):
        """Delete a household member"""
        member = get_object_or_404(HouseholdMember, pk=pk)
        member.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ==================== Emergency Contact Views ====================

class EmergencyContactViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing emergency contacts.

    Endpoints:
    - GET /api/households/emergency-contacts/ - List all emergency contacts
    - POST /api/households/emergency-contacts/ - Create a new emergency contact
    - GET /api/households/emergency-contacts/{id}/ - Retrieve an emergency contact
    - PATCH /api/households/emergency-contacts/{id}/update/ - Partially update an emergency contact
    - DELETE /api/households/emergency-contacts/{id}/delete/ - Delete an emergency contact
    """
    queryset = EmergencyContact.objects.all()
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'create':
            return EmergencyContactCreateSerializer
        elif self.action == 'update':
            return EmergencyContactUpdateSerializer
        return EmergencyContactSerializer

    def list(self, request):
        """List all emergency contacts"""
        queryset = self.get_queryset()
        serializer = EmergencyContactSerializer(queryset, many=True)
        return Response(serializer.data)

    def create(self, request):
        """Create a new emergency contact"""
        serializer = EmergencyContactCreateSerializer(data=request.data)
        if serializer.is_valid():
            contact = serializer.save()
            return Response(
                EmergencyContactSerializer(contact).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def retrieve(self, request, pk=None):
        """Retrieve a single emergency contact"""
        contact = get_object_or_404(EmergencyContact, pk=pk)
        serializer = EmergencyContactSerializer(contact)
        return Response(serializer.data)

    @action(detail=True, methods=['patch'], url_path='update')
    def update_contact(self, request, pk=None):
        """Partially update an emergency contact (supports single-field updates)"""
        contact = get_object_or_404(EmergencyContact, pk=pk)
        serializer = EmergencyContactUpdateSerializer(contact, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(EmergencyContactSerializer(contact).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['delete'], url_path='delete')
    def delete_contact(self, request, pk=None):
        """Delete an emergency contact"""
        contact = get_object_or_404(EmergencyContact, pk=pk)
        contact.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ==================== User Emergency Contact Views ====================

class UserEmergencyContactViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing user emergency contact links.

    Endpoints:
    - GET /api/households/user-emergency-contacts/ - List all user emergency contact links
    - POST /api/households/user-emergency-contacts/ - Create a new link
    - GET /api/households/user-emergency-contacts/{id}/ - Retrieve a link
    - PATCH /api/households/user-emergency-contacts/{id}/update/ - Partially update a link
    - DELETE /api/households/user-emergency-contacts/{id}/delete/ - Delete a link
    - GET /api/households/users/{user_id}/emergency-contacts/ - List user's emergency contacts
    """
    queryset = UserEmergencyContact.objects.all()
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'create':
            return UserEmergencyContactCreateSerializer
        elif self.action == 'update':
            return UserEmergencyContactUpdateSerializer
        return UserEmergencyContactSerializer

    def list(self, request):
        """List all user emergency contact links"""
        queryset = self.get_queryset()
        serializer = UserEmergencyContactSerializer(queryset, many=True)
        return Response(serializer.data)

    def create(self, request):
        """Create a new user emergency contact link"""
        serializer = UserEmergencyContactCreateSerializer(data=request.data)
        if serializer.is_valid():
            link = serializer.save()
            return Response(
                UserEmergencyContactSerializer(link).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def retrieve(self, request, pk=None):
        """Retrieve a single user emergency contact link"""
        link = get_object_or_404(UserEmergencyContact, pk=pk)
        serializer = UserEmergencyContactSerializer(link)
        return Response(serializer.data)

    @action(detail=True, methods=['patch'], url_path='update')
    def update_link(self, request, pk=None):
        """Partially update a user emergency contact link (supports single-field updates)"""
        link = get_object_or_404(UserEmergencyContact, pk=pk)
        serializer = UserEmergencyContactUpdateSerializer(link, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(UserEmergencyContactSerializer(link).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['delete'], url_path='delete')
    def delete_link(self, request, pk=None):
        """Delete a user emergency contact link"""
        link = get_object_or_404(UserEmergencyContact, pk=pk)
        link.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=False, methods=['get'], url_path='users/(?P<user_id>[^/.]+)/emergency-contacts')
    def user_contacts(self, request, user_id=None):
        """List all emergency contacts for a specific user"""
        links = UserEmergencyContact.objects.filter(user_id=user_id)
        serializer = UserEmergencyContactSerializer(links, many=True)
        return Response(serializer.data)


# ==================== User-Specific Household Views ====================

class UserHouseholdViewSet(viewsets.ViewSet):
    """
    ViewSet for user-specific household operations.

    Endpoints:
    - GET /api/households/my-household/ - Get current user's household
    - GET /api/households/my-household/members/ - Get current user's household members
    - POST /api/households/my-household/members/ - Add member to user's household
    """
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=['get'], url_path='my-household')
    def get_my_household(self, request):
        """Get the current user's household"""
        user = request.user

        if not user.household:
            return Response(
                {"detail": "User does not have a household"},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = HouseholdSerializer(user.household)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], url_path='my-household/members')
    def get_my_household_members(self, request):
        """Get all members of the current user's household"""
        user = request.user

        if not user.household:
            return Response(
                {"detail": "User does not have a household"},
                status=status.HTTP_404_NOT_FOUND
            )

        members = HouseholdMember.objects.filter(household=user.household)
        serializer = HouseholdMemberSerializer(members, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['post'], url_path='my-household/members')
    def add_member_to_my_household(self, request):
        """
        Add a member to the current user's household.
        Creates both Person and HouseholdMember records.

        Expected payload:
        {
            "first_name": "John",
            "last_name": "Doe",
            "email": "john@example.com",  # Optional for minors
            "phone": "555-1234",            # Optional for minors
            "date_of_birth": "1990-01-01",
            "gender": "male",
            "relationship": "spouse" or "child",
            "is_minor": false
        }
        """
        user = request.user

        # Create or get household if user doesn't have one
        if not user.household:
            household = Household.objects.create(
                primary_contact_user=user,
                name=f"{user.email}'s Household"
            )
            user.household = household
            user.save()

        # Extract person data from request
        person_data = {
            'first_name': request.data.get('first_name'),
            'last_name': request.data.get('last_name'),
            'email': request.data.get('email'),
            'phone': request.data.get('phone'),
            'date_of_birth': request.data.get('date_of_birth'),
            'gender': request.data.get('gender'),
        }

        # Create the person
        person_serializer = PersonCreateSerializer(data=person_data)
        if not person_serializer.is_valid():
            return Response(person_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        person = person_serializer.save()

        # Create the household member link
        member_data = {
            'user_id': str(user.id),
            'person_id': str(person.id),
            'household_id': str(user.household.id),
            'relationship': request.data.get('relationship'),
            'is_minor': request.data.get('is_minor', False),
            'waiver_completed': False
        }

        member_serializer = HouseholdMemberCreateSerializer(data=member_data)
        if not member_serializer.is_valid():
            # If household member creation fails, delete the person we just created
            person.delete()
            return Response(member_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        member = member_serializer.save()

        return Response(
            HouseholdMemberSerializer(member).data,
            status=status.HTTP_201_CREATED
        )
