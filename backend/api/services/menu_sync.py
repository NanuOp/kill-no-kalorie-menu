"""Sync parsed menu data into Branch categories/items."""

from __future__ import annotations

from pathlib import Path

from django.conf import settings
from django.db import transaction

from api.menu_md_parser import parse_menu_md
from api.menu_parser import parse_menu_ts
from api.models import Branch, MenuCategory, MenuItem


def _merge_seasonal(categories: list[dict]) -> list[dict]:
    seasonal_path = settings.REPO_ROOT / "data" / "menus" / "seasonal.ts"
    if not seasonal_path.exists():
        return categories
    seasonal = parse_menu_ts(seasonal_path).get("categories", [])
    names = {c["name"] for c in categories}
    extra = [c for c in seasonal if c["name"] not in names]
    return extra + categories


def _upsert_categories(branch: Branch, parsed: dict) -> int:
    categories = _merge_seasonal(parsed.get("categories", []))
    branch.gst_included = parsed.get("gstIncluded", branch.gst_included)
    branch.menu_notes = parsed.get("notes", [])
    branch.save(update_fields=["gst_included", "menu_notes", "updated_at"])

    item_count = 0
    for i, cat in enumerate(categories):
        category, _ = MenuCategory.objects.update_or_create(
            branch=branch,
            name=cat["name"],
            defaults={"note": cat.get("note") or "", "sort_order": i},
        )
        for j, item in enumerate(cat.get("items", [])):
            flags = item.get("flags", {})
            MenuItem.objects.update_or_create(
                category=category,
                name=item["name"],
                defaults={
                    "price": item.get("price"),
                    "description": item.get("desc", ""),
                    "season": item.get("season") or "",
                    "is_jain": flags.get("jain", False),
                    "is_spicy": flags.get("spicy", False),
                    "is_extreme_spicy": flags.get("extremeSpicy", False),
                    "is_must_try": flags.get("mustTry", False),
                    "is_available": True,
                    "sort_order": j,
                },
            )
            item_count += 1
    return item_count


@transaction.atomic
def sync_branch_menu_md(branch: Branch, markdown: str) -> dict:
    parsed = parse_menu_md(markdown)
    if not parsed["categories"]:
        raise ValueError("No categories found in markdown.")
    count = _upsert_categories(branch, parsed)
    return {"categories": len(parsed["categories"]), "items": count}


def sync_branch_menu_file(branch: Branch) -> dict:
    path = settings.REPO_ROOT / "data" / "menus" / f"{branch.slug}.md"
    if not path.exists():
        raise FileNotFoundError(f"No menu file at data/menus/{branch.slug}.md")
    return sync_branch_menu_md(branch, path.read_text(encoding="utf-8"))
