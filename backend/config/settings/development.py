"""
Development settings for NPE-ERP project.
"""

from .base import *

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = True

ALLOWED_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0']

# Development-specific apps (commented out until installed)
# INSTALLED_APPS += [
#     'django_extensions',
#     'debug_toolbar',
# ]

# Development middleware (commented out until installed)
# MIDDLEWARE.insert(0, 'debug_toolbar.middleware.DebugToolbarMiddleware')

# Debug Toolbar Configuration
INTERNAL_IPS = [
    '127.0.0.1',
    'localhost',
]

# CORS - Allow all origins in development
CORS_ALLOW_ALL_ORIGINS = True

# Session cookies for development
SESSION_COOKIE_SECURE = False
CSRF_COOKIE_SECURE = False

# Email backend for development
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'

# Logging - More verbose in development
LOGGING['loggers']['django']['level'] = 'DEBUG'