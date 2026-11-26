"""Order checkout, locking, idempotency."""

from __future__ import annotations

import uuid
from decimal import Decimal

from django.conf import settings
from django.db import transaction
from django.utils import timezone

from api.models import IdempotencyRecord, MenuItem, Order, OrderLine, Payment


def _price_order(branch, lines_in: list[dict]) -> tuple[list[dict], int, int, int]:
    ids = [line["menu_item_id"] for line in lines_in]
    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate menu items in order.")

    items = {
        item.id: item
        for item in MenuItem.objects.filter(
            id__in=ids,
            category__branch=branch,
            is_available=True,
        ).select_related("category")
    }
    if len(items) != len(ids):
        raise ValueError("One or more items are invalid or unavailable.")

    priced_lines = []
    subtotal = 0
    for line in lines_in:
        item = items[line["menu_item_id"]]
        if item.price is None:
            raise ValueError(f'"{item.name}" has no price.')
        unit = item.price
        total = unit * line["quantity"]
        subtotal += total
        priced_lines.append(
            {
                "menu_item": item,
                "item_name": item.name,
                "quantity": line["quantity"],
                "unit_price": unit,
                "line_total": total,
            }
        )

    gst_amount = 0
    if not branch.gst_included:
        gst_amount = round(subtotal * Decimal(str(settings.GST_RATE)))
    return priced_lines, subtotal, gst_amount, subtotal + gst_amount


def get_idempotent_response(key: str) -> dict | None:
    try:
        rec = IdempotencyRecord.objects.get(key=key)
        return {"status": rec.response_status, "body": rec.response_body}
    except IdempotencyRecord.DoesNotExist:
        return None


def store_idempotent_response(key: str, endpoint: str, user_id: int | None, status: int, body: dict) -> None:
    IdempotencyRecord.objects.create(
        key=key,
        endpoint=endpoint,
        user_id=user_id,
        response_status=status,
        response_body=body,
    )


@transaction.atomic
def checkout_order(
    *,
    branch,
    customer_name: str,
    customer_phone: str,
    lines: list[dict],
    notes: str = "",
    customer=None,
    idempotency_key: str | None = None,
) -> tuple[Order, Payment]:
    if idempotency_key:
        existing = Order.objects.filter(idempotency_key=idempotency_key).select_related("branch").first()
        if existing:
            payment = existing.payments.order_by("-created_at").first()
            if payment:
                return existing, payment

    priced_lines, subtotal, gst_amount, total = _price_order(branch, lines)

    order = Order.objects.create(
        branch=branch,
        customer=customer,
        customer_name=customer_name,
        customer_phone=customer_phone,
        notes=notes,
        subtotal=subtotal,
        gst_amount=gst_amount,
        total=total,
        idempotency_key=idempotency_key or None,
        locked_at=timezone.now(),
    )
    OrderLine.objects.bulk_create(
        [
            OrderLine(
                order=order,
                menu_item=line["menu_item"],
                item_name=line["item_name"],
                quantity=line["quantity"],
                unit_price=line["unit_price"],
                line_total=line["line_total"],
            )
            for line in priced_lines
        ]
    )

    payment = Payment.objects.create(
        order=order,
        transaction_id=f"txn_{uuid.uuid4().hex}",
        amount=total,
        idempotency_key=idempotency_key or f"pay_{uuid.uuid4().hex}",
    )
    return order, payment


@transaction.atomic
def confirm_payment(payment: Payment, gateway_payment_id: str = "") -> Order:
    payment = Payment.objects.select_for_update().get(pk=payment.pk)
    if payment.status == Payment.Status.SUCCESS:
        return payment.order

    order = Order.objects.select_for_update().get(pk=payment.order_id)
    if order.status != Order.Status.PENDING:
        return order

    payment.status = Payment.Status.SUCCESS
    payment.gateway_payment_id = gateway_payment_id or payment.gateway_payment_id
    payment.paid_at = timezone.now()
    payment.save(update_fields=["status", "gateway_payment_id", "paid_at", "updated_at"])

    order.status = Order.Status.PAYMENT_VERIFIED
    order.save(update_fields=["status", "updated_at"])
    return order
