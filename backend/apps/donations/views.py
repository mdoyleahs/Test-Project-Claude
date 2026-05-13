from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db import IntegrityError, transaction
from django.db.models import Sum, Count
from decimal import Decimal

from .models import (
    Donations,
    RecurringDonations,
    Campaigns,
    DonationReceipts,
    PaymentMethods,
    StripeCustomers
)
from .serializers import (
    DonationSerializer,
    DonationUpdateSerializer,
    RecurringDonationSerializer,
    RecurringDonationUpdateSerializer,
    CampaignSerializer,
    CampaignUpdateSerializer,
    PaymentMethodSerializer,
    PaymentMethodUpdateSerializer,
    DonationReceiptSerializer,
    StripeCustomerSerializer,
)


# ==================== Donation Views ====================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def donation_list_create(request):
    """
    GET: List all donations
    POST: Create a new donation
    """
    if request.method == 'GET':
        donations = Donations.objects.all().select_related(
            'user', 'campaign', 'payment_method', 'recurring_donation'
        )
        serializer = DonationSerializer(donations, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        serializer = DonationSerializer(data=request.data)
        if serializer.is_valid():
            try:
                donation = serializer.save()
                return Response(
                    DonationSerializer(donation).data,
                    status=status.HTTP_201_CREATED
                )
            except IntegrityError as e:
                return Response(
                    {'error': str(e)},
                    status=status.HTTP_400_BAD_REQUEST
                )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def donation_detail(request, donation_id):
    """GET: Retrieve a specific donation by ID"""
    try:
        donation = Donations.objects.select_related(
            'user', 'campaign', 'payment_method', 'recurring_donation'
        ).get(id=donation_id)
        serializer = DonationSerializer(donation)
        return Response(serializer.data)
    except Donations.DoesNotExist:
        return Response(
            {'error': 'Donation not found.'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def donation_update(request, donation_id):
    """
    PATCH: Update a donation (partial updates supported)
    Supports updating any single field or combination of fields.
    """
    try:
        donation = Donations.objects.get(id=donation_id)
    except Donations.DoesNotExist:
        return Response(
            {'error': 'Donation not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = DonationUpdateSerializer(donation, data=request.data, partial=True)
    if serializer.is_valid():
        try:
            updated_donation = serializer.save()
            return Response(DonationSerializer(updated_donation).data)
        except IntegrityError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def donation_receipt(request, donation_id):
    """GET: Retrieve donation receipt"""
    try:
        donation = Donations.objects.get(id=donation_id)
        try:
            receipt = DonationReceipts.objects.get(donation=donation)
            serializer = DonationReceiptSerializer(receipt)
            return Response(serializer.data)
        except DonationReceipts.DoesNotExist:
            return Response(
                {'error': 'Receipt not found for this donation.'},
                status=status.HTTP_404_NOT_FOUND
            )
    except Donations.DoesNotExist:
        return Response(
            {'error': 'Donation not found.'},
            status=status.HTTP_404_NOT_FOUND
        )


# ==================== Recurring Donation Views ====================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def recurring_donation_list_create(request):
    """
    GET: List all recurring donations
    POST: Create a new recurring donation
    """
    if request.method == 'GET':
        recurring_donations = RecurringDonations.objects.all().select_related(
            'user', 'payment_method', 'campaign'
        )
        serializer = RecurringDonationSerializer(recurring_donations, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        serializer = RecurringDonationSerializer(data=request.data)
        if serializer.is_valid():
            try:
                recurring_donation = serializer.save()
                return Response(
                    RecurringDonationSerializer(recurring_donation).data,
                    status=status.HTTP_201_CREATED
                )
            except IntegrityError as e:
                return Response(
                    {'error': str(e)},
                    status=status.HTTP_400_BAD_REQUEST
                )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def recurring_donation_detail(request, recurring_id):
    """GET: Retrieve a specific recurring donation by ID"""
    try:
        recurring_donation = RecurringDonations.objects.select_related(
            'user', 'payment_method', 'campaign'
        ).get(id=recurring_id)
        serializer = RecurringDonationSerializer(recurring_donation)
        return Response(serializer.data)
    except RecurringDonations.DoesNotExist:
        return Response(
            {'error': 'Recurring donation not found.'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def recurring_donation_update(request, recurring_id):
    """
    PATCH: Update a recurring donation (partial updates supported)
    Supports updating any single field or combination of fields.
    """
    try:
        recurring_donation = RecurringDonations.objects.get(id=recurring_id)
    except RecurringDonations.DoesNotExist:
        return Response(
            {'error': 'Recurring donation not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = RecurringDonationUpdateSerializer(
        recurring_donation,
        data=request.data,
        partial=True
    )
    if serializer.is_valid():
        try:
            updated_recurring = serializer.save()
            return Response(RecurringDonationSerializer(updated_recurring).data)
        except IntegrityError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def recurring_donation_cancel(request, recurring_id):
    """DELETE: Cancel a recurring donation"""
    try:
        recurring_donation = RecurringDonations.objects.get(id=recurring_id)

        # Mark as inactive and set cancellation timestamp
        from django.utils import timezone
        recurring_donation.is_active = False
        recurring_donation.cancelled_at = timezone.now()

        # Optionally capture cancellation reason from request
        cancellation_reason = request.data.get('reason', '')
        if cancellation_reason:
            recurring_donation.cancellation_reason = cancellation_reason

        recurring_donation.save()

        return Response(
            {
                'message': 'Recurring donation cancelled successfully.',
                'recurring_donation': RecurringDonationSerializer(recurring_donation).data
            },
            status=status.HTTP_200_OK
        )
    except RecurringDonations.DoesNotExist:
        return Response(
            {'error': 'Recurring donation not found.'},
            status=status.HTTP_404_NOT_FOUND
        )


# ==================== Campaign Views ====================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def campaign_list_create(request):
    """
    GET: List all campaigns
    POST: Create a new campaign
    """
    if request.method == 'GET':
        campaigns = Campaigns.objects.all().select_related('created_by')
        serializer = CampaignSerializer(campaigns, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        serializer = CampaignSerializer(data=request.data)
        if serializer.is_valid():
            try:
                campaign = serializer.save()
                return Response(
                    CampaignSerializer(campaign).data,
                    status=status.HTTP_201_CREATED
                )
            except IntegrityError as e:
                return Response(
                    {'error': str(e)},
                    status=status.HTTP_400_BAD_REQUEST
                )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def campaign_detail(request, campaign_id):
    """GET: Retrieve a specific campaign by ID"""
    try:
        campaign = Campaigns.objects.select_related('created_by').get(id=campaign_id)
        serializer = CampaignSerializer(campaign)
        return Response(serializer.data)
    except Campaigns.DoesNotExist:
        return Response(
            {'error': 'Campaign not found.'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def campaign_update(request, campaign_id):
    """
    PATCH: Update a campaign (partial updates supported)
    Supports updating any single field or combination of fields.
    """
    try:
        campaign = Campaigns.objects.get(id=campaign_id)
    except Campaigns.DoesNotExist:
        return Response(
            {'error': 'Campaign not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = CampaignUpdateSerializer(campaign, data=request.data, partial=True)
    if serializer.is_valid():
        try:
            updated_campaign = serializer.save()
            return Response(CampaignSerializer(updated_campaign).data)
        except IntegrityError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def campaign_stats(request, campaign_id):
    """GET: Get campaign statistics"""
    try:
        campaign = Campaigns.objects.get(id=campaign_id)

        # Get completed donations for this campaign
        completed_donations = Donations.objects.filter(
            campaign=campaign,
            status='completed'
        )

        # Calculate stats
        total_raised = completed_donations.aggregate(
            total=Sum('amount')
        )['total'] or Decimal('0.00')

        donation_count = completed_donations.count()

        progress_percentage = 0.0
        if campaign.goal > 0:
            progress_percentage = round(
                (float(total_raised) / float(campaign.goal)) * 100,
                2
            )

        # Get recent donations
        recent_donations = completed_donations.order_by('-created_at')[:10]

        return Response({
            'campaign_id': str(campaign.id),
            'campaign_title': campaign.title,
            'goal': float(campaign.goal),
            'total_raised': float(total_raised),
            'donation_count': donation_count,
            'progress_percentage': progress_percentage,
            'is_active': campaign.is_active,
            'start_date': campaign.start_date,
            'end_date': campaign.end_date,
            'recent_donations': DonationSerializer(recent_donations, many=True).data
        })
    except Campaigns.DoesNotExist:
        return Response(
            {'error': 'Campaign not found.'},
            status=status.HTTP_404_NOT_FOUND
        )


# ==================== Payment Method Views ====================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def payment_method_list(request):
    """GET: List all payment methods for the authenticated user"""
    payment_methods = PaymentMethods.objects.filter(
        user_id=request.user.id,
        is_active=True
    )
    serializer = PaymentMethodSerializer(payment_methods, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def payment_method_add(request):
    """POST: Add a new payment method"""
    data = request.data.copy()
    data['user_id'] = request.user.id
    serializer = PaymentMethodSerializer(data=data)
    if serializer.is_valid():
        try:
            payment_method = serializer.save()
            return Response(
                PaymentMethodSerializer(payment_method).data,
                status=status.HTTP_201_CREATED
            )
        except IntegrityError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def payment_method_update(request, method_id):
    """
    PATCH: Update a payment method (partial updates supported)
    Supports updating any single field or combination of fields.
    """
    try:
        payment_method = PaymentMethods.objects.get(
            id=method_id,
            user_id=request.user.id
        )
    except PaymentMethods.DoesNotExist:
        return Response(
            {'error': 'Payment method not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = PaymentMethodUpdateSerializer(
        payment_method,
        data=request.data,
        partial=True
    )
    if serializer.is_valid():
        try:
            # If setting as default, unset other defaults
            if request.data.get('is_default') is True:
                PaymentMethods.objects.filter(
                    user_id=request.user.id,
                    is_default=True
                ).exclude(id=method_id).update(is_default=False)

            updated_method = serializer.save()
            return Response(PaymentMethodSerializer(updated_method).data)
        except IntegrityError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def payment_method_delete(request, method_id):
    """DELETE: Delete a payment method"""
    try:
        payment_method = PaymentMethods.objects.get(
            id=method_id,
            user_id=request.user.id
        )
        payment_method.delete()
        return Response(
            {'message': 'Payment method deleted successfully.'},
            status=status.HTTP_200_OK
        )
    except PaymentMethods.DoesNotExist:
        return Response(
            {'error': 'Payment method not found.'},
            status=status.HTTP_404_NOT_FOUND
        )
