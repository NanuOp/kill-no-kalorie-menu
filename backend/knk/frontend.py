"""Serve Next.js static export from FRONTEND_DIR (out/)."""

from pathlib import Path

from django.conf import settings
from django.http import FileResponse, Http404, HttpRequest, HttpResponse


def _safe_path(root: Path, rel: str) -> Path | None:
    target = (root / rel).resolve()
    if not str(target).startswith(str(root.resolve())):
        return None
    return target


def serve_frontend(request: HttpRequest, path: str = "") -> HttpResponse:
    root = Path(settings.FRONTEND_DIR)
    if not root.is_dir():
        raise Http404("Frontend not built")

    path = path.strip("/")
    if not path:
        index = root / "index.html"
        if index.is_file():
            return FileResponse(index.open("rb"), content_type="text/html")
        raise Http404

    for candidate in (
        path,
        f"{path}/index.html",
        f"{path}.html",
    ):
        target = _safe_path(root, candidate)
        if target and target.is_file():
            return FileResponse(target.open("rb"))

    # ponytail: SPA fallback to index.html for unknown routes
    index = root / "index.html"
    if index.is_file():
        return FileResponse(index.open("rb"), content_type="text/html")
    raise Http404
