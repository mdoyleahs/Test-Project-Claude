"""
URL Configuration for Volunteer Opportunities API

All update endpoints use PATCH method for partial updates
"""

from django.urls import path
from . import views

app_name = 'volunteers'

urlpatterns = [
    # ===== PUBLIC ENDPOINTS (No Auth Required) =====
    path('public/opportunities/', views.volunteer_opportunities_public, name='public-opportunities-list'),
    path('public/opportunities/<uuid:opportunity_id>/', views.volunteer_opportunity_detail_public, name='public-opportunity-detail'),

    # ===== AUTHENTICATED ENDPOINTS - Volunteer Opportunities =====
    path('opportunities/', views.volunteer_opportunities_list, name='opportunities-list'),
    path('opportunities/<uuid:opp_id>/', views.volunteer_opportunity_detail, name='opportunity-detail'),
    path('opportunities/<uuid:opp_id>/update/', views.volunteer_opportunity_update, name='opportunity-update'),
    path('opportunities/<uuid:opp_id>/delete/', views.volunteer_opportunity_delete, name='opportunity-delete'),

    # Volunteer Opportunity Occurrences
    path('opportunities/<uuid:opp_id>/occurrences/', views.volunteer_opportunity_occurrences_list, name='opportunity-occurrences-list'),
    path('opportunities/<uuid:opp_id>/occurrences/create/', views.volunteer_opportunity_occurrence_create, name='opportunity-occurrence-create'),
    path('occurrences/<uuid:occurrence_id>/update/', views.volunteer_opportunity_occurrence_update, name='occurrence-update'),
    path('occurrences/<uuid:occurrence_id>/delete/', views.volunteer_opportunity_occurrence_delete, name='occurrence-delete'),

    # Volunteer Registrations
    path('register/', views.volunteer_registration_create, name='registration-create'),
    path('registrations/', views.volunteer_registrations_list, name='registrations-list'),
    path('registrations/<uuid:reg_id>/update/', views.volunteer_registration_update, name='registration-update'),
    path('registrations/<uuid:reg_id>/cancel/', views.volunteer_registration_cancel, name='registration-cancel'),

    # Requirements
    path('opportunities/<uuid:opp_id>/requirements/', views.volunteer_opportunity_requirements_list, name='opportunity-requirements-list'),
    path('opportunity-requirements/add/', views.volunteer_opportunity_requirement_add, name='opportunity-requirement-add'),
    path('opportunities/<uuid:opp_id>/requirements/<uuid:req_id>/remove/', views.volunteer_opportunity_requirement_remove, name='opportunity-requirement-remove'),
    path('requirements/', views.requirements_list, name='requirements-list'),

    # Recurrence Rules
    path('recurrence-rules/', views.recurrence_rules_list, name='recurrence-rules-list'),
    path('recurrence-rules/<uuid:rule_id>/', views.recurrence_rule_detail, name='recurrence-rule-detail'),
    path('recurrence-rules/<uuid:rule_id>/update/', views.recurrence_rule_update, name='recurrence-rule-update'),
    path('recurrence-rules/<uuid:rule_id>/delete/', views.recurrence_rule_delete, name='recurrence-rule-delete'),
]
