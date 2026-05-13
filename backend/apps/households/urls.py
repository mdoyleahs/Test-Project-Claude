"""
Household Management URL Configuration

Routes for households, household members, persons, and emergency contacts APIs.
"""
from django.urls import path
from .views import (
    HouseholdViewSet,
    HouseholdMemberViewSet,
    PersonViewSet,
    EmergencyContactViewSet,
    UserEmergencyContactViewSet,
    UserHouseholdViewSet
)

app_name = 'households'

urlpatterns = [
    # ==================== Household Endpoints ====================
    path('', HouseholdViewSet.as_view({
        'get': 'list',
        'post': 'create'
    }), name='household-list'),

    path('<uuid:pk>/', HouseholdViewSet.as_view({
        'get': 'retrieve'
    }), name='household-detail'),

    path('<uuid:pk>/update/', HouseholdViewSet.as_view({
        'patch': 'update_household'
    }), name='household-update'),

    path('<uuid:pk>/delete/', HouseholdViewSet.as_view({
        'delete': 'delete_household'
    }), name='household-delete'),

    path('<uuid:pk>/members/', HouseholdViewSet.as_view({
        'get': 'list_members',
        'post': 'add_member'
    }), name='household-members'),

    # ==================== Household Member Endpoints ====================
    path('members/', HouseholdMemberViewSet.as_view({
        'get': 'list',
        'post': 'create'
    }), name='member-list'),

    path('members/<uuid:pk>/', HouseholdMemberViewSet.as_view({
        'get': 'retrieve'
    }), name='member-detail'),

    path('members/<uuid:pk>/update/', HouseholdMemberViewSet.as_view({
        'patch': 'update_member'
    }), name='member-update'),

    path('members/<uuid:pk>/delete/', HouseholdMemberViewSet.as_view({
        'delete': 'delete_member'
    }), name='member-delete'),

    # ==================== Person Endpoints ====================
    path('persons/', PersonViewSet.as_view({
        'get': 'list',
        'post': 'create'
    }), name='person-list'),

    path('persons/<uuid:pk>/', PersonViewSet.as_view({
        'get': 'retrieve'
    }), name='person-detail'),

    path('persons/<uuid:pk>/update/', PersonViewSet.as_view({
        'patch': 'update_person'
    }), name='person-update'),

    path('persons/<uuid:pk>/delete/', PersonViewSet.as_view({
        'delete': 'delete_person'
    }), name='person-delete'),

    # ==================== Emergency Contact Endpoints ====================
    path('emergency-contacts/', EmergencyContactViewSet.as_view({
        'get': 'list',
        'post': 'create'
    }), name='emergency-contact-list'),

    path('emergency-contacts/<uuid:pk>/', EmergencyContactViewSet.as_view({
        'get': 'retrieve'
    }), name='emergency-contact-detail'),

    path('emergency-contacts/<uuid:pk>/update/', EmergencyContactViewSet.as_view({
        'patch': 'update_contact'
    }), name='emergency-contact-update'),

    path('emergency-contacts/<uuid:pk>/delete/', EmergencyContactViewSet.as_view({
        'delete': 'delete_contact'
    }), name='emergency-contact-delete'),

    # ==================== User Emergency Contact Link Endpoints ====================
    path('user-emergency-contacts/', UserEmergencyContactViewSet.as_view({
        'get': 'list',
        'post': 'create'
    }), name='user-emergency-contact-list'),

    path('user-emergency-contacts/<uuid:pk>/', UserEmergencyContactViewSet.as_view({
        'get': 'retrieve'
    }), name='user-emergency-contact-detail'),

    path('user-emergency-contacts/<uuid:pk>/update/', UserEmergencyContactViewSet.as_view({
        'patch': 'update_link'
    }), name='user-emergency-contact-update'),

    path('user-emergency-contacts/<uuid:pk>/delete/', UserEmergencyContactViewSet.as_view({
        'delete': 'delete_link'
    }), name='user-emergency-contact-delete'),

    path('users/<uuid:user_id>/emergency-contacts/', UserEmergencyContactViewSet.as_view({
        'get': 'user_contacts'
    }), name='user-emergency-contacts'),

    # ==================== User-Specific Household Endpoints ====================
    path('my-household/', UserHouseholdViewSet.as_view({
        'get': 'get_my_household'
    }), name='my-household'),

    path('my-household/members/', UserHouseholdViewSet.as_view({
        'get': 'get_my_household_members',
        'post': 'add_member_to_my_household'
    }), name='my-household-members'),
]
