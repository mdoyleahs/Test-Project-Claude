from django.urls import path
from . import views

urlpatterns = [
    # Role endpoints
    path('', views.role_list_create, name='role-list-create'),
    path('<uuid:role_id>/', views.role_detail, name='role-detail'),
    path('<uuid:role_id>/update/', views.role_update, name='role-update'),
    path('<uuid:role_id>/delete/', views.role_delete, name='role-delete'),

    # Role permission endpoints
    path('<uuid:role_id>/permissions/', views.role_permissions, name='role-permissions'),
    path('<uuid:role_id>/permissions/add/', views.role_add_permission, name='role-add-permission'),
    path('<uuid:role_id>/permissions/remove/<uuid:permission_id>/', views.role_remove_permission, name='role-remove-permission'),

    # Permission endpoints (using /permissions/ prefix in main urls.py)
]

# Separate urlpatterns for permissions (to be included separately)
permission_urlpatterns = [
    path('', views.permission_list, name='permission-list'),
    path('<uuid:permission_id>/', views.permission_detail, name='permission-detail'),
    path('<uuid:permission_id>/update/', views.permission_update, name='permission-update'),
]
