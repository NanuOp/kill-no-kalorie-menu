"""Generic admin portal — mirrors django.contrib.admin registry."""

from __future__ import annotations

import json
from datetime import date, datetime, time
from decimal import Decimal

from django.apps import apps
from django.contrib import admin
from django.contrib.auth import get_user_model
from django.core.exceptions import FieldDoesNotExist
from django.db import models
from django.db.models import Q
from django.forms.models import model_to_dict

PORTAL_APPS = ("api", "accounts")


class AdminPortalError(Exception):
    pass


def _is_admin(user) -> bool:
    User = get_user_model()
    return bool(user and user.is_authenticated and (user.is_superuser or user.role == User.Role.ADMIN))


def _model(app_label: str, model_name: str):
    try:
        return apps.get_model(app_label, model_name)
    except LookupError as exc:
        raise AdminPortalError("Unknown model.") from exc


def _model_admin(model):
    ma = admin.site._registry.get(model)
    if not ma:
        raise AdminPortalError("Model is not registered in Django admin.")
    return ma


def _perms(user, model) -> dict[str, bool]:
    if _is_admin(user):
        return {"view": True, "add": True, "change": True, "delete": True}
    opts = model._meta
    return {
        "view": user.has_perm(f"{opts.app_label}.view_{opts.model_name}"),
        "add": user.has_perm(f"{opts.app_label}.add_{opts.model_name}"),
        "change": user.has_perm(f"{opts.app_label}.change_{opts.model_name}"),
        "delete": user.has_perm(f"{opts.app_label}.delete_{opts.model_name}"),
    }


def _require_perm(user, model, action: str) -> None:
    if not _perms(user, model)[action]:
        raise AdminPortalError(f"No permission to {action} this model.")


def registry(user) -> list[dict]:
    out = []
    for app_label in PORTAL_APPS:
        app_config = apps.get_app_config(app_label)
        models_out = []
        for model in app_config.get_models():
            if model not in admin.site._registry:
                continue
            ma = admin.site._registry[model]
            perms = _perms(user, model)
            if not any(perms.values()):
                continue
            models_out.append(
                {
                    "app_label": app_label,
                    "model": model._meta.model_name,
                    "name": model._meta.verbose_name_plural.title(),
                    "permissions": perms,
                    "list_display": list(ma.list_display or ("__str__",)),
                }
            )
        if models_out:
            out.append({"app_label": app_label, "name": app_config.verbose_name.title(), "models": models_out})
    return out


def _serialize_value(value):
    if value is None:
        return None
    if isinstance(value, models.Model):
        return {"id": value.pk, "display": str(value)}
    if isinstance(value, (datetime, date, time)):
        return value.isoformat()
    if isinstance(value, Decimal):
        return float(value)
    if isinstance(value, (list, dict)):
        return value
    return value


def _list_value(obj, field_name: str):
    ma = admin.site._registry.get(obj.__class__)
    if ma and hasattr(ma, field_name):
        fn = getattr(ma, field_name)
        if callable(fn):
            return _serialize_value(fn(obj))
    try:
        return _serialize_value(getattr(obj, field_name))
    except AttributeError:
        return None


def list_rows(user, app_label: str, model_name: str, *, q: str = "", limit: int = 100) -> dict:
    model = _model(app_label, model_name)
    _require_perm(user, model, "view")
    ma = _model_admin(model)
    qs = ma.get_queryset(type("R", (), {"user": user})())
    if q and getattr(ma, "search_fields", None):
        cond = Q()
        for field in ma.search_fields:
            cond |= Q(**{f"{field}__icontains": q})
        qs = qs.filter(cond)
    rows = []
    display = list(ma.list_display or ("__str__",))
    for obj in qs[:limit]:
        row = {"id": obj.pk, "__str__": str(obj)}
        for name in display:
            row[name] = _list_value(obj, name)
        rows.append(row)
    return {"count": qs.count(), "results": rows, "list_display": display, "permissions": _perms(user, model)}


def field_meta(user, app_label: str, model_name: str) -> dict:
    model = _model(app_label, model_name)
    _require_perm(user, model, "view")
    ma = _model_admin(model)
    readonly = set(getattr(ma, "readonly_fields", ()) or ())
    fields = []
    skip_user = model_name == "user" and app_label == "accounts"
    skip_names = {"password", "last_login", "groups", "user_permissions"} if skip_user else set()
    for f in list(model._meta.local_fields) + list(model._meta.local_many_to_many):
        if f.name in skip_names:
            continue
        if isinstance(f, models.ManyToManyField):
            fields.append(
                {
                    "name": f.name,
                    "type": "ManyToMany",
                    "required": False,
                    "readonly": f.name in readonly,
                    "related": f.related_model._meta.label_lower.replace(".", "/"),
                }
            )
            continue
        if isinstance(f, models.AutoField):
            continue
        choices_raw = getattr(f, "choices", None) or []
        entry = {
            "name": f.name,
            "type": f.get_internal_type(),
            "required": not f.blank and not f.null and not getattr(f, "auto_created", False),
            "readonly": f.name in readonly or getattr(f, "auto_now", False) or getattr(f, "auto_now_add", False),
            "choices": [{"value": c[0], "label": str(c[1])} for c in choices_raw] or None,
        }
        if isinstance(f, (models.ForeignKey, models.OneToOneField)):
            entry["related"] = f.related_model._meta.label_lower.replace(".", "/")
        fields.append(entry)
    return {"fields": fields, "permissions": _perms(user, model)}


