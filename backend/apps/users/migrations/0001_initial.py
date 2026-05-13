"""
Initial migration for users app.
This is a fake migration since all tables already exist in the database.
"""

from django.db import migrations


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        ('authentication', '0001_initial'),
    ]

    operations = [
        # No operations - tables already exist
    ]