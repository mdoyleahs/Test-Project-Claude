# backend/apps/users/management/commands/seed_admin_passwords.py
# Django management command to set passwords for seed admin accounts

from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

User = get_user_model()

class Command(BaseCommand):
    help = 'Sets passwords for seeded admin accounts'

    def handle(self, *args, **options):
        self.stdout.write('Setting passwords for admin accounts...')

        # Admin account 1: t.lafountain@devmatiq.com
        try:
            user1 = User.objects.get(email='t.lafountain@devmatiq.com')
            user1.set_password('admin123')
            user1.save()
            self.stdout.write(self.style.SUCCESS(f'✓ Password set for: {user1.email}'))
        except User.DoesNotExist:
            self.stdout.write(self.style.WARNING(f'✗ User not found: t.lafountain@devmatiq.com'))

        # Admin account 2: management@devmatiq.com
        try:
            user2 = User.objects.get(email='management@devmatiq.com')
            user2.set_password('admin123')
            user2.save()
            self.stdout.write(self.style.SUCCESS(f'✓ Password set for: {user2.email}'))
        except User.DoesNotExist:
            self.stdout.write(self.style.WARNING(f'✗ User not found: management@devmatiq.com'))

        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS('Admin passwords configured!'))
        self.stdout.write('')
        self.stdout.write('Login credentials:')
        self.stdout.write('  Email: t.lafountain@devmatiq.com')
        self.stdout.write('  Email: management@devmatiq.com')
        self.stdout.write('  Password: admin123')
