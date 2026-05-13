"""
Views for Waivers API with full field-level granularity.

All PATCH endpoints use partial=True to enable updating any single field
without affecting others.
"""

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny
from django.shortcuts import get_object_or_404
from django.utils import timezone
from datetime import timedelta

from .models import WaiverTemplates, WaiverSubmissions, WaiverSettings, WaiverTemplateField
from .serializers import (
    WaiverTemplateReadSerializer,
    WaiverTemplateListSerializer,
    WaiverTemplateCreateSerializer,
    WaiverTemplateUpdateSerializer,
    WaiverSubmissionReadSerializer,
    WaiverSubmissionListSerializer,
    WaiverSubmissionCreateSerializer,
    WaiverSubmissionUpdateSerializer,
    WaiverSettingsReadSerializer,
    WaiverSettingsUpdateSerializer,
    WaiverTemplateFieldReadSerializer,
    WaiverTemplateFieldListSerializer,
    WaiverTemplateFieldCreateSerializer,
    WaiverTemplateFieldUpdateSerializer,
)


# ==========================================
# WAIVER TEMPLATES VIEWS
# ==========================================

class WaiverTemplateListView(APIView):
    """GET /api/waivers/templates/ - List all waiver templates."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        templates = WaiverTemplates.objects.all().order_by('-created_at')

        # Optional filters
        waiver_type = request.query_params.get('waiver_type')
        is_active = request.query_params.get('is_active')

        if waiver_type:
            templates = templates.filter(waiver_type=waiver_type)
        if is_active is not None:
            is_active_bool = is_active.lower() == 'true'
            templates = templates.filter(is_active=is_active_bool)

        serializer = WaiverTemplateListSerializer(templates, many=True)
        return Response(serializer.data)


class WaiverTemplateDetailView(APIView):
    """GET /api/waivers/templates/<template_id>/ - Get waiver template details."""
    permission_classes = [IsAuthenticated]

    def get(self, request, template_id):
        template = get_object_or_404(WaiverTemplates, id=template_id)
        serializer = WaiverTemplateReadSerializer(template)
        return Response(serializer.data)


class WaiverTemplateCreateView(APIView):
    """POST /api/waivers/templates/create/ - Create new waiver template."""
    permission_classes = [IsAdminUser]

    def post(self, request):
        serializer = WaiverTemplateCreateSerializer(data=request.data)
        if serializer.is_valid():
            template = serializer.save()
            response_serializer = WaiverTemplateReadSerializer(template)
            return Response(response_serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class WaiverTemplateUpdateView(APIView):
    """PATCH /api/waivers/templates/<template_id>/update/ - Update waiver template.

    Supports partial updates with field-level granularity.
    Use partial=True to allow updating any single field.
    """
    permission_classes = [IsAdminUser]

    def patch(self, request, template_id):
        template = get_object_or_404(WaiverTemplates, id=template_id)
        serializer = WaiverTemplateUpdateSerializer(
            template,
            data=request.data,
            partial=True  # Enables field-level updates
        )
        if serializer.is_valid():
            serializer.save()
            response_serializer = WaiverTemplateReadSerializer(template)
            return Response(response_serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ==========================================
# WAIVER SUBMISSIONS VIEWS
# ==========================================

class WaiverSubmitView(APIView):
    """POST /api/waivers/submit/ - Submit a signed waiver.

    Captures IP address and user agent for legal compliance.
    Calculates expiration date based on waiver settings.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        # Get IP address for legal compliance
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip_address = x_forwarded_for.split(',')[0]
        else:
            ip_address = request.META.get('REMOTE_ADDR')

        # Get user agent for legal compliance
        user_agent = request.META.get('HTTP_USER_AGENT', '')

        # Get waiver settings for expiration calculation
        settings = WaiverSettings.objects.first()
        expiration_days = settings.waiver_expiration_days if settings else 365

        # Prepare data with computed fields
        data = request.data.copy()
        data['ip_address'] = ip_address
        data['user_agent'] = user_agent

        # Set expiration date if not provided
        if 'expires_at' not in data:
            data['expires_at'] = timezone.now() + timedelta(days=expiration_days)

        serializer = WaiverSubmissionCreateSerializer(data=data)
        if serializer.is_valid():
            submission = serializer.save()
            response_serializer = WaiverSubmissionReadSerializer(submission)
            return Response(response_serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class WaiverSubmissionListView(APIView):
    """GET /api/waivers/submissions/ - List all waiver submissions (admin only)."""
    permission_classes = [IsAdminUser]

    def get(self, request):
        submissions = WaiverSubmissions.objects.all().order_by('-created_at')

        # Optional filters
        template_id = request.query_params.get('template_id')
        user_id = request.query_params.get('user_id')
        is_expired = request.query_params.get('is_expired')

        if template_id:
            submissions = submissions.filter(template_id=template_id)
        if user_id:
            submissions = submissions.filter(user_id=user_id)
        if is_expired is not None:
            is_expired_bool = is_expired.lower() == 'true'
            submissions = submissions.filter(is_expired=is_expired_bool)

        serializer = WaiverSubmissionListSerializer(submissions, many=True)
        return Response(serializer.data)


class WaiverSubmissionDetailView(APIView):
    """GET /api/waivers/submissions/<submission_id>/ - Get waiver submission details."""
    permission_classes = [IsAuthenticated]

    def get(self, request, submission_id):
        submission = get_object_or_404(WaiverSubmissions, id=submission_id)

        # Users can only view their own submissions, admins can view all
        if not request.user.is_staff and submission.user != request.user:
            return Response(
                {'error': 'You do not have permission to view this waiver submission'},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = WaiverSubmissionReadSerializer(submission)
        return Response(serializer.data)


class WaiverSubmissionUpdateView(APIView):
    """PATCH /api/waivers/submissions/<submission_id>/update/ - Update waiver submission (admin only).

    Supports partial updates with field-level granularity.
    Limited to administrative fields (is_expired, expires_at).
    Signature data is immutable for legal compliance.
    """
    permission_classes = [IsAdminUser]

    def patch(self, request, submission_id):
        submission = get_object_or_404(WaiverSubmissions, id=submission_id)
        serializer = WaiverSubmissionUpdateSerializer(
            submission,
            data=request.data,
            partial=True  # Enables field-level updates
        )
        if serializer.is_valid():
            serializer.save()
            response_serializer = WaiverSubmissionReadSerializer(submission)
            return Response(response_serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserWaiversView(APIView):
    """GET /api/waivers/user/<user_id>/waivers/ - Get all waivers for a specific user."""
    permission_classes = [IsAuthenticated]

    def get(self, request, user_id):
        # Users can only view their own waivers, admins can view all
        if not request.user.is_staff and str(request.user.id) != str(user_id):
            return Response(
                {'error': 'You do not have permission to view these waivers'},
                status=status.HTTP_403_FORBIDDEN
            )

        submissions = WaiverSubmissions.objects.filter(
            user_id=user_id
        ).order_by('-created_at')

        serializer = WaiverSubmissionListSerializer(submissions, many=True)
        return Response(serializer.data)


# ==========================================
# WAIVER SETTINGS VIEWS
# ==========================================

class WaiverSettingsView(APIView):
    """GET /api/waivers/settings/ - Get waiver settings."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        settings = WaiverSettings.objects.first()
        if not settings:
            return Response(
                {'error': 'Waiver settings not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = WaiverSettingsReadSerializer(settings)
        return Response(serializer.data)


class WaiverSettingsUpdateView(APIView):
    """PATCH /api/waivers/settings/update/ - Update waiver settings (admin only).

    Supports partial updates with field-level granularity.
    Use partial=True to allow updating any single field.
    """
    permission_classes = [IsAdminUser]

    def patch(self, request):
        settings = WaiverSettings.objects.first()
        if not settings:
            return Response(
                {'error': 'Waiver settings not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = WaiverSettingsUpdateSerializer(
            settings,
            data=request.data,
            partial=True  # Enables field-level updates
        )
        if serializer.is_valid():
            serializer.save()
            response_serializer = WaiverSettingsReadSerializer(settings)
            return Response(response_serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ==========================================
# WAIVER TEMPLATE FIELDS VIEWS
# ==========================================

class WaiverTemplateFieldListView(APIView):
    """GET /api/waivers/template-fields/ - List all waiver template fields."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        fields = WaiverTemplateField.objects.all().order_by('template', 'page_number', 'y_position')

        # Optional filter by template
        template_id = request.query_params.get('template_id')
        if template_id:
            fields = fields.filter(template_id=template_id)

        serializer = WaiverTemplateFieldListSerializer(fields, many=True)
        return Response(serializer.data)


class WaiverTemplateFieldDetailView(APIView):
    """GET /api/waivers/template-fields/<field_id>/ - Get waiver template field details."""
    permission_classes = [IsAuthenticated]

    def get(self, request, field_id):
        field = get_object_or_404(WaiverTemplateField, id=field_id)
        serializer = WaiverTemplateFieldReadSerializer(field)
        return Response(serializer.data)


class WaiverTemplateFieldCreateView(APIView):
    """POST /api/waivers/template-fields/create/ - Create new waiver template field."""
    permission_classes = [IsAdminUser]

    def post(self, request):
        serializer = WaiverTemplateFieldCreateSerializer(data=request.data)
        if serializer.is_valid():
            field = serializer.save()
            response_serializer = WaiverTemplateFieldReadSerializer(field)
            return Response(response_serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class WaiverTemplateFieldUpdateView(APIView):
    """PATCH /api/waivers/template-fields/<field_id>/update/ - Update waiver template field.

    Supports partial updates with field-level granularity.
    Use partial=True to allow updating any single field.
    """
    permission_classes = [IsAdminUser]

    def patch(self, request, field_id):
        field = get_object_or_404(WaiverTemplateField, id=field_id)
        serializer = WaiverTemplateFieldUpdateSerializer(
            field,
            data=request.data,
            partial=True  # Enables field-level updates
        )
        if serializer.is_valid():
            serializer.save()
            response_serializer = WaiverTemplateFieldReadSerializer(field)
            return Response(response_serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class WaiverTemplateFieldDeleteView(APIView):
    """DELETE /api/waivers/template-fields/<field_id>/delete/ - Delete waiver template field."""
    permission_classes = [IsAdminUser]

    def delete(self, request, field_id):
        field = get_object_or_404(WaiverTemplateField, id=field_id)
        field.delete()
        return Response(
            {'message': 'Waiver template field deleted successfully'},
            status=status.HTTP_204_NO_CONTENT
        )


class TemplateFieldsView(APIView):
    """GET /api/waivers/templates/<template_id>/fields/ - Get all fields for a specific template."""
    permission_classes = [IsAuthenticated]

    def get(self, request, template_id):
        # Verify template exists
        template = get_object_or_404(WaiverTemplates, id=template_id)

        # Get all fields for this template ordered by page and position
        fields = WaiverTemplateField.objects.filter(
            template_id=template_id
        ).order_by('page_number', 'y_position', 'x_position')

        serializer = WaiverTemplateFieldListSerializer(fields, many=True)
        return Response(serializer.data)
