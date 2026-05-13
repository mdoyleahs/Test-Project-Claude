"""
Health check endpoint for Azure App Service monitoring
"""

from django.http import JsonResponse
from django.db import connection
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt


@csrf_exempt
@require_http_methods(["GET", "HEAD"])
def health_check(request):
    """
    Health check endpoint for Azure App Service.
    Returns 200 if the application is healthy.
    """
    try:
        # Check database connectivity
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")

        return JsonResponse({
            'status': 'healthy',
            'service': 'kc-dreamcenter-backend',
            'database': 'connected'
        }, status=200)

    except Exception as e:
        return JsonResponse({
            'status': 'unhealthy',
            'service': 'kc-dreamcenter-backend',
            'error': str(e)
        }, status=503)