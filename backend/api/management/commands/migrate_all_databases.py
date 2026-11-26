from django.core.management import call_command
from django.core.management.base import BaseCommand

from django.conf import settings


class Command(BaseCommand):
    help = "Run migrations on all configured databases (primary + replicas)."

    def handle(self, *args, **options):
        for alias in settings.KNK_DB_ALIASES:
            self.stdout.write(f"Migrating {alias}…")
            call_command("migrate", database=alias, interactive=False, verbosity=1)
        self.stdout.write(self.style.SUCCESS("All databases migrated."))
