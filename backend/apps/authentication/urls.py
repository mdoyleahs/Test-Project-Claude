"""
URL patterns for authentication app.
"""

from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView, TokenVerifyView
from . import views
from .health import health_check

app_name = 'authentication'

urlpatterns = [
    # JWT endpoints
    path('token/', views.CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('token/verify/', TokenVerifyView.as_view(), name='token_verify'),
    path('jwt-logout/', views.jwt_logout_view, name='jwt-logout'),

    # Session-based endpoints (keeping for backward compatibility)
    path('csrf/', views.get_csrf_token, name='csrf'),
    path('login/', views.login_view, name='login'),
    path('register/', views.register_view, name='register'),
    path('logout/', views.logout_view, name='logout'),
    path('user/', views.current_user, name='current-user'),
    path('check/', views.check_auth, name='check-auth'),
    path('profile-completion/', views.ProfileCompletionView.as_view(), name='profile-completion'),
    path('profile/update/', views.ProfileUpdateView.as_view(), name='profile-update'),
    path('change-password/', views.change_password, name='change-password'),
    path('delete-account/', views.SoftDeleteAccountView.as_view(), name='delete-account'),
    path('admin/soft-delete-account/<uuid:user_id>/', views.AdminSoftDeleteAccountView.as_view(), name='admin-soft-delete-account'),
    path('admin/reactivate-account/<uuid:user_id>/', views.ReactivateAccountView.as_view(), name='reactivate-account'),
    path('health/', health_check, name='health-check'),
]