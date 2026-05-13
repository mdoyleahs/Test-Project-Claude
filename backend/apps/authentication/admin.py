from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['email', 'is_active', 'is_staff', 'is_superuser', 'is_deleted', 'deleted_at', 'created_at']
    list_filter = ['is_active', 'is_staff', 'is_superuser', 'is_deleted', 'created_at']
    search_fields = ['email']
    ordering = ['-created_at']
    readonly_fields = ['id', 'created_at', 'updated_at', 'deleted_at']
    filter_horizontal = ()  # Remove groups and user_permissions since they don't exist

    fieldsets = (
        (None, {'fields': ('id', 'email', 'password')}),
        ('Status', {'fields': ('is_active', 'is_staff', 'is_superuser', 'email_verified')}),
        ('Soft Delete', {'fields': ('is_deleted', 'deleted_at', 'deletion_reason')}),
        ('Relationships', {'fields': ('household',)}),
        ('Timestamps', {'fields': ('created_at', 'updated_at', 'last_login')}),
    )

    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'password1', 'password2', 'is_active', 'is_staff', 'is_superuser'),
        }),
    )

    actions = ['soft_delete_users', 'reactivate_users']

    def soft_delete_users(self, request, queryset):
        count = 0
        for user in queryset:
            if not user.is_deleted:
                user.soft_delete(reason="Admin soft delete action")
                count += 1
        self.message_user(request, f"{count} user(s) were soft deleted.")
    soft_delete_users.short_description = "Soft delete selected users"

    def reactivate_users(self, request, queryset):
        from django.db import connection
        count = 0
        for user in queryset:
            if user.is_deleted:
                with connection.cursor() as cursor:
                    cursor.execute("SELECT * FROM reactivate_user(%s)", [str(user.id)])
                count += 1
        self.message_user(request, f"{count} user(s) were reactivated.")
    reactivate_users.short_description = "Reactivate selected users"
