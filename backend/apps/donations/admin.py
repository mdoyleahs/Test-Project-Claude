"""
Django admin configuration for donations app.
Enables staff to manage campaigns, donations, and payment tracking for financial oversight.
"""

from django.contrib import admin
from django.utils.html import format_html
from django.db.models import Sum
from .models import (
    Campaigns,
    Donations,
    RecurringDonations,
    PaymentMethods,
    DonationReceipts,
    StripeCustomers
)


@admin.register(Campaigns)
class CampaignAdmin(admin.ModelAdmin):
    """Admin interface for managing donation campaigns."""

    list_display = [
        'title',
        'goal_display',
        'total_raised',
        'progress_bar',
        'start_date',
        'end_date',
        'is_active'
    ]
    list_filter = ['is_active', 'start_date', 'end_date', 'category']
    search_fields = ['title', 'description', 'category']
    readonly_fields = ['id', 'total_raised_display', 'progress_display', 'created_by_id', 'created_at', 'updated_at']
    date_hierarchy = 'start_date'
    ordering = ['-start_date']

    fieldsets = (
        ('Campaign Details', {
            'fields': ('title', 'description', 'featured_image_id', 'category')
        }),
        ('Financial Goal', {
            'fields': ('goal', 'total_raised_display', 'progress_display')
        }),
        ('Campaign Period', {
            'fields': ('start_date', 'end_date', 'is_active')
        }),
        ('System Information', {
            'fields': ('id', 'created_by_id', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    actions = ['activate_campaigns', 'deactivate_campaigns']

    def goal_display(self, obj):
        """Display formatted goal amount."""
        return f"${obj.goal:,.2f}"
    goal_display.short_description = 'Goal'
    goal_display.admin_order_field = 'goal'

    def total_raised(self, obj):
        """Calculate and display total raised amount."""
        total = Donations.objects.filter(
            campaign_id=obj.id,
            status='completed'
        ).aggregate(Sum('amount'))['amount__sum'] or 0
        return f"${total:,.2f}"
    total_raised.short_description = 'Raised'

    def total_raised_display(self, obj):
        """Display total raised in detail view."""
        total = Donations.objects.filter(
            campaign_id=obj.id,
            status='completed'
        ).aggregate(Sum('amount'))['amount__sum'] or 0
        return f"${total:,.2f}"
    total_raised_display.short_description = 'Total Raised'

    def progress_bar(self, obj):
        """Display visual progress bar."""
        total = Donations.objects.filter(
            campaign_id=obj.id,
            status='completed'
        ).aggregate(Sum('amount'))['amount__sum'] or 0
        percent = min(int((total / obj.goal) * 100), 100) if obj.goal > 0 else 0
        color = 'green' if percent >= 100 else 'orange' if percent >= 50 else 'red'
        return format_html(
            '<div style="width:100px; background:#eee; border-radius:3px;">'
            '<div style="width:{}%; background:{}; height:20px; border-radius:3px; text-align:center; color:white; font-size:11px; line-height:20px;">{:.0f}%</div>'
            '</div>',
            percent, color, percent
        )
    progress_bar.short_description = 'Progress'

    def progress_display(self, obj):
        """Display detailed progress information."""
        total = Donations.objects.filter(
            campaign_id=obj.id,
            status='completed'
        ).aggregate(Sum('amount'))['amount__sum'] or 0
        percent = (total / obj.goal) * 100 if obj.goal > 0 else 0
        return f"{percent:.1f}% (${total:,.2f} of ${obj.goal:,.2f})"
    progress_display.short_description = 'Campaign Progress'

    def activate_campaigns(self, request, queryset):
        """Bulk action to activate campaigns."""
        updated = queryset.update(is_active=True)
        self.message_user(request, f'{updated} campaign(s) activated.')
    activate_campaigns.short_description = 'Activate selected campaigns'

    def deactivate_campaigns(self, request, queryset):
        """Bulk action to deactivate campaigns."""
        updated = queryset.update(is_active=False)
        self.message_user(request, f'{updated} campaign(s) deactivated.')
    deactivate_campaigns.short_description = 'Deactivate selected campaigns'


@admin.register(Donations)
class DonationAdmin(admin.ModelAdmin):
    """Admin interface for managing individual donations."""

    list_display = [
        'donor_display',
        'amount_display',
        'type',
        'status',
        'get_campaign_title',
        'created_at'
    ]
    list_filter = ['type', 'status', 'anonymous', 'created_at']
    search_fields = ['user_id', 'stripe_payment_intent_id', 'stripe_charge_id', 'notes']
    readonly_fields = [
        'id',
        'user_id',
        'campaign',
        'recurring_donation',
        'payment_method',
        'stripe_payment_intent_id',
        'stripe_charge_id',
        'stripe_invoice_id',
        'created_at',
        'updated_at'
    ]
    date_hierarchy = 'created_at'
    ordering = ['-created_at']

    fieldsets = (
        ('Donor Information', {
            'fields': ('user_id', 'anonymous')
        }),
        ('Donation Details', {
            'fields': ('amount', 'currency', 'type', 'status', 'campaign', 'recurring_donation')
        }),
        ('Payment Information', {
            'fields': (
                'payment_method',
                'stripe_payment_intent_id',
                'stripe_charge_id',
                'stripe_invoice_id'
            )
        }),
        ('Pledge Details', {
            'fields': ('pledge_date', 'pledge_fulfilled_date'),
            'classes': ('collapse',)
        }),
        ('Additional Info', {
            'fields': ('notes',)
        }),
        ('System Information', {
            'fields': ('id', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    actions = ['mark_completed', 'mark_failed', 'mark_refunded']

    def donor_display(self, obj):
        """Display donor identifier."""
        if obj.anonymous:
            return 'Anonymous'
        return str(obj.user_id)[:8] + '...' if obj.user_id else '-'
    donor_display.short_description = 'Donor'

    def amount_display(self, obj):
        """Display formatted donation amount."""
        return f"${obj.amount:,.2f}"
    amount_display.short_description = 'Amount'
    amount_display.admin_order_field = 'amount'

    def get_campaign_title(self, obj):
        """Display campaign title."""
        return obj.campaign.title if obj.campaign else '-'
    get_campaign_title.short_description = 'Campaign'

    def mark_completed(self, request, queryset):
        """Bulk action to mark donations as completed."""
        updated = queryset.update(status='completed')
        self.message_user(request, f'{updated} donation(s) marked as completed.')
    mark_completed.short_description = 'Mark as completed'

    def mark_failed(self, request, queryset):
        """Bulk action to mark donations as failed."""
        updated = queryset.update(status='failed')
        self.message_user(request, f'{updated} donation(s) marked as failed.')
    mark_failed.short_description = 'Mark as failed'

    def mark_refunded(self, request, queryset):
        """Bulk action to mark donations as refunded."""
        updated = queryset.update(status='refunded')
        self.message_user(request, f'{updated} donation(s) marked as refunded.')
    mark_refunded.short_description = 'Mark as refunded'

    def get_queryset(self, request):
        """Optimize query performance with select_related."""
        qs = super().get_queryset(request)
        return qs.select_related('campaign', 'recurring_donation', 'payment_method')


@admin.register(RecurringDonations)
class RecurringDonationAdmin(admin.ModelAdmin):
    """Admin interface for managing recurring donation subscriptions."""

    list_display = [
        'get_user_display',
        'amount_display',
        'frequency',
        'is_active',
        'next_payment_date',
        'started_at'
    ]
    list_filter = ['frequency', 'is_active', 'started_at']
    search_fields = ['user_id', 'stripe_subscription_id', 'stripe_customer_id']
    readonly_fields = [
        'id',
        'user_id',
        'payment_method',
        'campaign',
        'stripe_subscription_id',
        'stripe_customer_id',
        'started_at',
        'cancelled_at',
        'created_at',
        'updated_at'
    ]
    ordering = ['-started_at']

    fieldsets = (
        ('Subscription Details', {
            'fields': ('user_id', 'amount', 'currency', 'frequency', 'campaign')
        }),
        ('Payment Information', {
            'fields': ('payment_method', 'stripe_subscription_id', 'stripe_customer_id')
        }),
        ('Schedule', {
            'fields': ('next_payment_date', 'started_at', 'is_active')
        }),
        ('Cancellation', {
            'fields': ('cancelled_at', 'cancellation_reason'),
            'classes': ('collapse',)
        }),
        ('System Information', {
            'fields': ('id', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    actions = ['cancel_subscriptions']

    def get_user_display(self, obj):
        """Display user identifier."""
        return str(obj.user_id)[:8] + '...'
    get_user_display.short_description = 'User'

    def amount_display(self, obj):
        """Display formatted subscription amount."""
        return f"${obj.amount:,.2f}"
    amount_display.short_description = 'Amount'
    amount_display.admin_order_field = 'amount'

    def cancel_subscriptions(self, request, queryset):
        """Bulk action to cancel subscriptions."""
        from django.utils import timezone
        updated = queryset.update(
            is_active=False,
            cancelled_at=timezone.now(),
            cancellation_reason='Cancelled by admin'
        )
        self.message_user(request, f'{updated} subscription(s) cancelled.')
    cancel_subscriptions.short_description = 'Cancel selected subscriptions'

    def get_queryset(self, request):
        """Optimize query performance with select_related."""
        qs = super().get_queryset(request)
        return qs.select_related('campaign', 'payment_method')


@admin.register(PaymentMethods)
class PaymentMethodAdmin(admin.ModelAdmin):
    """Admin interface for viewing payment methods."""

    list_display = [
        'get_user_display',
        'type',
        'display_info',
        'is_default',
        'is_active',
        'expiry_display'
    ]
    list_filter = ['type', 'is_default', 'is_active', 'brand']
    search_fields = ['user_id', 'stripe_payment_method_id', 'last_four']
    readonly_fields = [
        'id',
        'user_id',
        'stripe_payment_method_id',
        'type',
        'last_four',
        'brand',
        'bank_name',
        'expiry_month',
        'expiry_year',
        'created_at',
        'updated_at'
    ]
    ordering = ['-created_at']

    fieldsets = (
        ('Payment Method Details', {
            'fields': ('user_id', 'type', 'stripe_payment_method_id')
        }),
        ('Card/Bank Details', {
            'fields': ('last_four', 'brand', 'bank_name', 'expiry_month', 'expiry_year')
        }),
        ('Status', {
            'fields': ('is_default', 'is_active')
        }),
        ('System Information', {
            'fields': ('id', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    def get_user_display(self, obj):
        """Display user identifier."""
        return str(obj.user_id)[:8] + '...'
    get_user_display.short_description = 'User'

    def display_info(self, obj):
        """Display formatted payment method info."""
        if obj.type == 'card':
            return f"{obj.brand} ****{obj.last_four}" if obj.brand and obj.last_four else obj.type
        elif obj.type == 'bank':
            return f"{obj.bank_name} ****{obj.last_four}" if obj.bank_name and obj.last_four else obj.type
        return obj.type
    display_info.short_description = 'Payment Info'

    def expiry_display(self, obj):
        """Display formatted expiration date."""
        if obj.expiry_month and obj.expiry_year:
            return f"{obj.expiry_month:02d}/{obj.expiry_year}"
        return '-'
    expiry_display.short_description = 'Expires'


@admin.register(DonationReceipts)
class DonationReceiptAdmin(admin.ModelAdmin):
    """Admin interface for viewing donation receipts (READ ONLY)."""

    list_display = ['receipt_number', 'donation_amount', 'tax_year', 'created_at']
    list_filter = ['tax_year', 'created_at']
    search_fields = ['receipt_number', 'donation__user_id']
    readonly_fields = ['id', 'donation', 'receipt_number', 'receipt_document_id', 'tax_year', 'created_at']
    ordering = ['-created_at']

    fieldsets = (
        ('Receipt Details', {
            'fields': ('receipt_number', 'donation', 'tax_year')
        }),
        ('Document', {
            'fields': ('receipt_document_id',)
        }),
        ('System Information', {
            'fields': ('id', 'created_at'),
            'classes': ('collapse',)
        }),
    )

    def donation_amount(self, obj):
        """Display donation amount from related donation."""
        return f"${obj.donation.amount:,.2f}"
    donation_amount.short_description = 'Amount'
    donation_amount.admin_order_field = 'donation__amount'

    def has_add_permission(self, request):
        """Prevent manual creation of receipts (auto-generated)."""
        return False

    def has_change_permission(self, request, obj=None):
        """Prevent modification of receipts (immutable)."""
        return False

    def has_delete_permission(self, request, obj=None):
        """Allow deletion for superusers only (compliance)."""
        return request.user.is_superuser

    def get_queryset(self, request):
        """Optimize query performance with select_related."""
        qs = super().get_queryset(request)
        return qs.select_related('donation')


@admin.register(StripeCustomers)
class StripeCustomerAdmin(admin.ModelAdmin):
    """Admin interface for viewing Stripe customer mappings (READ ONLY)."""

    list_display = ['get_user_display', 'stripe_customer_id', 'stripe_account_id', 'created_at']
    search_fields = ['user_id', 'stripe_customer_id', 'stripe_account_id']
    readonly_fields = ['id', 'user_id', 'stripe_customer_id', 'stripe_account_id', 'created_at', 'updated_at']
    ordering = ['-created_at']

    fieldsets = (
        ('Customer Details', {
            'fields': ('user_id', 'stripe_customer_id', 'stripe_account_id')
        }),
        ('System Information', {
            'fields': ('id', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    def get_user_display(self, obj):
        """Display user identifier."""
        return str(obj.user_id)[:8] + '...'
    get_user_display.short_description = 'User'

    def has_add_permission(self, request):
        """Prevent manual creation of Stripe customers (auto-created)."""
        return False

    def has_change_permission(self, request, obj=None):
        """Allow viewing only (read-only)."""
        return False

    def has_delete_permission(self, request, obj=None):
        """Prevent deletion of Stripe customer records."""
        return False
