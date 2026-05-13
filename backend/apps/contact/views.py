"""
Views for handling contact inquiries.
"""

import logging
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView
from django.core.mail import send_mail
from django.conf import settings
from django.shortcuts import get_object_or_404

from .models import ContactInquiry, CommunicationSettings
from .serializers import (
    ContactInquiryReadSerializer,
    ContactInquiryListSerializer,
    ContactInquiryCreateSerializer,
    ContactInquiryUpdateSerializer,
    ContactInquiryRespondSerializer,
    CommunicationSettingsReadSerializer,
    CommunicationSettingsUpdateSerializer
)

logger = logging.getLogger(__name__)


# ============================================================================
# CONTACT INQUIRY VIEWS
# ============================================================================

class ContactInquirySubmitView(APIView):
    """
    Public endpoint for submitting contact inquiries.
    No authentication required.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        """Create a new contact inquiry from public form submission."""
        logger.info(f"Contact form submission received from {request.data.get('email')}")

        serializer = ContactInquiryCreateSerializer(data=request.data)
        if serializer.is_valid():
            inquiry = serializer.save()

            # Send notification emails (optional)
            try:
                self._send_notification_email(inquiry)
            except Exception as e:
                logger.error(f"Failed to send notification email: {str(e)}")

            try:
                if inquiry.person.email:
                    self._send_confirmation_email(inquiry)
            except Exception as e:
                logger.error(f"Failed to send confirmation email: {str(e)}")

            logger.info(f"Contact inquiry created successfully: {inquiry.id}")

            return Response({
                'message': 'Thank you for contacting us. We will respond to your inquiry soon.',
                'inquiry_id': str(inquiry.id)
            }, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def _send_notification_email(self, inquiry):
        """Send notification email to admin/staff about new inquiry."""
        subject = f"New Contact Inquiry from {inquiry.full_name}"
        message = f"""
New contact inquiry received:

Name: {inquiry.full_name}
Email: {inquiry.email or 'Not provided'}
Phone: {inquiry.phone or 'Not provided'}
Preferred Contact Method: {inquiry.preferred_contact_method}
Best Time to Contact: {inquiry.best_time_to_contact}

Address:
{inquiry.full_address}

Message:
{inquiry.message}

---
View in admin panel: {settings.FRONTEND_URL}/admin/contact/{inquiry.id}
        """

        admin_emails = getattr(settings, 'ADMIN_NOTIFICATION_EMAILS', [])
        if admin_emails:
            send_mail(
                subject,
                message,
                settings.DEFAULT_FROM_EMAIL,
                admin_emails,
                fail_silently=False
            )

    def _send_confirmation_email(self, inquiry):
        """Send confirmation email to the person who submitted the inquiry."""
        if not inquiry.person.email:
            return

        subject = "Thank you for contacting Kansas City Dream Center"
        message = f"""
Dear {inquiry.first_name},

Thank you for reaching out to the Kansas City Dream Center. We have received your inquiry and will respond as soon as possible.

Your preferred contact method is {inquiry.preferred_contact_method}, and we will try to reach you during {inquiry.best_time_to_contact}.

If you have any urgent concerns, please feel free to call us directly at (816) 298-8487.

