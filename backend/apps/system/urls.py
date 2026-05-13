from django.urls import path
from . import views

app_name = 'system'

urlpatterns = [
    # Organization Settings
    path('settings/public/', views.organization_settings_public, name='settings-public'),
    path('settings/', views.organization_settings, name='settings'),
    path('settings/update/', views.organization_settings_update, name='settings-update'),

    # Communication Settings
    path('communication/', views.communication_settings, name='communication-settings'),
    path('communication/create/', views.communication_settings_create, name='communication-settings-create'),
    path('communication/update/', views.communication_settings_update, name='communication-settings-update'),

    # Integrations
    path('integrations/', views.integration_list, name='integration-list'),
    path('integrations/create/', views.integration_create, name='integration-create'),
    path('integrations/<uuid:integration_id>/', views.integration_detail, name='integration-detail'),
    path('integrations/<uuid:integration_id>/update/', views.integration_update, name='integration-update'),
    path('integrations/<uuid:integration_id>/delete/', views.integration_delete, name='integration-delete'),

    # Audit Logs (Read-Only)
    path('audit-logs/', views.audit_log_list, name='audit-log-list'),
    path('audit-logs/user/<uuid:user_id>/', views.audit_log_by_user, name='audit-log-by-user'),
    path('audit-logs/resource/<str:resource_table>/<uuid:resource_id>/', views.audit_log_by_resource, name='audit-log-by-resource'),

    # System Stats
    path('stats/', views.system_stats, name='stats'),
]
