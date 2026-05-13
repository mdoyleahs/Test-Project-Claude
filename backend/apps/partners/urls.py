from django.urls import path
from . import views

app_name = 'partners'

urlpatterns = [
    # Partner CRUD endpoints
    path('', views.partner_list, name='partner-list'),
    path('<uuid:partner_id>/', views.partner_detail, name='partner-detail'),
    path('<uuid:partner_id>/update/', views.partner_update, name='partner-update'),
    path('<uuid:partner_id>/delete/', views.partner_delete, name='partner-delete'),

    # Partner relationship endpoints
    path('<uuid:partner_id>/donations/', views.partner_donations, name='partner-donations'),
    path('<uuid:partner_id>/events/', views.partner_events, name='partner-events'),
    path('<uuid:partner_id>/volunteers/', views.partner_volunteers, name='partner-volunteers'),
]