Best regards,
Kansas City Dream Center Team
        """

        send_mail(
            subject,
            message,
            settings.DEFAULT_FROM_EMAIL,
            [inquiry.person.email],
            fail_silently=False
        )


class ContactInquiryListView(APIView):
    """
    Admin endpoint for viewing all contact inquiries.
    GET /api/contact/inquiries/
    """
    permission_classes = [IsAdminUser]

    def get(self, request):
        """Get list of all contact inquiries with optional filters."""
        inquiries = ContactInquiry.objects.select_related('person', 'address', 'contacted_by').all()

        # Apply filters
        status_filter = request.query_params.get('status')
        if status_filter:
            inquiries = inquiries.filter(status=status_filter)

        contact_method = request.query_params.get('preferred_contact_method')
        if contact_method:
            inquiries = inquiries.filter(preferred_contact_method=contact_method)

        # Order by creation date (newest first)
        inquiries = inquiries.order_by('-created_at')

        serializer = ContactInquiryListSerializer(inquiries, many=True)
        return Response(serializer.data)


class ContactInquiryDetailView(APIView):
    """
    Admin endpoint for viewing individual contact inquiry details.
    GET /api/contact/inquiries/<id>/
    """
    permission_classes = [IsAdminUser]

    def get(self, request, inquiry_id):
        """Get detailed information about a specific contact inquiry."""
        inquiry = get_object_or_404(
            ContactInquiry.objects.select_related('person', 'address', 'contacted_by'),
            id=inquiry_id
        )
        serializer = ContactInquiryReadSerializer(inquiry)
        return Response(serializer.data)


class ContactInquiryUpdateView(APIView):
    """
    Admin endpoint for updating contact inquiry fields.
    PATCH /api/contact/inquiries/<id>/update/

    Supports partial updates with field-level granularity.
    Any single field or combination of fields can be updated independently.

    Modifiable fields:
    - status: new, in_progress, responded, closed
    - notes: Internal notes
    - contacted_by: User who handled the inquiry
    - contacted_at: Timestamp of contact
    """
    permission_classes = [IsAdminUser]

    def patch(self, request, inquiry_id):
        """Update specific fields of a contact inquiry."""
        inquiry = get_object_or_404(ContactInquiry, id=inquiry_id)

        serializer = ContactInquiryUpdateSerializer(
            inquiry,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            logger.info(f"Contact inquiry {inquiry_id} updated by {request.user}")

            # Return full inquiry data
            response_serializer = ContactInquiryReadSerializer(inquiry)
            return Response(response_serializer.data)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ContactInquiryRespondView(APIView):
    """
    Admin endpoint for marking an inquiry as responded.
    POST /api/contact/inquiries/<id>/respond/

    Automatically sets:
    - status: 'responded'
    - contacted_by: current user
    - contacted_at: current timestamp

    Optional fields:
    - notes: Additional notes about the response
    """
    permission_classes = [IsAdminUser]

    def post(self, request, inquiry_id):
        """Mark an inquiry as responded and record who responded."""
        inquiry = get_object_or_404(ContactInquiry, id=inquiry_id)

        serializer = ContactInquiryRespondSerializer(
            inquiry,
            data=request.data,
            context={'request': request}
        )

        if serializer.is_valid():
            serializer.save()
            logger.info(f"Contact inquiry {inquiry_id} marked as responded by {request.user}")

            # Return full inquiry data
            response_serializer = ContactInquiryReadSerializer(inquiry)
            return Response(response_serializer.data)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ContactInquiryDeleteView(APIView):
    """
    Admin endpoint for deleting contact inquiries.
    DELETE /api/contact/inquiries/<id>/

    Note: This will CASCADE delete the associated person and address records.
    """
    permission_classes = [IsAdminUser]

    def delete(self, request, inquiry_id):
        """Delete a contact inquiry and its associated records."""
        inquiry = get_object_or_404(ContactInquiry, id=inquiry_id)

        inquiry_info = f"{inquiry.full_name} ({inquiry_id})"
        inquiry.delete()

        logger.info(f"Contact inquiry deleted by {request.user}: {inquiry_info}")

        return Response(
            {'message': 'Contact inquiry deleted successfully'},
            status=status.HTTP_204_NO_CONTENT
        )


# ============================================================================
# COMMUNICATION SETTINGS VIEWS
# ============================================================================

class CommunicationSettingsListView(APIView):
    """
    Admin endpoint for viewing communication settings.
    GET /api/contact/settings/

    Typically returns a single settings record.
    """
    permission_classes = [IsAdminUser]

    def get(self, request):
        """Get communication settings."""
        settings_list = CommunicationSettings.objects.all()

        if not settings_list.exists():
            return Response(
                {'message': 'No communication settings found'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Return the first (and typically only) settings record
        settings_obj = settings_list.first()
        serializer = CommunicationSettingsReadSerializer(settings_obj)
        return Response(serializer.data)


class CommunicationSettingsUpdateView(APIView):
    """
    Admin endpoint for updating communication settings.
    PATCH /api/contact/settings/update/

    Supports partial updates with field-level granularity.
    Any single field or combination of fields can be updated independently.

    All fields are optional for partial updates:
    - Email: provider, from_address, from_name, reply_to, smtp_host, smtp_port, smtp_username, smtp_password_encrypted
    - SMS: provider, from_number, api_key_encrypted
    - Notifications: push_enabled, email_enabled, sms_enabled

    Note: Updates the first settings record. Creates one if none exists.
    """
    permission_classes = [IsAdminUser]

    def patch(self, request):
        """Update communication settings fields."""
        # Get or create the first settings record
        settings_obj, created = CommunicationSettings.objects.get_or_create(
            defaults={}
        )

        serializer = CommunicationSettingsUpdateSerializer(
            settings_obj,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            logger.info(f"Communication settings updated by {request.user}")

            # Return full settings data
            response_serializer = CommunicationSettingsReadSerializer(settings_obj)
            return Response(response_serializer.data)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ============================================================================
# LEGACY FUNCTION-BASED VIEWS (for backward compatibility)
# ============================================================================

@api_view(['POST'])
@permission_classes([AllowAny])
def submit_contact_form(request):
    """Submit a contact form (backward compatibility)."""
    view = ContactInquirySubmitView()
    return view.post(request)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def get_contact_inquiries(request):
    """Get all contact inquiries (admin only, backward compatibility)."""
    view = ContactInquiryListView()
    return view.get(request)
