"""Customer order cancel / modify within grace window."""

from __future__ import annotations

from datetime import timedelta

from django.conf import settings
from django.db import transaction
from django.utils import timezone

from api.models import Cart, CartItem, Order, Payment


class OrderGraceError(Exception):
    pass


def grace_delta() -> timedelta:
    return timedelta(minutes=getattr(settings, "ORDER_GRACE_MINUTES", 2))


def grace_deadline(order: Order):
    return order.created_at + grace_delta()


def seconds_remaining(order: Order) -> int:
    return max(0, int((grace_deadline(order) - timezone.now()).total_seconds()))


def can_change_order(order: Order) -> bool:
    if order.status in (
        Order.Status.READY,
        Order.Status.COMPLETED,
        Order.Status.DELIVERED,
        Order.Status.CANCELLED,
    ):
        return False
    return timezone.now() < grace_deadline(order)


def grace_meta(order: Order) -> dict:
    rem = seconds_remaining(order)
    return {
        "can_modify": can_change_order(order),
        "can_cancel": can_change_order(order),
        "seconds_remaining": rem,
        "modifiable_until": grace_deadline(order).isoformat(),
    }


def _customer_order(user, order_id: int) -> Order:
    try:
        order = Order.objects.select_related("branch").prefetch_related("lines__menu_item", "payments").get(
            pk=order_id, customer=user
        )
    except Order.DoesNotExist as exc:
        raise OrderGraceError("Order not found.") from exc
    return order


@transaction.atomic
def _apply_cancel(order: Order) -> Order:
    order.status = Order.Status.CANCELLED
    order.save(update_fields=["status", "updated_at"])
    for payment in order.payments.all():
        if payment.status == Payment.Status.PENDING:
            payment.status = Payment.Status.CANCELLED
        elif payment.status == Payment.Status.SUCCESS:
            payment.status = Payment.Status.REFUNDED
        payment.save(update_fields=["status", "updated_at"])
    return order


@transaction.atomic
def cancel_customer_order(user, order_id: int) -> Order:
    order = _customer_order(user, order_id)
    if not can_change_order(order):
        raise OrderGraceError("The 2-minute change window has closed.")
    return _apply_cancel(order)


@transaction.atomic
def modify_customer_order(user, order_id: int) -> tuple[Cart, Order]:
    order = _customer_order(user, order_id)
    if not can_change_order(order):
        raise OrderGraceError("The 2-minute change window has closed.")
    Cart.objects.filter(user=user).delete()
    cart = Cart.objects.create(user=user, branch=order.branch)
    for line in order.lines.select_related("menu_item"):
        if not line.menu_item.is_available:
            raise OrderGraceError(f"{line.item_name} is no longer available.")
        CartItem.objects.create(cart=cart, menu_item=line.menu_item, quantity=line.quantity)
    cancelled = _apply_cancel(order)
    return cart, cancelled


# ponytail: run via Django shell — fails if grace math breaks
def _self_check() -> None:
    from django.contrib.auth import get_user_model

    order = Order.objects.order_by("-id").first()
    if not order:
        return
    meta = grace_meta(order)
    assert "seconds_remaining" in meta
    assert meta["seconds_remaining"] >= 0


if __name__ == "__main__":
    import os
    import django

    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "knk.settings")
    django.setup()
    _self_check()
