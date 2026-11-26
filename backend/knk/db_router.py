"""Route reads across healthy DBs; writes fail over A → B → C."""

from __future__ import annotations

from django.conf import settings

from knk.db_health import pick_read_db, pick_write_db


class FailoverReplicaRouter:
    """ponytail: app-level failover; upgrade path = Patroni / managed PG replicas."""

    write_order = ["default", "replica_b", "replica_c"]

    def _aliases(self) -> list[str]:
        return list(settings.DATABASES.keys())

    def db_for_read(self, model, **hints):
        aliases = self._aliases()
        if len(aliases) == 1:
            return "default"
        return pick_read_db(aliases)

    def db_for_write(self, model, **hints):
        order = [a for a in self.write_order if a in settings.DATABASES]
        return pick_write_db(order or ["default"])

    def allow_relation(self, obj1, obj2, **hints):
        return True

    def allow_migrate(self, db, app_label, model_name=None, **hints):
        # ponytail: migrate primary only; mirror via KNK_DB_MIRROR_WRITES or pg replication
        return db == "default"
