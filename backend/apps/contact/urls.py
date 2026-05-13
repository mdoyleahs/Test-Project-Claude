"""
URL configuration for contact app.
"""

from django.urls import path
from . import views

app_name = 'contact'

urlpatterns = [
    # ===== PUBLIC ENDPOINTS (No Auth Required) =====
    path('submit/', views.ContactInquirySubmitView.as_view(), name='submit'),
    path('submit-form/', views.submit_contact_form, name='submit_form'),  # Backward compatibility

    # ===== CONTACT INQUIRY ENDPOINTS (Admin Only) =====
    path('inquiries/', views.ContactInquiryListView.as_view(), name='inquiry_list'),
    path('inquiries/<uuid:inquiry_id>/', views.ContactInquiryDetailView.as_view(), name='inquiry_detail'),
    path('inquiries/<uuid:inquiry_id>/update/', views.ContactInquiryUpdateView.as_view(), name='inquiry_update'),
    path('inquiries/<uuid:inquiry_id>/respond/', views.ContactInquiryRespondView.as_view(), name='inquiry_respond'),
    path('inquiries/<uuid:inquiry_id>/delete/', views.ContactInquiryDeleteView.as_view(), name='inquiry_delete'),

    # ===== COMMUNICATION SETTINGS ENDPOINTS (Admin Only) =====
    path('settings/', views.CommunicationSettingsListView.as_view(), name='settings_list'),
    path('settings/update/', views.CommunicationSettingsUpdateView.as_view(), name='settings_update'),
]
