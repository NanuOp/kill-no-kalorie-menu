"""Save branch hero images into Next.js public/ for same-origin serving."""

from __future__ import annotations

import io
import time
from pathlib import Path

from django.conf import settings
from PIL import Image

ALLOWED_EXT = {".jpg", ".jpeg", ".png", ".webp"}
MAX_BYTES = 5 * 1024 * 1024


def save_branch_hero(branch, uploaded_file) -> str:
    ext = Path(uploaded_file.name or "").suffix.lower()
    if ext not in ALLOWED_EXT:
        raise ValueError("Use JPG, PNG, or WebP.")
    if uploaded_file.size > MAX_BYTES:
        raise ValueError("Image must be under 5 MB.")

    slug = branch.slug.strip().lower()
    dest_dir = Path(settings.REPO_ROOT) / "public" / "menu" / "branches"
    dest_dir.mkdir(parents=True, exist_ok=True)

    for old in dest_dir.glob(f"{slug}.*"):
        old.unlink(missing_ok=True)

    raw = uploaded_file.read()
    with Image.open(io.BytesIO(raw)) as im:
        if im.mode in ("RGBA", "LA", "P"):
            im = im.convert("RGBA")
        elif im.mode != "RGB":
            im = im.convert("RGB")
        dest = dest_dir / f"{slug}.webp"
        im.save(dest, "WEBP", quality=82, method=4)

    url = f"/menu/branches/{slug}.webp?v={int(time.time())}"
    branch.hero_image = url
    branch.save(update_fields=["hero_image"])
    return url
