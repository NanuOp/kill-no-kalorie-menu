"""Best-effort mirror writes to secondary databases after primary commit."""

from __future__ import annotations

import threading

from django.conf import settings
from django.db import transaction
from django.db.models.signals import post_delete, post_save

from knk.db_health import is_db_healthy, mark_db_unhealthy

_mirroring = threading.local()


def _mirror_aliases(source: str) -> list[str]:
    return [a for a in settings.KNK_DB_ALIASES if a != source and is_db_healthy(a)]


def _set_mirroring(val: bool) -> None:
    _mirroring.active = val


def _is_mirroring() -> bool:
    return bool(getattr(_mirroring, "active", False))


def _mirror_instance(instance, *, delete: bool = False) -> None:
    if not settings.KNK_DB_MIRROR_WRITES or _is_mirroring():
        return
    source = getattr(instance._state, "db", None) or "default"
    targets = _mirror_aliases(source)
    if not targets:
        return

    def _run():
        _set_mirroring(True)
        try:
            model = instance.__class__
            pk = instance.pk
            for alias in targets:
                try:
                    if delete:
                        model.objects.using(alias).filter(pk=pk).delete()
                    else:
                        model = instance.__class__
                        pk_field = model._meta.pk.attname
                        data = {
                            f.attname: getattr(instance, f.attname)
                            for f in model._meta.concrete_fields
                            if not f.many_to_many
                        }
                        pk_val = data.pop(pk_field)
                        model.objects.using(alias).update_or_create(**{pk_field: pk_val}, defaults=data)
                except Exception:
                    mark_db_unhealthy(alias)
        finally:
            _set_mirroring(False)

    transaction.on_commit(_run)


def connect_mirror_signals():
    if not settings.KNK_DB_MIRROR_WRITES:
        return

    def on_save(sender, instance, **kwargs):
        _mirror_instance(instance)

    def on_delete(sender, instance, **kwargs):
        _mirror_instance(instance, delete=True)

    post_save.connect(on_save, weak=False)
    post_delete.connect(on_delete, weak=False)
