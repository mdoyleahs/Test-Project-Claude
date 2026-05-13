from django.urls import path
from . import views

app_name = 'pantry'

urlpatterns = [
    # Pantry Service endpoints
    path('services/', views.pantry_service_list, name='service-list'),
    path('services/<uuid:service_id>/', views.pantry_service_detail, name='service-detail'),
    path('services/<uuid:service_id>/update/', views.pantry_service_update, name='service-update'),
    path('services/<uuid:service_id>/delete/', views.pantry_service_delete, name='service-delete'),

    # Pantry Schedule endpoints
    path('services/<uuid:service_id>/schedules/', views.pantry_service_schedules, name='service-schedules'),
    path('schedules/create/', views.pantry_schedule_create, name='schedule-create'),
    path('schedules/<uuid:schedule_id>/update/', views.pantry_schedule_update, name='schedule-update'),
    path('schedules/<uuid:schedule_id>/delete/', views.pantry_schedule_delete, name='schedule-delete'),

    # Available slots endpoint
    path('available-slots/', views.pantry_available_slots, name='available-slots'),

    # Pantry Appointment endpoints
    path('appointments/', views.pantry_appointment_list, name='appointment-list'),
    path('appointments/book/', views.pantry_appointment_book, name='appointment-book'),
    path('appointments/<uuid:appointment_id>/', views.pantry_appointment_detail, name='appointment-detail'),
    path('appointments/<uuid:appointment_id>/update/', views.pantry_appointment_update, name='appointment-update'),
    path('appointments/<uuid:appointment_id>/cancel/', views.pantry_appointment_cancel, name='appointment-cancel'),

    # Pantry Service Requirements endpoints
    path('services/<uuid:service_id>/requirements/', views.pantry_service_requirements, name='service-requirements'),
    path('services/<uuid:service_id>/requirements/add/', views.pantry_service_requirement_add, name='service-requirement-add'),
    path('services/<uuid:service_id>/requirements/<uuid:requirement_id>/remove/', views.pantry_service_requirement_remove, name='service-requirement-remove'),
]
