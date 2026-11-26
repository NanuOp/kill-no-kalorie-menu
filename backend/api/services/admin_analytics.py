"""Admin analytics — revenue series, item popularity, peak hours."""

from __future__ import annotations

from datetime import timedelta

from django.db.models import Count, Sum
from django.db.models.functions import ExtractHour, ExtractWeekDay, TruncDate, TruncMonth
from django.utils import timezone

from api.models import Order, OrderLine, Payment, Refund

CANCELLED = [Order.Status.CANCELLED]


def _order_qs(since):
    return Order.objects.filter(created_at__gte=since).exclude(status__in=CANCELLED)


def _period_start(period: str):
    now = timezone.now()
    if period == "day":
        return now - timedelta(days=1)
    if period == "week":
        return now - timedelta(days=7)
    if period == "year":
        return now - timedelta(days=365)
    return now - timedelta(days=30)


def _revenue_series(period: str, since):
    qs = _order_qs(since)
    if period == "year":
        rows = (
            qs.annotate(bucket=TruncMonth("created_at"))
            .values("bucket")
            .annotate(revenue=Sum("total"), orders=Count("id"))
            .order_by("bucket")
        )
        return [
            {
                "label": r["bucket"].strftime("%b %Y") if r["bucket"] else "",
                "revenue": r["revenue"] or 0,
                "orders": r["orders"],
            }
            for r in rows
        ]
    trunc = TruncDate("created_at")
    rows = (
        qs.annotate(bucket=trunc)
        .values("bucket")
        .annotate(revenue=Sum("total"), orders=Count("id"))
        .order_by("bucket")
    )
    if period == "day":
        rows = (
            qs.annotate(hour=ExtractHour("created_at"))
            .values("hour")
            .annotate(revenue=Sum("total"), orders=Count("id"))
            .order_by("hour")
        )
        return [
            {"label": f"{int(r['hour']):02d}:00", "revenue": r["revenue"] or 0, "orders": r["orders"]}
            for r in rows
        ]
    return [
        {
            "label": r["bucket"].strftime("%d %b") if r["bucket"] else "",
            "revenue": r["revenue"] or 0,
            "orders": r["orders"],
        }
        for r in rows
    ]


def _item_rankings(since, limit=10):
    base = OrderLine.objects.filter(order__created_at__gte=since).exclude(
        order__status__in=CANCELLED
    )
    top = list(
        base.values("item_name")
        .annotate(quantity=Sum("quantity"), revenue=Sum("line_total"))
        .order_by("-quantity")[:limit]
    )
    least = list(
        base.values("item_name")
        .annotate(quantity=Sum("quantity"), revenue=Sum("line_total"))
        .order_by("quantity")[:limit]
    )
    return top, least


def _orders_by_hour(since):
    rows = (
        _order_qs(since)
        .annotate(hour=ExtractHour("created_at"))
        .values("hour")
        .annotate(orders=Count("id"))
        .order_by("hour")
    )
    by_hour = {int(r["hour"]): r["orders"] for r in rows}
    return [{"hour": h, "orders": by_hour.get(h, 0)} for h in range(24)]


def _orders_by_weekday(since):
    rows = (
        _order_qs(since)
        .annotate(dow=ExtractWeekDay("created_at"))
        .values("dow")
        .annotate(orders=Count("id"))
        .order_by("dow")
    )
    names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
    return [
        {"day": names[int(r["dow"]) - 1], "orders": r["orders"]}
        for r in rows
    ]


def build_admin_analytics(period: str = "month") -> dict:
    period = period if period in ("day", "week", "month", "year") else "month"
    since = _period_start(period)
    today = timezone.now().date()

    paid = Payment.objects.filter(status=Payment.Status.SUCCESS, paid_at__gte=since)
    revenue = paid.aggregate(total=Sum("amount"))["total"] or 0
    orders_qs = _order_qs(since).select_related("branch")
    orders_by_branch = list(
        orders_qs.values("branch__slug").annotate(count=Count("id"), revenue=Sum("total"))
    )
    recent = (
        Order.objects.select_related("branch")
        .prefetch_related("lines")
        .order_by("-created_at")[:12]
    )
    top_items, least_items = _item_rankings(since)
    hours = _orders_by_hour(since)
    peak_hour = max(hours, key=lambda x: x["orders"]) if any(h["orders"] for h in hours) else None
    slow_hour = min(
        (h for h in hours if h["orders"] > 0),
        key=lambda x: x["orders"],
        default=None,
    )

    from api.platform_serializers import StaffOrderSerializer

    return {
        "period": period,
        "period_days": {"day": 1, "week": 7, "month": 30, "year": 365}[period],
        "revenue": revenue,
        "successful_payments": paid.count(),
        "orders_total": orders_qs.count(),
        "orders_today": Order.objects.filter(created_at__date=today).exclude(status__in=CANCELLED).count(),
        "active_orders": Order.objects.exclude(
            status__in=[Order.Status.COMPLETED, Order.Status.DELIVERED, Order.Status.CANCELLED]
        ).count(),
        "orders_by_branch": orders_by_branch,
        "refunds_pending": Refund.objects.filter(status=Refund.Status.REQUESTED).count(),
        "revenue_series": _revenue_series(period, since),
        "top_items": top_items,
        "least_items": least_items,
        "orders_by_hour": hours,
        "orders_by_weekday": _orders_by_weekday(since),
        "peak_hour": peak_hour,
        "slow_hour": slow_hour,
        "recent_orders": StaffOrderSerializer(recent, many=True).data,
    }
