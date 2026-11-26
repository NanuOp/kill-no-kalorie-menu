import re
from pathlib import Path
from typing import Any


def _unescape(s: str) -> str:
    return s.replace('\\"', '"').replace("\\'", "'")


def _slice_balanced(text: str, start: int, open_c: str, close_c: str) -> str:
    depth = 0
    i = start
    while i < len(text):
        c = text[i]
        if c == open_c:
            depth += 1
        elif c == close_c:
            depth -= 1
            if depth == 0:
                return text[start : i + 1]
        i += 1
    return text[start:]


def _parse_string_field(block: str, field: str) -> str | None:
    m = re.search(rf'{field}:\s*"((?:\\.|[^"])*)"', block)
    if m:
        return _unescape(m.group(1))
    m = re.search(rf"{field}:\s*'((?:\\.|[^'])*)'", block)
    return _unescape(m.group(1)) if m else None


def _parse_item(block: str) -> dict[str, Any]:
    stripped = block.strip()
    shorthand = re.match(r'([SM])\(\s*"((?:\\.|[^"])*)"\s*,\s*(\d+)\s*\)', stripped)
    if shorthand:
        return {
            "name": _unescape(shorthand.group(2)),
            "price": int(shorthand.group(3)),
            "season": "strawberry" if shorthand.group(1) == "S" else "mango",
        }

    name = _parse_string_field(block, "name") or ""
    entry: dict[str, Any] = {"name": name}
    price_m = re.search(r"price:\s*(\d+)", block)
    if price_m:
        entry["price"] = int(price_m.group(1))
    desc = _parse_string_field(block, "desc")
    if desc:
        entry["desc"] = desc
    flags_m = re.search(r"flags:\s*\{([^}]*)\}", block)
    if flags_m:
        flags: dict[str, bool] = {}
        for key in ("jain", "spicy", "extremeSpicy", "mustTry"):
            if re.search(rf"{key}:\s*true", flags_m.group(1)):
                flags[key] = True
        if flags:
            entry["flags"] = flags
    season_m = re.search(r'season:\s*"(strawberry|mango)"', block)
    if season_m:
        entry["season"] = season_m.group(1)
    return entry


def _split_objects(array_body: str) -> list[str]:
    objs: list[str] = []
    i = 0
    while i < len(array_body):
        if array_body[i] == "{":
            obj = _slice_balanced(array_body, i, "{", "}")
            objs.append(obj)
            i += len(obj)
        elif i + 1 < len(array_body) and array_body[i] in "SM" and array_body[i + 1] == "(":
            inner = _slice_balanced(array_body, i + 1, "(", ")")
            objs.append(array_body[i] + inner)
            i += 1 + len(inner)
        else:
            i += 1
    return objs


def parse_menu_ts(path: Path) -> dict[str, Any]:
    text = path.read_text(encoding="utf-8")
    gst_included = "gstIncluded: true" in text

    notes: list[str] = []
    notes_m = re.search(r"notes:\s*\[", text)
    if notes_m:
        arr = _slice_balanced(text, notes_m.end() - 1, "[", "]")
        notes = [_unescape(m) for m in re.findall(r'"((?:\\.|[^"])*)"', arr)]

    categories: list[dict[str, Any]] = []
    cats_m = re.search(r"categories:\s*\[", text)
    if not cats_m:
        return {"gstIncluded": gst_included, "notes": notes, "categories": categories}

    cats_arr = _slice_balanced(text, cats_m.end() - 1, "[", "]")
    for cat_block in _split_objects(cats_arr):
        name = _parse_string_field(cat_block, "name")
        if not name:
            continue
        note = _parse_string_field(cat_block, "note")
        season_m = re.search(r'season:\s*"(strawberry|mango)"', cat_block)
        cat_entry: dict[str, Any] = {"name": name, "note": note, "items": []}
        if season_m:
            cat_entry["season"] = season_m.group(1)
        items_m = re.search(r"items:\s*\[", cat_block)
        items: list[dict[str, Any]] = []
        if items_m:
            items_arr = _slice_balanced(cat_block, items_m.end() - 1, "[", "]")
            for item_block in _split_objects(items_arr):
                item = _parse_item(item_block)
                if item["name"]:
                    items.append(item)
        cat_entry["items"] = items
        categories.append(cat_entry)

    return {"gstIncluded": gst_included, "notes": notes, "categories": categories}


if __name__ == "__main__":
    import json
    import sys

    for p in sys.argv[1:]:
        data = parse_menu_ts(Path(p))
        print(
            json.dumps(
                {
                    "file": p,
                    "categories": len(data["categories"]),
                    "items": sum(len(c["items"]) for c in data["categories"]),
                }
            )
        )
