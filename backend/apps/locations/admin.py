"""
Django admin configuration for locations app.
Enables staff to manage ministry locations and addresses (reference data).
"""

from django.contrib import admin
from .models import Location, Address


class LocationInline(admin.TabularInline):
    """Inline display of locations using a specific address."""
    model = Location
    extra = 0
    fields = ['name', 'created_at']
    readonly_fields = ['name', 'created_at']
    verbose_name = 'Location Using This Address'
    verbose_name_plural = 'Locations Using This Address'
    can_delete = False
    show_change_link = True

    def has_add_permission(self, request, obj=None):
        """Prevent adding locations via inline (use Location admin instead)."""
        return False


@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    """Admin interface for managing addresses."""

    list_display = ['full_address', 'address_type', 'city', 'state', 'zip', 'country', 'location_count']
    list_filter = ['address_type', 'state', 'country', 'city']
    search_fields = ['street', 'line_2', 'city', 'state', 'zip']
    readonly_fields = ['id', 'created_at', 'updated_at']
    ordering = ['state', 'city', 'street']

    fieldsets = (
        ('Address Details', {
            'fields': (
                'address_type',
                'street',
                'line_2',
                'city',
                'state',
                'zip',
                'country'
            )
        }),
        ('System Information', {
            'fields': ('id', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    inlines = [LocationInline]

    def full_address(self, obj):
        """Display formatted full address."""
        parts = [obj.street]
        if obj.line_2:
            parts.append(obj.line_2)
        parts.append(f"{obj.city}, {obj.state} {obj.zip}")
        return ', '.join(parts)
    full_address.short_description = 'Address'
    full_address.admin_order_field = 'street'

    def location_count(self, obj):
        """Display count of locations using this address."""
        return obj.locations.count()
    location_count.short_description = 'Locations'

    def get_queryset(self, request):
        """Optimize query performance with prefetch_related."""
        qs = super().get_queryset(request)
        return qs.prefetch_related('locations')


@admin.register(Location)
class LocationAdmin(admin.ModelAdmin):
    """Admin interface for managing ministry locations."""

    list_display = ['name', 'get_address', 'city', 'state', 'created_at', 'updated_at']
    list_filter = ['address__state', 'address__city', 'created_at']
    search_fields = ['name', 'address__street', 'address__city', 'address__state', 'address__zip']
    readonly_fields = ['id', 'created_at', 'updated_at']
    ordering = ['name']
    raw_id_fields = ['address']

    fieldsets = (
        ('Location Information', {
            'fields': ('name', 'address'),
            'description': 'Ministry location details. Create or select an address below.'
        }),
        ('System Information', {
            'fields': ('id', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    def get_address(self, obj):
        """Display formatted address for the location."""
        if obj.address:
            return f"{obj.address.street}, {obj.address.city}, {obj.address.state}"
        return '-'
    get_address.short_description = 'Address'
    get_address.admin_order_field = 'address__street'

    def city(self, obj):
        """Display city from related address."""
        return obj.address.city if obj.address else '-'
    city.short_description = 'City'
    city.admin_order_field = 'address__city'

    def state(self, obj):
        """Display state from related address."""
        return obj.address.state if obj.address else '-'
    state.short_description = 'State'
    state.admin_order_field = 'address__state'

    def get_queryset(self, request):
        """Optimize query performance with select_related."""
        qs = super().get_queryset(request)
        return qs.select_related('address')
