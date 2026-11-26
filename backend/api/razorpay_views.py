from __future__ import annotations

import os

from django.conf import settings
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from api.models import Order, Payment
from api.platform_serializers import PaymentConfirmSerializer, PaymentHistorySerializer
from api.services.payments import complete_refund, request_refund


class RazorpayCreateOrderView(APIView):
    """POST /api/create-order/ — create a Razorpay order."""

    permission_classes = [AllowAny]

    def post(self, request):
        amount = request.data.get("amount")
        currency = request.data.get("currency", "INR")
        if not amount:
            return Response({"detail": "amount is required."}, status=400)
        key_id = settings.RAZORPAY_KEY_ID
        if not key_id:
            return Response({"detail": "Razorpay not configured."}, status=500)
        return Response({"key_id": key_id, "currency": currency, "amount": int(amount)})


class RazorpayVerifyPaymentView(APIView):
    """POST /api/verify-payment/ — verify a Razorpay payment signature."""

    permission_classes = [AllowAny]

    def post(self, request):
        razorpay_order_id = request.data.get("razorpay_order_id")
        razorpay_payment_id = request.data.get("razorpay_payment_id")
        razorpay_signature = request.data.get("razorpay_signature")
        if not all([razorpay_order_id, razorpay_payment_id, razorpay_signature]):
            return Response({"detail": "Missing payment fields."}, status=400)

        key_secret = settings.RAZORPAY_KEY_SECRET
        if not key_secret:
            return Response({"detail": "Razorpay not configured."}, status=500)

        # Verify signature
        import hashlib
        body = f"{razorpay_order_id}|{razorpay_payment_id}"
        expected = hashlib.sha256(f"{body}\n{key_secret}".encode()).hexdigest()
        if expected != razorpay_signature:
            return Response({"detail": "Payment verification failed."}, status=400)

        # Mark payment as success
        try:
            payment = Payment.objects.get(transaction_id=razorpay_payment_id)
            payment.status = Payment.Status.SUCCESS
            payment.gateway_payment_id = razorpay_payment_id
            payment.paid_at = payment.created_at
            payment.save(update_fields=["status", "gateway_payment_id", "paid_at", "updated_at"])
            payment.order.status = Order.Status.PAYMENT_VERIFIED
            payment.order.save(update_fields=["status", "updated_at"])
        except Payment.DoesNotExist:
            return Response({"detail": "Payment not found."}, status=404)

        return Response({"ok": True, "transaction_id": razorpay_payment_id})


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
        serializer = PaymentConfirmSerializer  # reusing as base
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
