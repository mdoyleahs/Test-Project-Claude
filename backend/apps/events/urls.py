from django.urls import path
from rest_framework.routers import DefaultRouter
from . import views

app_name = 'events'

router = DefaultRouter()

urlpatterns = [
    # ===== PUBLIC ENDPOINTS (No Auth Required) =====
    path('public/upcoming/', views.get_upcoming_events_public, name='public-upcoming-events'),
    path('public/<uuid:event_id>/', views.get_event_detail_public, name='public-event-detail'),

    # ===== AUTHENTICATED EVENT ENDPOINTS =====
    path('upcoming/', views.get_upcoming_events, name='upcoming-events'),
    path('past/', views.get_past_events, name='past-events'),
    path('create/', views.create_event, name='create-event'),
    path('<uuid:event_id>/', views.get_event_detail, name='event-detail'),
    path('<uuid:event_id>/update/', views.update_event, name='update-event'),
    path('<uuid:event_id>/delete/', views.delete_event, name='delete-event'),

    # Registration endpoints
    path('register/', views.register_for_event, name='register-for-event'),
    path('my-registrations/', views.get_my_event_registrations, name='my-event-registrations'),
    path('registrations/<uuid:registration_id>/update/', views.update_registration, name='update-registration'),
    path('<uuid:event_id>/registrations/', views.get_event_registrations, name='event-registrations'),

    # Requirements endpoints
    path('requirements/', views.requirements_list, name='requirements-list'),
    path('requirements/<uuid:requirement_id>/', views.requirement_detail, name='requirement-detail'),
    path('<uuid:event_id>/requirements/', views.get_event_requirements, name='event-requirements'),
    path('event-requirements/add/', views.add_event_requirement, name='add-event-requirement'),
    path('event-requirements/<uuid:event_requirement_id>/remove/', views.remove_event_requirement, name='remove-event-requirement'),
] + router.urls
