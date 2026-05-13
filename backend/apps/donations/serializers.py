from rest_framework import serializers
from .models import (
    Donations,
    RecurringDonations,
    Campaigns,
    DonationReceipts,
    PaymentMethods,
    StripeCustomers
)


# ==================== Donation Serializers ====================

class DonationSerializer(serializers.ModelSerializer):
    """Serializer for Donation model."""
    class Meta:
        model = Donations
        fields = [
            'id',
            'user_id',
            'campaign',
            'recurring_donation',
            'amount',
            'currency',
            'type',
            'status',
            'payment_method',
            'stripe_payment_intent_id',
            'stripe_charge_id',
            'stripe_invoice_id',
            'pledge_date',
            'pledge_fulfilled_date',
            'notes',
            'anonymous',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'created_at',
            'updated_at',
            'stripe_payment_intent_id',
            'stripe_charge_id',
            'stripe_invoice_id',
        ]


class DonationUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for partial Donation updates (PATCH).
    All fields are optional except ID.
    """
    class Meta:
        model = Donations
        fields = [
            'user_id',
            'campaign',
            'recurring_donation',
            'amount',
            'currency',
            'type',
            'status',
            'payment_method',
            'pledge_date',
            'pledge_fulfilled_date',
            'notes',
            'anonymous',
        ]
        extra_kwargs = {
            'user_id': {'required': False},
            'campaign': {'required': False},
            'recurring_donation': {'required': False},
            'amount': {'required': False},
            'currency': {'required': False},
            'type': {'required': False},
            'status': {'required': False},
            'payment_method': {'required': False},
            'pledge_date': {'required': False},
            'pledge_fulfilled_date': {'required': False},
            'notes': {'required': False},
            'anonymous': {'required': False},
        }


# ==================== Recurring Donation Serializers ====================

class RecurringDonationSerializer(serializers.ModelSerializer):
    """Serializer for RecurringDonation model."""
    class Meta:
        model = RecurringDonations
        fields = [
            'id',
            'user_id',
            'payment_method',
            'campaign',
            'amount',
            'currency',
            'frequency',
            'stripe_subscription_id',
            'stripe_customer_id',
            'next_payment_date',
            'started_at',
            'cancelled_at',
            'is_active',
            'cancellation_reason',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'stripe_subscription_id',
            'stripe_customer_id',
            'started_at',
            'created_at',
            'updated_at',
        ]


class RecurringDonationUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for partial RecurringDonation updates (PATCH).
    All fields are optional except ID.
    """
    class Meta:
        model = RecurringDonations
        fields = [
            'payment_method',
            'campaign',
            'amount',
            'currency',
            'frequency',
            'next_payment_date',
            'is_active',
            'cancellation_reason',
        ]
        extra_kwargs = {
            'payment_method': {'required': False},
            'campaign': {'required': False},
            'amount': {'required': False},
            'currency': {'required': False},
            'frequency': {'required': False},
            'next_payment_date': {'required': False},
            'is_active': {'required': False},
            'cancellation_reason': {'required': False},
        }


# ==================== Campaign Serializers ====================

class CampaignSerializer(serializers.ModelSerializer):
    """Serializer for Campaign model."""
    total_raised = serializers.SerializerMethodField()
    donation_count = serializers.SerializerMethodField()
    progress_percentage = serializers.SerializerMethodField()

    class Meta:
        model = Campaigns
        fields = [
            'id',
            'title',
            'description',
            'goal',
            'featured_image_id',
            'start_date',
            'end_date',
            'is_active',
            'category',
            'created_by_id',
            'created_at',
            'updated_at',
            'total_raised',
            'donation_count',
            'progress_percentage',
        ]
        read_only_fields = [
            'id',
            'created_at',
            'updated_at',
            'total_raised',
            'donation_count',
            'progress_percentage',
        ]

    def get_total_raised(self, obj):
        """Calculate total amount raised for this campaign."""
        total = Donations.objects.filter(
            campaign=obj,
            status='completed'
        ).aggregate(total=serializers.Sum('amount'))['total']
        return float(total) if total else 0.0

    def get_donation_count(self, obj):
        """Get count of completed donations for this campaign."""
        return Donations.objects.filter(
            campaign=obj,
            status='completed'
        ).count()

    def get_progress_percentage(self, obj):
        """Calculate progress percentage towards goal."""
        total_raised = self.get_total_raised(obj)
        if obj.goal > 0:
            return round((total_raised / float(obj.goal)) * 100, 2)
        return 0.0


class CampaignUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for partial Campaign updates (PATCH).
    All fields are optional except ID.
    """
    class Meta:
        model = Campaigns
        fields = [
            'title',
            'description',
            'goal',
            'featured_image_id',
            'start_date',
            'end_date',
            'is_active',
            'category',
        ]
        extra_kwargs = {
            'title': {'required': False},
            'description': {'required': False},
            'goal': {'required': False},
            'featured_image_id': {'required': False},
            'start_date': {'required': False},
            'end_date': {'required': False},
            'is_active': {'required': False},
            'category': {'required': False},
        }


# ==================== Payment Method Serializers ====================

class PaymentMethodSerializer(serializers.ModelSerializer):
    """Serializer for PaymentMethod model."""
    class Meta:
        model = PaymentMethods
        fields = [
            'id',
            'user_id',
            'stripe_payment_method_id',
            'type',
            'last_four',
            'brand',
            'bank_name',
            'expiry_month',
            'expiry_year',
            'is_default',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'stripe_payment_method_id',
            'last_four',
            'brand',
            'bank_name',
            'expiry_month',
            'expiry_year',
            'created_at',
            'updated_at',
        ]


class PaymentMethodUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for partial PaymentMethod updates (PATCH).
    All fields are optional except ID.
    """
    class Meta:
        model = PaymentMethods
        fields = [
            'is_default',
            'is_active',
        ]
        extra_kwargs = {
            'is_default': {'required': False},
            'is_active': {'required': False},
        }


# ==================== Donation Receipt Serializers ====================

class DonationReceiptSerializer(serializers.ModelSerializer):
    """Serializer for DonationReceipt model."""
    class Meta:
        model = DonationReceipts
        fields = [
            'id',
            'donation',
            'receipt_number',
            'receipt_document_id',
            'tax_year',
            'created_at',
        ]
        read_only_fields = [
            'id',
            'receipt_number',
            'created_at',
        ]


# ==================== Stripe Customer Serializers ====================

class StripeCustomerSerializer(serializers.ModelSerializer):
    """Serializer for StripeCustomer model."""
    class Meta:
        model = StripeCustomers
        fields = [
            'id',
            'user_id',
            'stripe_customer_id',
            'stripe_account_id',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'stripe_customer_id',
            'stripe_account_id',
            'created_at',
            'updated_at',
        ]
