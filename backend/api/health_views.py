from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from django.conf import settings

from knk.db_health import all_db_status, databases_self_check, healthy_aliases


class DatabaseHealthView(APIView):
    """GET /api/health/db/ — status of primary + replica databases."""

    permission_classes = [AllowAny]

    def get(self, request):
        aliases = settings.KNK_DB_ALIASES
        status = all_db_status(aliases)
        healthy = healthy_aliases(aliases)
        return Response(
            {
                "ok": bool(healthy),
                "mirror_writes": settings.KNK_DB_MIRROR_WRITES,
                "healthy_count": len(healthy),
                "databases": status,
            }
        )


class DatabaseHealthSelfCheckView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        try:
            databases_self_check(settings.KNK_DB_ALIASES)
            return Response({"ok": True})
        except RuntimeError as exc:
            return Response({"ok": False, "detail": str(exc)}, status=503)
