from django.urls import path
from rest_framework.routers import DefaultRouter
from . import views

app_name = 'locations'

router = DefaultRouter()

urlpatterns = [
    # ===== PUBLIC ENDPOINTS (No Auth Required) =====
    path('public/', views.locations_public, name='public-locations-list'),
    path('public/<uuid:location_id>/', views.location_detail_public, name='public-location-detail'),

    # ===== AUTHENTICATED ENDPOINTS =====
    path('', views.locations_list, name='locations-list'),
    path('<uuid:location_id>/', views.location_detail, name='location-detail'),
] + router.urls
