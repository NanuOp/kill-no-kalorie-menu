from rest_framework import serializers

from api.models import Branch, Order, Payment
from api.serializers import OrderLineSerializer
from api.services.order_grace import grace_meta


class CheckoutSerializer(serializers.Serializer):
    branch = serializers.SlugField()
    customer_name = serializers.CharField(max_length=80)
    customer_phone = serializers.CharField(max_length=20)
    notes = serializers.CharField(required=False, allow_blank=True, default="")
    lines = serializers.ListField(child=serializers.DictField(), allow_empty=False)

    def validate(self, attrs):
        try:
            branch = Branch.objects.get(slug=attrs["branch"], is_active=True)
        except Branch.DoesNotExist as exc:
            raise serializers.ValidationError({"branch": "Unknown branch."}) from exc
        attrs["branch_obj"] = branch
        normalized = []
        for line in attrs["lines"]:
            normalized.append(
                {
                    "menu_item_id": int(line["menu_item_id"]),
                    "quantity": int(line["quantity"]),
                }
            )
        attrs["lines"] = normalized
        return attrs


class PaymentConfirmSerializer(serializers.Serializer):
    transaction_id = serializers.CharField(max_length=64)

    def validate(self, attrs):
        try:
            payment = Payment.objects.select_related("order").get(transaction_id=attrs["transaction_id"])
        except Payment.DoesNotExist as exc:
            raise serializers.ValidationError({"transaction_id": "Not found."}) from exc
        if payment.status == Payment.Status.SUCCESS:
            raise serializers.ValidationError({"transaction_id": "Already paid."})
        attrs["payment"] = payment
        return attrs


class PaymentHistorySerializer(serializers.ModelSerializer):
    branch = serializers.CharField(source="order.branch.slug", read_only=True)
    order_id = serializers.IntegerField(source="order.id", read_only=True)
    order_status = serializers.CharField(source="order.status", read_only=True)

    class Meta:
        model = Payment
        fields = (
            "transaction_id",
            "gateway",
            "gateway_payment_id",
            "amount",
            "status",
            "paid_at",
            "created_at",
            "branch",
            "order_id",
            "order_status",
        )


class RefundRequestSerializer(serializers.Serializer):
    transaction_id = serializers.CharField()
    amount = serializers.IntegerField(min_value=1)
    reason = serializers.CharField(required=False, allow_blank=True, default="")

    def validate(self, attrs):
        user = self.context["user"]
        try:
            payment = Payment.objects.select_related("order").get(transaction_id=attrs["transaction_id"])
        except Payment.DoesNotExist as exc:
            raise serializers.ValidationError({"transaction_id": "Not found."}) from exc
        if payment.order.customer_id != user.id:
            raise serializers.ValidationError({"transaction_id": "Not your payment."})
        attrs["payment"] = payment
        return attrs


class StaffOrderSerializer(serializers.ModelSerializer):
    branch = serializers.CharField(source="branch.slug", read_only=True)
    lines = OrderLineSerializer(many=True, read_only=True)
    can_modify = serializers.SerializerMethodField()
    can_cancel = serializers.SerializerMethodField()
    seconds_remaining = serializers.SerializerMethodField()
    modifiable_until = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = (
            "id",
            "branch",
            "customer_name",
            "customer_phone",
            "status",
            "total",
            "lines",
            "created_at",
            "updated_at",
            "can_modify",
            "can_cancel",
            "seconds_remaining",
            "modifiable_until",
        )

    def get_can_modify(self, obj: Order) -> bool:
        return grace_meta(obj)["can_modify"]

    def get_can_cancel(self, obj: Order) -> bool:
        return grace_meta(obj)["can_cancel"]

    def get_seconds_remaining(self, obj: Order) -> int:
        return grace_meta(obj)["seconds_remaining"]

    def get_modifiable_until(self, obj: Order) -> str:
        return grace_meta(obj)["modifiable_until"]


class StaffStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Order.Status.choices)


class BranchWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Branch
        fields = (
            "slug",
            "name",
            "region",
            "tagline",
            "rating",
            "review_count",
            "address",
            "hours",
            "phone_label",
            "phone_href",
            "price_range",
            "hero_image",
            "accent",
            "menu_pdf",
            "maps_query",
            "links",
            "gst_included",
            "menu_notes",
            "is_active",
        )

    def validate_slug(self, value: str) -> str:
        return value.strip().lower()


def _validate_branch_slugs(slugs: list[str]) -> list[str]:
    found = set(Branch.objects.filter(slug__in=slugs).values_list("slug", flat=True))
    missing = set(slugs) - found
    if missing:
        raise serializers.ValidationError(f"Unknown branches: {', '.join(sorted(missing))}")
    return slugs


class AdminStaffCreateSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(min_length=8, write_only=True)
    email = serializers.EmailField(required=False, allow_blank=True, default="")
    branches = serializers.ListField(child=serializers.SlugField(), min_length=1)

    def validate_username(self, value: str) -> str:
        from django.contrib.auth import get_user_model

        User = get_user_model()
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("This username is already taken.")
        return value

    def validate_branches(self, slugs: list[str]) -> list[str]:
        return _validate_branch_slugs(slugs)


class AdminStaffBranchesSerializer(serializers.Serializer):
    branches = serializers.ListField(child=serializers.SlugField(), allow_empty=True)

    def validate_branches(self, slugs: list[str]) -> list[str]:
        return _validate_branch_slugs(slugs)


def serialize_quest_settings(qs) -> dict:
    """Serialize QuestSettings to a plain dictionary."""
    return {
        "id": qs.id,
        "season_mode": qs.season_mode,
        "orders_use_calendar": qs.orders_use_calendar,
        "section_enabled": qs.section_enabled,
        "custom_headline": qs.custom_headline,
        "custom_subtext": qs.custom_subtext,
        "default_city_slug": qs.default_city_slug,
        "show_off_season_cards": qs.show_off_season_cards,
        "footer_tagline": qs.footer_tagline,
        "quest_01_label": qs.quest_01_label,
        "quest_02_label": qs.quest_02_label,
        "quest_03_heading": qs.quest_03_heading,
        "quest_03_label": qs.quest_03_label,
        "updated_at": qs.updated_at.isoformat() if qs.updated_at else None,
    }


def get_analytics() -> dict:
    from api.services.admin_analytics import build_admin_analytics

    return build_admin_analytics()
