from django.urls import path
from .views import (
    WaiverTemplateListView,
    WaiverTemplateDetailView,
    WaiverTemplateCreateView,
    WaiverTemplateUpdateView,
    WaiverSubmitView,
    WaiverSubmissionListView,
    WaiverSubmissionDetailView,
    WaiverSubmissionUpdateView,
    UserWaiversView,
    WaiverSettingsView,
    WaiverSettingsUpdateView,
    WaiverTemplateFieldListView,
    WaiverTemplateFieldDetailView,
    WaiverTemplateFieldCreateView,
    WaiverTemplateFieldUpdateView,
    WaiverTemplateFieldDeleteView,
    TemplateFieldsView,
)

app_name = 'waivers'

urlpatterns = [
    # Waiver Templates
    path('templates/', WaiverTemplateListView.as_view(), name='template-list'),
    path('templates/<uuid:template_id>/', WaiverTemplateDetailView.as_view(), name='template-detail'),
    path('templates/create/', WaiverTemplateCreateView.as_view(), name='template-create'),
    path('templates/<uuid:template_id>/update/', WaiverTemplateUpdateView.as_view(), name='template-update'),
    path('templates/<uuid:template_id>/fields/', TemplateFieldsView.as_view(), name='template-fields'),

    # Waiver Submissions
    path('submit/', WaiverSubmitView.as_view(), name='waiver-submit'),
    path('submissions/', WaiverSubmissionListView.as_view(), name='submission-list'),
    path('submissions/<uuid:submission_id>/', WaiverSubmissionDetailView.as_view(), name='submission-detail'),
    path('submissions/<uuid:submission_id>/update/', WaiverSubmissionUpdateView.as_view(), name='submission-update'),

    # User Waivers
    path('user/<uuid:user_id>/waivers/', UserWaiversView.as_view(), name='user-waivers'),

    # Waiver Settings
    path('settings/', WaiverSettingsView.as_view(), name='settings'),
    path('settings/update/', WaiverSettingsUpdateView.as_view(), name='settings-update'),

    # Waiver Template Fields
    path('template-fields/', WaiverTemplateFieldListView.as_view(), name='template-field-list'),
    path('template-fields/<uuid:field_id>/', WaiverTemplateFieldDetailView.as_view(), name='template-field-detail'),
    path('template-fields/create/', WaiverTemplateFieldCreateView.as_view(), name='template-field-create'),
    path('template-fields/<uuid:field_id>/update/', WaiverTemplateFieldUpdateView.as_view(), name='template-field-update'),
    path('template-fields/<uuid:field_id>/delete/', WaiverTemplateFieldDeleteView.as_view(), name='template-field-delete'),
]