def _branch_m2m_ids(raw) -> list[int]:
    from api.models import Branch

    items = [x for x in (raw or []) if x is not None and x != ""]
    if not items:
        return []
    if isinstance(items[0], str):
        return list(Branch.objects.filter(slug__in=items).values_list("pk", flat=True))
    return [int(x) for x in items]


def _coerce_field(model, name: str, raw):
    field = model._meta.get_field(name)
    if isinstance(field, models.ForeignKey):
        if raw in (None, ""):
            return None
        return field.related_model.objects.get(pk=int(raw))
    if isinstance(field, models.ManyToManyField):
        if field.related_model and field.related_model.__name__ == "Branch":
            return _branch_m2m_ids(raw)
        items = [x for x in (raw or []) if x is not None and x != ""]
        return [int(x) for x in items]
    if isinstance(field, models.JSONField):
        if isinstance(raw, str):
            return json.loads(raw) if raw else field.get_default()
        return raw
    if isinstance(field, models.BooleanField):
        if isinstance(raw, bool):
            return raw
        return str(raw).lower() in ("1", "true", "yes", "on")
    if raw in (None, ""):
        if getattr(field, "null", False):
            return None
        # ponytail: blank CharFields must save "" not NULL (SQLite NOT NULL on first_name, etc.)
        if getattr(field, "blank", False) and field.get_internal_type() in (
            "CharField",
            "TextField",
            "EmailField",
            "SlugField",
            "URLField",
        ):
            return ""
    return raw


def _safe_setattr(obj, field, value) -> None:
    if value is None and not getattr(field, "null", False):
        if getattr(field, "blank", False) and field.get_internal_type() in (
            "CharField",
            "TextField",
            "EmailField",
            "SlugField",
            "URLField",
        ):
            value = ""
        else:
            return
    setattr(obj, field.name, value)


def get_row(user, app_label: str, model_name: str, pk: int) -> dict:
    model = _model(app_label, model_name)
    _require_perm(user, model, "view")
    obj = model.objects.get(pk=pk)
    data = {"id": obj.pk, "__str__": str(obj)}
    for f in list(model._meta.local_fields) + list(model._meta.local_many_to_many):
        if isinstance(f, models.ManyToManyField):
            if f.name == "branches" and f.related_model and f.related_model.__name__ == "Branch":
                data[f.name] = list(obj.__getattribute__(f.name).values_list("slug", flat=True))
            else:
                data[f.name] = list(obj.__getattribute__(f.name).values_list("pk", flat=True))
        elif isinstance(f, models.ForeignKey):
            rel = getattr(obj, f.name, None)
            data[f.name] = rel.pk if rel else None
        elif f.concrete and not isinstance(f, models.AutoField):
            data[f.name] = _serialize_value(getattr(obj, f.name, None))
    data["permissions"] = _perms(user, model)
    return data


def create_row(user, app_label: str, model_name: str, payload: dict) -> dict:
    model = _model(app_label, model_name)
    _require_perm(user, model, "add")
    m2m: dict = {}
    values: dict = {}
    data = dict(payload)
    password = data.pop("password", None)
    for key, raw in data.items():
        if key in ("id", "permissions"):
            continue
        try:
            field = model._meta.get_field(key)
        except FieldDoesNotExist:
            continue
        if isinstance(field, models.ManyToManyField):
            m2m[key] = _coerce_field(model, key, raw)
        elif key == "password" and model_name == "user":
            password = raw
        else:
            values[key] = _coerce_field(model, key, raw)
    obj = model(**values)
    if password and hasattr(obj, "set_password"):
        obj.set_password(password)
    obj.save()
    for name, ids in m2m.items():
        getattr(obj, name).set(ids)
    return get_row(user, app_label, model_name, obj.pk)


def update_row(user, app_label: str, model_name: str, pk: int, payload: dict) -> dict:
    model = _model(app_label, model_name)
    _require_perm(user, model, "change")
    obj = model.objects.get(pk=pk)
    m2m = {}
    for key, raw in payload.items():
        if key in ("id", "permissions"):
            continue
        try:
            field = model._meta.get_field(key)
        except FieldDoesNotExist:
            continue
        if isinstance(field, models.ManyToManyField):
            m2m[key] = _coerce_field(model, key, raw)
        elif key == "password":
            if raw:
                obj.set_password(raw)
        elif key == "date_joined" and raw in (None, ""):
            continue
        else:
            _safe_setattr(obj, field, _coerce_field(model, key, raw))
    obj.save()
    for name, ids in m2m.items():
        getattr(obj, name).set(ids)
    return get_row(user, app_label, model_name, pk)


def delete_row(user, app_label: str, model_name: str, pk: int) -> None:
    model = _model(app_label, model_name)
    _require_perm(user, model, "delete")
    model.objects.filter(pk=pk).delete()
