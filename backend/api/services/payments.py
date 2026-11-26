"""Invoice + refund helpers."""

from __future__ import annotations

import uuid

from django.utils import timezone

from api.models import Invoice, Payment, Refund


def issue_invoice(order) -> Invoice:
    number = f"KNK-{order.branch.slug.upper()}-{order.pk:06d}"
    invoice, _ = Invoice.objects.get_or_create(
        order=order,
        defaults={"invoice_number": number},
    )
    return invoice


def request_refund(payment: Payment, amount: int, reason: str = "") -> Refund:
    if payment.status != Payment.Status.SUCCESS:
        raise ValueError("Only successful payments can be refunded.")
    return Refund.objects.create(payment=payment, amount=amount, reason=reason)


def complete_refund(refund: Refund) -> Refund:
    payment = refund.payment
    payment.status = Payment.Status.REFUNDED
    payment.save(update_fields=["status", "updated_at"])
    refund.status = Refund.Status.COMPLETED
    refund.processed_at = timezone.now()
    refund.gateway_refund_id = refund.gateway_refund_id or f"rf_{uuid.uuid4().hex[:12]}"
    refund.save(update_fields=["status", "processed_at", "gateway_refund_id"])
    payment.order.status = payment.order.Status.CANCELLED
    payment.order.save(update_fields=["status", "updated_at"])
    return refund
