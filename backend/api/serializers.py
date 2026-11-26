from decimal import Decimal

from django.conf import settings
from rest_framework import serializers

from api.services.order_grace import grace_meta

from .models import Branch, MenuCategory, MenuItem, Order, OrderLine, Reservation, Review


class BranchSerializer(serializers.ModelSerializer):
    phone = serializers.SerializerMethodField()
    specials = serializers.SerializerMethodField()

    class Meta:
        model = Branch
        fields = [
            "id",
            "slug",
            "name",
            "region",
            "tagline",
            "rating",
            "review_count",
            "address",
            "hours",
            "phone",
            "price_range",
            "hero_image",
            "accent",
            "menu_pdf",
            "maps_query",
            "links",
            "gst_included",
            "menu_notes",
            "specials",
            "is_active",
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if not self.context.get("include_admin"):
            data.pop("is_active", None)
        return data

    def get_phone(self, obj: Branch) -> dict[str, str] | None:
        if not obj.phone_label:
            return None
        return {"label": obj.phone_label, "href": obj.phone_href}

    def get_specials(self, obj: Branch) -> list[dict]:
        items = (
            MenuItem.objects.filter(
                category__branch=obj,
                is_available=True,
                is_must_try=True,
            )
            .select_related("category")[:6]
        )
        return MenuItemSerializer(items, many=True, context=self.context).data


class MenuItemSerializer(serializers.ModelSerializer):
    category = serializers.CharField(source="category.name", read_only=True)
    desc = serializers.CharField(source="description", read_only=True)
    flags = serializers.SerializerMethodField()
    branch = serializers.CharField(source="category.branch.slug", read_only=True)
    image = serializers.SerializerMethodField()

    class Meta:
        model = MenuItem
        fields = [
            "id",
            "branch",
            "category",
            "name",
            "price",
            "desc",
            "flags",
            "season",
            "is_available",
            "prep_minutes",
            "image",
        ]

    def get_image(self, obj: MenuItem) -> str:
        if not obj.image:
            return ""
        request = self.context.get("request")
        if request:
            return request.build_absolute_uri(obj.image.url)
        return obj.image.url

    def get_flags(self, obj: MenuItem) -> dict[str, bool]:
        return obj.flags


class MenuCategorySerializer(serializers.ModelSerializer):
    items = serializers.SerializerMethodField()

    class Meta:
        model = MenuCategory
        fields = ["name", "note", "items"]

    def get_items(self, obj: MenuCategory) -> list[dict]:
        qs = obj.items.all().order_by("sort_order", "id")
        return MenuItemSerializer(qs, many=True, context=self.context).data


class ReviewCreateSerializer(serializers.ModelSerializer):
    branch = serializers.SlugRelatedField(slug_field="slug", queryset=Branch.objects.filter(is_active=True))

    class Meta:
        model = Review
        fields = ["branch", "author_name", "rating", "text"]

    def validate_rating(self, value: int) -> int:
        if value < 1 or value > 5:
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return value


class ReviewSerializer(serializers.ModelSerializer):
    branch = serializers.CharField(source="branch.slug", read_only=True)

    class Meta:
        model = Review
        fields = ["id", "branch", "author_name", "rating", "text", "created_at"]


class ReservationCreateSerializer(serializers.ModelSerializer):
    branch = serializers.SlugRelatedField(slug_field="slug", queryset=Branch.objects.filter(is_active=True))

    class Meta:
        model = Reservation
        fields = ["branch", "name", "phone", "email", "party_size", "reserved_at", "notes"]

    def validate_party_size(self, value: int) -> int:
        if value < 1 or value > 30:
            raise serializers.ValidationError("Party size must be between 1 and 30.")
        return value


class ReservationSerializer(serializers.ModelSerializer):
    branch = serializers.CharField(source="branch.slug", read_only=True)

    class Meta:
        model = Reservation
        fields = [
            "id",
            "branch",
            "name",
            "phone",
            "email",
            "party_size",
            "reserved_at",
            "notes",
            "status",
            "created_at",
        ]


class OrderLineInputSerializer(serializers.Serializer):
    menu_item_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, max_value=20)


class OrderCreateSerializer(serializers.Serializer):
    branch = serializers.SlugField()
    customer_name = serializers.CharField(max_length=80)
    customer_phone = serializers.CharField(max_length=20)
    notes = serializers.CharField(required=False, allow_blank=True, default="")
    lines = OrderLineInputSerializer(many=True, allow_empty=False)

    def validate(self, attrs: dict) -> dict:
        try:
            branch = Branch.objects.get(slug=attrs["branch"], is_active=True)
        except Branch.DoesNotExist as exc:
            raise serializers.ValidationError({"branch": "Unknown branch."}) from exc

        lines_in = attrs["lines"]
        ids = [line["menu_item_id"] for line in lines_in]
        if len(ids) != len(set(ids)):
            raise serializers.ValidationError({"lines": "Duplicate menu items in order."})

        items = {
            item.id: item
            for item in MenuItem.objects.filter(
                id__in=ids,
                category__branch=branch,
                is_available=True,
            ).select_related("category")
        }
        if len(items) != len(ids):
            raise serializers.ValidationError({"lines": "One or more items are invalid or unavailable."})

        priced_lines = []
        subtotal = 0
        for line in lines_in:
            item = items[line["menu_item_id"]]
            if item.price is None:
                raise serializers.ValidationError(
                    {"lines": f"\"{item.name}\" has no price — order at the counter."}
                )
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

        attrs["branch_obj"] = branch
        attrs["priced_lines"] = priced_lines
        attrs["subtotal"] = subtotal
        attrs["gst_amount"] = gst_amount
        attrs["total"] = subtotal + gst_amount
        return attrs

    def create(self, validated_data: dict) -> Order:
        order = Order.objects.create(
            branch=validated_data["branch_obj"],
            customer_name=validated_data["customer_name"],
            customer_phone=validated_data["customer_phone"],
            notes=validated_data.get("notes", ""),
            subtotal=validated_data["subtotal"],
            gst_amount=validated_data["gst_amount"],
            total=validated_data["total"],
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
                for line in validated_data["priced_lines"]
            ]
        )
        return order


class OrderLineSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderLine
        fields = ["item_name", "quantity", "unit_price", "line_total"]


class OrderSerializer(serializers.ModelSerializer):
    branch = serializers.CharField(source="branch.slug", read_only=True)
    lines = OrderLineSerializer(many=True, read_only=True)
    prep_minutes = serializers.SerializerMethodField()
    can_modify = serializers.SerializerMethodField()
    can_cancel = serializers.SerializerMethodField()
    seconds_remaining = serializers.SerializerMethodField()
    modifiable_until = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            "id",
            "branch",
            "customer_name",
            "customer_phone",
            "status",
            "subtotal",
            "gst_amount",
            "total",
            "notes",
            "prep_minutes",
            "lines",
            "created_at",
            "can_modify",
            "can_cancel",
            "seconds_remaining",
            "modifiable_until",
        ]

    def get_prep_minutes(self, obj: Order) -> int:
        return settings.MIN_PREP_MINUTES

    def get_can_modify(self, obj: Order) -> bool:
        return grace_meta(obj)["can_modify"]

    def get_can_cancel(self, obj: Order) -> bool:
        return grace_meta(obj)["can_cancel"]

    def get_seconds_remaining(self, obj: Order) -> int:
        return grace_meta(obj)["seconds_remaining"]

    def get_modifiable_until(self, obj: Order) -> str:
        return grace_meta(obj)["modifiable_until"]
