"""
Production settings for NPE-ERP project.
"""

import os
from .base import *

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = False

# Production domain configuration
# These will be environment variables in Azure App Service
ALLOWED_HOSTS = [
    'kc-dreamcenter-backend-ewhvgbangah3aac8.centralus-01.azurewebsites.net',
    '.azurewebsites.net',
    os.environ.get('CUSTOM_DOMAIN', ''),  # For future custom domain
]

# Remove trailing empty strings from ALLOWED_HOSTS
ALLOWED_HOSTS = [host for host in ALLOWED_HOSTS if host]

# HTTPS/Security Settings
SECURE_SSL_REDIRECT = True
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = 'DENY'

# HSTS Settings
SECURE_HSTS_SECONDS = 31536000  # 1 year
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True

# Database - Azure PostgreSQL (from environment variables)
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.environ.get('DB_NAME', 'kc_dreamcenter'),
        'USER': os.environ.get('DB_USER', 'dbadmin'),
        'PASSWORD': os.environ.get('DB_PASSWORD', '5dT%gdj#@53FD5yTgx@'),
        'HOST': os.environ.get('DB_HOST', 'kc-dreamcenter-postgres.postgres.database.azure.com'),
        'PORT': os.environ.get('DB_PORT', '5432'),
        'OPTIONS': {
            'sslmode': 'require',
        },
    }
}

# Azure Storage Settings
AZURE_ACCOUNT_NAME = os.environ.get('AZURE_ACCOUNT_NAME', 'kcdreamcenterstorage')
AZURE_ACCOUNT_KEY = os.environ.get('AZURE_ACCOUNT_KEY', 'htRy62CxkFTPiflJYEnE0qz9PKbY9QhYBjmUhdl0FQuNXjpk89Flwh7sYtRJnVNSl8P4MeCz7sQF+ASt+qUhtA==')
AZURE_CONTAINER_PRIVATE = os.environ.get('AZURE_CONTAINER_PRIVATE', 'user-files')
AZURE_CONTAINER_PUBLIC = os.environ.get('AZURE_CONTAINER_PUBLIC', 'website-assets')
AZURE_STORAGE_CONNECTION_STRING = f"DefaultEndpointsProtocol=https;AccountName={AZURE_ACCOUNT_NAME};AccountKey={AZURE_ACCOUNT_KEY};EndpointSuffix=core.windows.net"

# Static files - served by WhiteNoise
STATIC_URL = '/static/'
STATIC_ROOT = os.path.join(BASE_DIR, 'staticfiles')
STATICFILES_STORAGE = 'whitenoise.storage.CompressedManifestStaticFilesStorage'

# Media files - Azure Blob Storage
MEDIA_URL = f"https://{AZURE_ACCOUNT_NAME}.blob.core.windows.net/{AZURE_CONTAINER_PUBLIC}/"

# CORS Settings - Allow frontend origins
CORS_ALLOWED_ORIGINS = [
    "https://kc-dreamcenter-frontend.azurestaticapps.net",
    "https://kind-ground-09cf81b10.1.azurestaticapps.net",  # Current Azure Static Web App
]

# Add custom domain to CORS when available
if os.environ.get('FRONTEND_CUSTOM_DOMAIN'):
    CORS_ALLOWED_ORIGINS.append(f"https://{os.environ.get('FRONTEND_CUSTOM_DOMAIN')}")

CORS_ALLOW_CREDENTIALS = True

# CSRF Settings
CSRF_TRUSTED_ORIGINS = [
    "https://kc-dreamcenter-backend-ewhvgbangah3aac8.centralus-01.azurewebsites.net",
    "https://kc-dreamcenter-frontend.azurestaticapps.net",
    "https://kind-ground-09cf81b10.1.azurestaticapps.net",
]

# Add custom domain to CSRF trusted origins when available
if os.environ.get('CUSTOM_DOMAIN'):
    CSRF_TRUSTED_ORIGINS.append(f"https://{os.environ.get('CUSTOM_DOMAIN')}")
if os.environ.get('FRONTEND_CUSTOM_DOMAIN'):
    CSRF_TRUSTED_ORIGINS.append(f"https://{os.environ.get('FRONTEND_CUSTOM_DOMAIN')}")

# Email Configuration
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = os.environ.get('EMAIL_HOST', 'smtp.sendgrid.net')
EMAIL_PORT = int(os.environ.get('EMAIL_PORT', '587'))
EMAIL_USE_TLS = True
EMAIL_HOST_USER = os.environ.get('EMAIL_HOST_USER', 'apikey')
EMAIL_HOST_PASSWORD = os.environ.get('EMAIL_HOST_PASSWORD', '')
DEFAULT_FROM_EMAIL = os.environ.get('DEFAULT_FROM_EMAIL', 'noreply@kcdreamcenter.org')

# Logging
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'verbose': {
            'format': '%(levelname)s %(asctime)s %(module)s %(message)s'
        },
    },
    'handlers': {
        'console': {
            'class': 'logging.StreamHandler',
            'formatter': 'verbose',
        },
    },
    'root': {
        'handlers': ['console'],
        'level': 'INFO',
    },
    'loggers': {
        'django': {
            'handlers': ['console'],
            'level': os.getenv('DJANGO_LOG_LEVEL', 'WARNING'),
            'propagate': False,
        },
    },
}

# Session Configuration for Production
SESSION_COOKIE_SECURE = True  # HTTPS only
SESSION_COOKIE_HTTPONLY = True  # Prevent JavaScript access
SESSION_COOKIE_SAMESITE = 'None'  # Required for cross-origin requests
SESSION_COOKIE_AGE = 1209600  # 2 weeks
SESSION_SAVE_EVERY_REQUEST = False  # Don't update session on every request (better performance)
SESSION_ENGINE = 'django.contrib.sessions.backends.db'

# CSRF Configuration for Production
CSRF_COOKIE_SECURE = True
CSRF_COOKIE_HTTPONLY = False  # JavaScript needs to read this for API calls
CSRF_COOKIE_SAMESITE = 'None'  # Required for cross-origin requests

# Cache Configuration (optional - for better performance)
CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.db.DatabaseCache',
        'LOCATION': 'django_cache_table',
    }
}