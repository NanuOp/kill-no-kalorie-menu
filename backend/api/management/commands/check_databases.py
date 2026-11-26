from django.core.management.base import BaseCommand

from django.conf import settings

from knk.db_health import all_db_status, databases_self_check


class Command(BaseCommand):
    help = "Ping all configured databases (A/B/C failover pool)."

    def handle(self, *args, **options):
        status = all_db_status(settings.KNK_DB_ALIASES)
        for alias, meta in status.items():
            mark = "OK" if meta["healthy"] else "DOWN"
            self.stdout.write(f"{alias}: {mark} ({meta['role']})")
        databases_self_check(settings.KNK_DB_ALIASES)
        self.stdout.write(self.style.SUCCESS("At least one database is healthy."))
