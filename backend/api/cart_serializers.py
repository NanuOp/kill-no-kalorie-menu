from rest_framework import serializers

from api.models import CustomerAddress


class CartAddSerializer(serializers.Serializer):
    menu_item_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, max_value=20, default=1)


class CartQuantitySerializer(serializers.Serializer):
    quantity = serializers.IntegerField(min_value=0, max_value=20)


class CartCheckoutSerializer(serializers.Serializer):
    customer_name = serializers.CharField(max_length=80)
    customer_phone = serializers.CharField(max_length=20)
    notes = serializers.CharField(required=False, allow_blank=True, default="")
    save_address = serializers.BooleanField(required=False, default=False)
    address_line1 = serializers.CharField(required=False, allow_blank=True, default="")
    address_line2 = serializers.CharField(required=False, allow_blank=True, default="")
    address_city = serializers.CharField(required=False, allow_blank=True, default="")


class CustomerAddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomerAddress
        fields = ("id", "label", "line1", "line2", "city", "phone", "is_default", "created_at")
        read_only_fields = ("id", "created_at")
