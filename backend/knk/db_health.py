"""Ping databases and cache health for failover routing."""

from __future__ import annotations

import threading
import time
from typing import Iterable

from django.db import connections
from django.db.utils import DatabaseError, OperationalError

_lock = threading.Lock()
_health: dict[str, tuple[bool, float]] = {}
_read_aliases: list[str] = []
_read_index = 0
TTL_SECONDS = 10


def _now() -> float:
    return time.monotonic()


def ping_db(alias: str) -> bool:
    try:
        conn = connections[alias]
        conn.ensure_connection()
        with conn.cursor() as cur:
            cur.execute("SELECT 1")
            cur.fetchone()
        return True
    except (OperationalError, DatabaseError, Exception):
        return False


def is_db_healthy(alias: str) -> bool:
    with _lock:
        cached = _health.get(alias)
        if cached and _now() - cached[1] < TTL_SECONDS:
            return cached[0]
    ok = ping_db(alias)
    with _lock:
        _health[alias] = (ok, _now())
    return ok


def mark_db_unhealthy(alias: str) -> None:
    with _lock:
        _health[alias] = (False, _now())


def healthy_aliases(aliases: Iterable[str]) -> list[str]:
    return [a for a in aliases if is_db_healthy(a)]


def pick_read_db(aliases: list[str]) -> str:
    global _read_index, _read_aliases
    healthy = healthy_aliases(aliases)
    if not healthy:
        return aliases[0]
    with _lock:
        if healthy != _read_aliases:
            _read_aliases = healthy
            _read_index = 0
        alias = _read_aliases[_read_index % len(_read_aliases)]
        _read_index += 1
        return alias


def pick_write_db(write_order: list[str]) -> str:
    for alias in write_order:
        if is_db_healthy(alias):
            return alias
    return write_order[0]


def all_db_status(aliases: list[str]) -> dict[str, dict]:
    out: dict[str, dict] = {}
    for alias in aliases:
        ok = is_db_healthy(alias)
        out[alias] = {"healthy": ok, "role": "primary" if alias == "default" else "replica"}
    return out


def databases_self_check(aliases: list[str]) -> None:
    if not healthy_aliases(aliases):
        raise RuntimeError("no healthy database connections")
