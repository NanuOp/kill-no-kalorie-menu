from __future__ import annotations

from django.db.models import Count, Q, Sum
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminRole, IsStaffRole
from accounts.serializers import UserSerializer
from api.models import (
    Branch,
    Cart,
    FAQ,
    MenuItem,
    Order,
    OrderLine,
    Payment,
    QuestSettings,
    Review,
    StaffNotification,
)
from api.pagination import StandardPagination
from api.platform_serializers import (
    AdminStaffBranchesSerializer,
    AdminStaffCreateSerializer,
    BranchWriteSerializer,
    CheckoutSerializer,
    PaymentConfirmSerializer,
    PaymentHistorySerializer,
    RefundRequestSerializer,
    StaffOrderSerializer,
    StaffStatusSerializer,
    serialize_quest_settings,
)
from api.services.order_flow import checkout_order
from api.services.payments import complete_refund, request_refund


class CheckoutView(APIView):
    """POST /api/checkout/ — server-side order creation."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        ser = CheckoutSerializer(data=request.data, context={"request": request})
        ser.is_valid(raise_exception=True)
        data = ser.validated_data
        try:
            order, payment = checkout_order(
                branch=data["branch_obj"],
                customer_name=data["customer_name"],
                customer_phone=data["customer_phone"],
                notes=data.get("notes", ""),
                lines=data["lines"],
                customer=request.user,
            )
        except ValueError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        from api.serializers import OrderSerializer

        return Response(
            {
                "order": OrderSerializer(order).data,
                "payment": {
                    "transaction_id": payment.transaction_id,
                    "amount": payment.amount,
                    "amount_paise": payment.amount * 100,
                },
                "order_number": f"KNK-{order.id}",
            },
            status=status.HTTP_201_CREATED,
        )


class GlobalSearchView(APIView):
    """GET /api/search/global/ — search across branches, items, categories."""

    permission_classes = [AllowAny]

    def get(self, request):
        q = request.query_params.get("q", "").strip()
        if len(q) < 2:
            return Response({"detail": "Query must be at least 2 characters."}, status=400)
        items = MenuItem.objects.filter(is_available=True).select_related("category__branch").filter(
            Q(name__icontains=q) | Q(description__icontains=q)
        )[:20]
        from api.serializers import MenuItemSerializer

        return Response(
            {
                "q": q,
                "count": items.count(),
                "results": MenuItemSerializer(items, many=True, context={"request": request}).data,
            }
        )


class CustomerDashboardView(APIView):
    """GET /api/customer/dashboard/ — customer order summary."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        total_orders = Order.objects.filter(customer=user).count()
        recent = Order.objects.filter(customer=user).order_by("-created_at")[:5]
        from api.serializers import OrderSerializer

        return Response(
            {
                "total_orders": total_orders,
                "recent_orders": OrderSerializer(recent, many=True).data,
            }
        )


