from django.urls import path
from . import views

urlpatterns = [
    path('', views.permission_list, name='permission-list'),
    path('<uuid:permission_id>/', views.permission_detail, name='permission-detail'),
    path('<uuid:permission_id>/update/', views.permission_update, name='permission-update'),
]
