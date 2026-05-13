from django.core.management.base import BaseCommand
from apps.authentication.models import User
from datetime import datetime, timedelta
import csv


class Command(BaseCommand):
    help = 'List all soft-deleted users with optional filtering and CSV export'

    def add_arguments(self, parser):
        parser.add_argument(
            '--older-than',
            type=int,
            help='Show only users deleted more than X days ago',
        )
        parser.add_argument(
            '--export',
            action='store_true',
            help='Export results to CSV file',
        )

    def handle(self, *args, **options):
        queryset = User.objects.filter(is_deleted=True)

        if options['older_than']:
            days = options['older_than']
            cutoff_date = datetime.now() - timedelta(days=days)
            queryset = queryset.filter(deleted_at__lt=cutoff_date)
            self.stdout.write(self.style.WARNING(f"Showing users deleted more than {days} days ago"))

        deleted_users = queryset.order_by('-deleted_at')
        count = deleted_users.count()

        if count == 0:
            self.stdout.write(self.style.SUCCESS("No deleted users found"))
            return

        self.stdout.write(self.style.SUCCESS(f"Found {count} deleted user(s):\n"))

        if options['export']:
            filename = f"deleted_users_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
            with open(filename, 'w', newline='') as csvfile:
                writer = csv.writer(csvfile)
                writer.writerow(['Email', 'Deleted At', 'Deletion Reason', 'Created At'])

                for user in deleted_users:
                    writer.writerow([
                        user.email,
                        user.deleted_at.strftime('%Y-%m-%d %H:%M:%S') if user.deleted_at else '',
                        user.deletion_reason or '',
                        user.created_at.strftime('%Y-%m-%d %H:%M:%S')
                    ])

                    self.stdout.write(f"  - {user.email} (deleted: {user.deleted_at})")

            self.stdout.write(self.style.SUCCESS(f"\nExported to {filename}"))
        else:
            for user in deleted_users:
                self.stdout.write(f"  - {user.email}")
                self.stdout.write(f"    Deleted: {user.deleted_at}")
                self.stdout.write(f"    Reason: {user.deletion_reason or 'No reason provided'}")
                self.stdout.write(f"    Created: {user.created_at}\n")
