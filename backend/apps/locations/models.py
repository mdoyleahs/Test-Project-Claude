from django.db import models
import uuid


class Address(models.Model):
    """Model for addresses table"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    address_type = models.CharField(max_length=50, null=True, blank=True)
    street = models.CharField(max_length=255)
    line_2 = models.CharField(max_length=255, null=True, blank=True)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=50)
    zip = models.CharField(max_length=20)
    country = models.CharField(max_length=100, default='USA')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'addresses'
        managed = False

    def __str__(self):
        return f"{self.street}, {self.city}, {self.state} {self.zip}"


class Location(models.Model):
    """Model for locations table"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    address = models.ForeignKey(
        Address,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        db_column='address_id',
        related_name='locations'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'locations'
        managed = False

    def __str__(self):
        return self.name