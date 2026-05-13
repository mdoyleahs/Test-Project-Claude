"""
URL patterns for users app with nested resource routing.
"""

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

# Main router for users and roles
router = DefaultRouter()
router.register(r'users', views.UserViewSet, basename='user')
router.register(r'roles', views.RoleViewSet, basename='role')

app_name = 'users'

# Manual nested routes for user-specific resources
user_nested_patterns = [
    # Profile endpoints
    path('<uuid:user_pk>/profile/', views.ProfileViewSet.as_view({'get': 'retrieve'}), name='user-profile-detail'),
    path('<uuid:user_pk>/profile/update/', views.ProfileViewSet.as_view({'patch': 'update_profile'}), name='user-profile-update'),

    # Person endpoints
    path('<uuid:user_pk>/person/', views.PersonViewSet.as_view({'get': 'retrieve'}), name='user-person-detail'),
    path('<uuid:user_pk>/person/update/', views.PersonViewSet.as_view({'patch': 'update_person'}), name='user-person-update'),

    # Address endpoints
    path('<uuid:user_pk>/address/', views.AddressViewSet.as_view({'get': 'retrieve', 'post': 'create'}), name='user-address'),
    path('<uuid:user_pk>/address/update/', views.AddressViewSet.as_view({'patch': 'update_address'}), name='user-address-update'),

    # User roles endpoints
    path('<uuid:user_pk>/roles/', views.UserRoleViewSet.as_view({'get': 'list', 'post': 'create'}), name='user-roles-list'),
    path('<uuid:user_pk>/roles/<uuid:pk>/', views.UserRoleViewSet.as_view({'patch': 'update'}), name='user-roles-update'),

    # Emergency contacts endpoints
    path('<uuid:user_pk>/emergency-contacts/', views.EmergencyContactViewSet.as_view({'get': 'list', 'post': 'create'}), name='user-emergency-contacts-list'),
    path('<uuid:user_pk>/emergency-contacts/<uuid:pk>/', views.EmergencyContactViewSet.as_view({'get': 'retrieve', 'delete': 'destroy'}), name='user-emergency-contacts-detail'),
    path('<uuid:user_pk>/emergency-contacts/<uuid:pk>/update/', views.EmergencyContactViewSet.as_view({'patch': 'update'}), name='user-emergency-contacts-update'),

    # Communication preferences endpoints
    path('<uuid:user_pk>/preferences/', views.CommunicationPreferenceViewSet.as_view({'get': 'retrieve'}), name='user-preferences-detail'),
    path('<uuid:user_pk>/preferences/update/', views.CommunicationPreferenceViewSet.as_view({'patch': 'update_preferences'}), name='user-preferences-update'),
]

urlpatterns = [
    path('', include(router.urls)),
    path('users/', include(user_nested_patterns)),
]