class CustomerOrdersView(APIView):
    """GET /api/customer/orders/ — list customer orders."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        from api.serializers import OrderSerializer
        orders = Order.objects.filter(customer=request.user).order_by("-created_at")
        paginator = StandardPagination()
        page = paginator.paginate_queryset(orders, request)
        return paginator.get_paginated_response(
            OrderSerializer(page, many=True).data if page else []
        )


class StaffOrderQueuesView(APIView):
    """GET /api/staff/queues/ — pending/preparing orders by branch."""

    permission_classes = [IsAuthenticated, IsStaffRole]

    def get(self, request):
        user = request.user
        branches = user.branches.all() if hasattr(user, "branches") else Branch.objects.none()
        statuses = ["pending", "payment_verified", "preparing"]
        orders = Order.objects.filter(status__in=statuses).select_related("branch").filter(
            branch__in=branches
        ).order_by("status", "-created_at")
        return Response(
            {
                "pending": orders.filter(status="pending").count(),
                "preparing": orders.filter(status="preparing").count(),
                "orders": StaffOrderSerializer(orders, many=True).data,
            }
        )


class StaffOrderStatusView(APIView):
    """PATCH /api/staff/orders/<order_id>/status/ — update order status."""

    permission_classes = [IsAuthenticated, IsStaffRole]

    def patch(self, request, order_id: int):
        user = request.user
        branches = user.branches.all() if hasattr(user, "branches") else Branch.objects.none()
        try:
            order = Order.objects.select_related("branch").get(pk=order_id, branch__in=branches)
        except Order.DoesNotExist:
            return Response({"detail": "Order not found."}, status=404)
        ser = StaffStatusSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        new_status = ser.validated_data["status"]
        valid_transitions = {
            "pending": ["confirmed", "preparing", "cancelled"],
            "payment_verified": ["preparing"],
            "preparing": ["ready"],
            "ready": ["completed", "delivered", "cancelled"],
        }
        if new_status not in valid_transitions.get(order.status, []):
            return Response(
                {"detail": f"Cannot transition from {order.status} to {new_status}."},
                status=400,
            )
        order.status = new_status
        order.save(update_fields=["status", "updated_at"])
        # Create staff notification
        if new_status in ("ready", "completed"):
            StaffNotification.objects.create(
                message=f"Order #{order_id} is {new_status}",
                branch=order.branch,
                order=order,
            )
        return Response(StaffOrderSerializer(order).data)


class StaffNotificationsView(APIView):
    """GET /api/staff/notifications/ — list staff notifications."""

    permission_classes = [IsAuthenticated, IsStaffRole]

    def get(self, request):
        user = request.user
        branches = user.branches.all() if hasattr(user, "branches") else Branch.objects.none()
        notifications = StaffNotification.objects.filter(branch__in=branches).order_by("-created_at")[:50]
        return Response(
            {
                "notifications": [
                    {
                        "id": n.pk,
                        "message": n.message,
                        "is_read": n.is_read,
                        "created_at": n.created_at.isoformat(),
                    }
                    for n in notifications
                ],
                "unread_count": StaffNotification.objects.filter(
                    branch__in=branches, is_read=False
                ).count(),
            }
        )


class StaffNotificationReadView(APIView):
    """PATCH /api/staff/notifications/<id>/read/ — mark notification as read."""

    permission_classes = [IsAuthenticated, IsStaffRole]

    def patch(self, request, notification_id: int):
        user = request.user
        branches = user.branches.all() if hasattr(user, "branches") else Branch.objects.none()
        try:
            notif = StaffNotification.objects.get(pk=notification_id, branch__in=branches)
        except StaffNotification.DoesNotExist:
            return Response({"detail": "Notification not found."}, status=404)
        notif.is_read = True
        notif.save(update_fields=["is_read"])
        return Response({"ok": True})


class AdminAnalyticsView(APIView):
    """GET /api/admin/analytics/ — admin analytics dashboard."""

    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        from api.services.admin_analytics import get_analytics

        return Response(get_analytics())


class AdminOrdersView(APIView):
    """GET /api/admin/orders/ — list all orders."""

    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        orders = Order.objects.select_related("branch").order_by("-created_at")
        from api.serializers import OrderSerializer
        paginator = StandardPagination()
        page = paginator.paginate_queryset(orders, request)
        return paginator.get_paginated_response(
            OrderSerializer(page, many=True).data if page else []
        )


class AdminBranchWriteView(APIView):
    """POST/PATCH /api/admin/branches/ and /api/admin/branches/<slug>/."""

    permission_classes = [IsAuthenticated, IsAdminRole]

    def post(self, request):
        ser = BranchWriteSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        branch = Branch.objects.create(**ser.validated_data)
        return Response(BranchWriteSerializer(branch).data, status=status.HTTP_201_CREATED)

    def patch(self, request, slug: str):
        try:
            branch = Branch.objects.get(slug=slug)
        except Branch.DoesNotExist:
            return Response({"detail": "Branch not found."}, status=404)
        ser = BranchWriteSerializer(branch, data=request.data, partial=True)
        ser.is_valid(raise_exception=True)
        branch = ser.save()
        return Response(BranchWriteSerializer(branch).data)


class AdminBranchHeroView(APIView):
    """POST /api/admin/branches/<slug>/hero-image/ — update branch hero image."""

    permission_classes = [IsAuthenticated, IsAdminRole]

    def post(self, request, slug: str):
        try:
            branch = Branch.objects.get(slug=slug)
        except Branch.DoesNotExist:
            return Response({"detail": "Branch not found."}, status=404)
        image = request.FILES.get("image")
        if not image:
            return Response({"detail": "Image is required."}, status=400)
        branch.hero_image = image.name
        branch.save(update_fields=["hero_image", "updated_at"])
        return Response({"ok": True, "hero_image": branch.hero_image})


class AdminMenuSyncView(APIView):
    """POST /api/admin/branches/<slug>/sync-menu/ — sync branch menu."""

    permission_classes = [IsAuthenticated, IsAdminRole]

    def post(self, request, slug: str):
        from api.services.menu_sync import sync_branch_menu_file

        try:
            branch = Branch.objects.get(slug=slug)
        except Branch.DoesNotExist:
            return Response({"detail": "Branch not found."}, status=404)
        try:
            result = sync_branch_menu_file(branch)
            return Response(result)
        except FileNotFoundError as exc:
            return Response({"detail": str(exc)}, status=404)
        except ValueError as exc:
            return Response({"detail": str(exc)}, status=400)


class AdminQuestSettingsView(APIView):
    """GET/PUT /api/admin/quest-settings/ — manage quest settings."""

    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        settings_obj = QuestSettings.objects.first()
        return Response(serialize_quest_settings(settings_obj or QuestSettings()))

    def put(self, request):
        settings_obj, _ = QuestSettings.objects.get_or_create(
            id=1, defaults=request.data
        )
        for key, value in request.data.items():
            setattr(settings_obj, key, value)
        settings_obj.save()
        return Response(serialize_quest_settings(settings_obj))


class AdminStaffListView(APIView):
    """GET /api/admin/staff/ — list staff users."""

    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        from django.contrib.auth import get_user_model

        User = get_user_model()
        staff = User.objects.filter(role=User.Role.STAFF).order_by("-date_joined")
        return Response(UserSerializer(staff, many=True).data)


class AdminStaffDetailView(APIView):
    """GET/PUT/PATCH /api/admin/staff/<user_id>/ — manage staff user."""

    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request, user_id: int):
        from django.contrib.auth import get_user_model

        User = get_user_model()
        try:
            user = User.objects.get(pk=user_id, role=User.Role.STAFF)
        except User.DoesNotExist:
            return Response({"detail": "Staff user not found."}, status=404)
        return Response(UserSerializer(user).data)

    def patch(self, request, user_id: int):
        from django.contrib.auth import get_user_model

        User = get_user_model()
        try:
            user = User.objects.get(pk=user_id, role=User.Role.STAFF)
        except User.DoesNotExist:
            return Response({"detail": "Staff user not found."}, status=404)

        if "password" in request.data:
            user.set_password(request.data["password"])
        if "branches" in request.data:
            branches_data = request.data.pop("branches")
            branches = Branch.objects.filter(slug__in=branches_data)
            if branches.count() != len(branches_data):
                return Response(
                    {"detail": "One or more branches not found."},
                    status=400,
                )
            user.branches.set(branches)
        for key, value in request.data.items():
            if key not in ("password", "branches"):
                setattr(user, key, value)
        user.save()
        return Response(UserSerializer(user).data)


class InvoiceDownloadView(APIView):
    """GET /api/invoices/order/<order_id>/ — download invoice PDF."""

    permission_classes = [AllowAny]

    def get(self, request, order_id: int):
        from api.services.payments import issue_invoice

        try:
            order = Order.objects.select_related("branch").get(pk=order_id)
        except Order.DoesNotExist:
            return Response({"detail": "Order not found."}, status=404)

        invoice = issue_invoice(order)
        if not invoice.pdf_path:
            return Response({"detail": "Invoice not yet generated."}, status=404)

        from django.http import FileResponse
        from django.conf import settings as django_settings
        import os as _os

        full_path = _os.path.join(django_settings.MEDIA_ROOT, invoice.pdf_path.lstrip("/"))
        if not _os.path.exists(full_path):
            return Response({"detail": "Invoice file not found."}, status=404)

        return FileResponse(open(full_path, "rb"), content_type="application/pdf")


class PaymentConfirmView(APIView):
    """POST /api/payments/confirm/ — server-side payment confirmation."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = PaymentConfirmSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        payment = serializer.validated_data["payment"]
        from api.services.order_flow import confirm_payment as do_confirm

        order = do_confirm(payment)
        return Response({"ok": True, "order_id": order.pk})


class PaymentHistoryView(APIView):
    """GET /api/payments/history/ — list of user payments."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        payments = Payment.objects.filter(
            order__customer=request.user
        ).select_related("order", "order__branch").order_by("-created_at")
        return Response(PaymentHistorySerializer(payments, many=True).data)


class RefundCreateView(APIView):
    """POST /api/payments/refund/ — request a refund."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        from api.platform_serializers import RefundRequestSerializer

        rs = RefundRequestSerializer(data=request.data, context={"user": request.user})
        rs.is_valid(raise_exception=True)
        payment = rs.validated_data["payment"]
        amount = rs.validated_data.get("amount", payment.amount)
        reason = rs.validated_data.get("reason", "")
        refund = request_refund(payment, amount, reason)
        return Response(
            {"ok": True, "refund_id": refund.pk, "status": refund.status},
            status=status.HTTP_201_CREATED,
        )
