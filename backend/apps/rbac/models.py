from django.db import models
import uuid


class Role(models.Model):
    """
    Role model representing user roles in the system.
    Maps to the 'roles' table in the database.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=50, unique=True)
    description = models.TextField(blank=True, null=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'roles'
        ordering = ['name']

    def __str__(self):
        return self.name


class Permission(models.Model):
    """
    Permission model representing granular permissions in the system.
    Maps to the 'permissions' table in the database.
    """
    # Enum choices based on database enums
    RESOURCE_CHOICES = [
        ('profiles', 'Profiles'),
        ('events', 'Events'),
        ('signups', 'Signups'),
        ('donations', 'Donations'),
        ('users', 'Users'),
        ('roles', 'Roles'),
        ('permissions', 'Permissions'),
        ('reports', 'Reports'),
        ('system', 'System'),
    ]

    ACTION_CHOICES = [
        ('create', 'Create'),
        ('read', 'Read'),
        ('update', 'Update'),
        ('delete', 'Delete'),
        ('manage', 'Manage'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True, null=True)
    resource = models.CharField(max_length=20, choices=RESOURCE_CHOICES)
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = 'permissions'
        ordering = ['resource', 'action']

    def __str__(self):
        return f"{self.name} ({self.resource}:{self.action})"


class RolePermission(models.Model):
    """
    RolePermission model representing the many-to-many relationship
    between roles and permissions.
    Maps to the 'role_permissions' table in the database.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    role = models.ForeignKey(
        Role,
        on_delete=models.CASCADE,
        db_column='role_id',
        related_name='role_permissions'
    )
    permission = models.ForeignKey(
        Permission,
        on_delete=models.CASCADE,
        db_column='permission_id',
        related_name='role_permissions'
    )
    granted_by = models.UUIDField(null=True, blank=True)
    granted_at = models.DateTimeField(auto_now_add=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = 'role_permissions'
        unique_together = [['role', 'permission']]
        ordering = ['role', 'permission']

    def __str__(self):
        return f"{self.role.name} - {self.permission.name}"
