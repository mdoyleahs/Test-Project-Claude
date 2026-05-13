"""
URL configuration for NPE-ERP project.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from apps.authentication.health import health_check

urlpatterns = [
    path('admin/', admin.site.urls),

    # Health check endpoint
    path('api/health/', health_check, name='health-check'),

    # API endpoints
    path('api/auth/', include('apps.authentication.urls')),
    path('api/users/', include('apps.users.urls')),
    path('api/profiles/', include('apps.profiles.urls')),
    path('api/contact/', include('apps.contact.urls')),
    path('api/donations/', include('apps.donations.urls')),
    path('api/events/', include('apps.events.urls')),
    path('api/households/', include('apps.households.urls')),
    path('api/media/', include('apps.media.urls')),
    path('api/pantry/', include('apps.pantry.urls')),
    path('api/volunteers/', include('apps.volunteers.urls')),
    path('api/missions/', include('apps.missions.urls')),
    path('api/partners/', include('apps.partners.urls')),
    path('api/locations/', include('apps.locations.urls')),
    path('api/waivers/', include('apps.waivers.urls')),
    path('api/roles/', include('apps.rbac.urls')),
    path('api/permissions/', include('apps.rbac.permission_urls')),
    path('api/system/', include('apps.system.urls')),

    # API Documentation
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
]

if settings.DEBUG:
    # Debug toolbar commented out until installed
    # try:
    #     import debug_toolbar
    #     urlpatterns += [
    #         path('__debug__/', include(debug_toolbar.urls)),
    #     ]
    # except ImportError:
    #     pass

    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)