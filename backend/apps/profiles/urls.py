"""
URL patterns for profiles app.
"""

from django.urls import path
from .views import user_settings_view, check_profile_complete

app_name = 'profiles'

urlpatterns = [
    path('settings/', user_settings_view, name='user-settings'),
    path('check-complete/', check_profile_complete, name='check-profile-complete'),
]