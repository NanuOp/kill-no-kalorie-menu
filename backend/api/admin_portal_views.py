from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminRole
from api.services.admin_portal import (
    AdminPortalError,
    create_row,
    delete_row,
    field_meta,
    get_row,
    list_rows,
    registry,
    update_row,
)


class AdminRegistryView(APIView):
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        return Response(registry(request.user))


class AdminModelMetaView(APIView):
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request, app_label: str, model_name: str):
        try:
            return Response(field_meta(request.user, app_label, model_name))
        except AdminPortalError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class AdminModelListView(APIView):
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request, app_label: str, model_name: str):
        try:
            data = list_rows(
                request.user,
                app_label,
                model_name,
                q=request.query_params.get("q", "").strip(),
            )
            return Response(data)
        except AdminPortalError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

    def post(self, request, app_label: str, model_name: str):
        try:
            row = create_row(request.user, app_label, model_name, request.data)
            return Response(row, status=status.HTTP_201_CREATED)
        except AdminPortalError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class AdminModelDetailView(APIView):
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request, app_label: str, model_name: str, pk: int):
        try:
            return Response(get_row(request.user, app_label, model_name, pk))
        except AdminPortalError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception:
            return Response(status=status.HTTP_404_NOT_FOUND)

    def patch(self, request, app_label: str, model_name: str, pk: int):
        try:
            return Response(update_row(request.user, app_label, model_name, pk, request.data))
        except AdminPortalError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, app_label: str, model_name: str, pk: int):
        try:
            delete_row(request.user, app_label, model_name, pk)
            return Response(status=status.HTTP_204_NO_CONTENT)
        except AdminPortalError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
