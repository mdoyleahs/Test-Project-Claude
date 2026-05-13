from django.urls import path
from . import views

urlpatterns = [
    # Donation endpoints
    path('', views.donation_list_create, name='donation-list-create'),
    path('<uuid:donation_id>/', views.donation_detail, name='donation-detail'),
    path('<uuid:donation_id>/update/', views.donation_update, name='donation-update'),
    path('<uuid:donation_id>/receipt/', views.donation_receipt, name='donation-receipt'),

    # Recurring donation endpoints
    path('recurring/', views.recurring_donation_list_create, name='recurring-donation-list-create'),
    path('recurring/<uuid:recurring_id>/', views.recurring_donation_detail, name='recurring-donation-detail'),
    path('recurring/<uuid:recurring_id>/update/', views.recurring_donation_update, name='recurring-donation-update'),
    path('recurring/<uuid:recurring_id>/cancel/', views.recurring_donation_cancel, name='recurring-donation-cancel'),

    # Campaign endpoints
    path('campaigns/', views.campaign_list_create, name='campaign-list-create'),
    path('campaigns/<uuid:campaign_id>/', views.campaign_detail, name='campaign-detail'),
    path('campaigns/<uuid:campaign_id>/update/', views.campaign_update, name='campaign-update'),
    path('campaigns/<uuid:campaign_id>/stats/', views.campaign_stats, name='campaign-stats'),

    # Payment method endpoints
    path('payment-methods/', views.payment_method_list, name='payment-method-list'),
    path('payment-methods/add/', views.payment_method_add, name='payment-method-add'),
    path('payment-methods/<uuid:method_id>/update/', views.payment_method_update, name='payment-method-update'),
    path('payment-methods/<uuid:method_id>/', views.payment_method_delete, name='payment-method-delete'),
]