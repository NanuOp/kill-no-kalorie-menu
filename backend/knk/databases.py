"""Build Django DATABASES from DATABASE_URL (+ optional B/C replicas)."""

from __future__ import annotations

import os
import urllib.parse
from pathlib import Path


def _parse_postgres(url: str) -> dict:
    parsed = urllib.parse.urlparse(url)
    return {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": parsed.path.lstrip("/"),
        "USER": parsed.username or "",
        "PASSWORD": parsed.password or "",
        "HOST": parsed.hostname or "localhost",
        "PORT": str(parsed.port or 5432),
        "CONN_MAX_AGE": 60,
        "OPTIONS": {"connect_timeout": 5},
    }


def _sqlite(path: Path) -> dict:
    return {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": path,
    }


def build_databases(base_dir: Path) -> dict:
    primary = os.environ.get("DATABASE_URL", "").strip()
    url_b = os.environ.get("DATABASE_URL_B", "").strip()
    url_c = os.environ.get("DATABASE_URL_C", "").strip()
    failsafe_dev = os.environ.get("KNK_DB_FAILSAFE_DEV", "").lower() in {"1", "true", "yes"}

    if primary:
        databases = {"default": _parse_postgres(primary)}
        if url_b:
            databases["replica_b"] = _parse_postgres(url_b)
        if url_c:
            databases["replica_c"] = _parse_postgres(url_c)
        return databases

    databases = {"default": _sqlite(base_dir / "db.sqlite3")}
    if failsafe_dev:
        databases["replica_b"] = _sqlite(base_dir / "db_b.sqlite3")
        databases["replica_c"] = _sqlite(base_dir / "db_c.sqlite3")
    return databases


def db_aliases(databases: dict) -> list[str]:
    return list(databases.keys())
