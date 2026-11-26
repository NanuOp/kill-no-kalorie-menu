from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsCustomer
from api.cart_serializers import (
    CartAddSerializer,
    CartCheckoutSerializer,
    CartQuantitySerializer,
    CustomerAddressSerializer,
)
from api.models import CustomerAddress
from api.serializers import OrderSerializer
from api.services.cart import (
    CityMismatchError,
    CartValidationError,
    add_cart_item,
    cart_to_order_lines,
    clear_cart,
    get_user_cart,
    serialize_cart,
    set_cart_item_quantity,
    validate_cart_for_checkout,
)
from api.services.order_flow import checkout_order


class CartView(APIView):
    permission_classes = [IsAuthenticated, IsCustomer]

    def get(self, request):
        return Response(serialize_cart(get_user_cart(request.user)))

    def delete(self, request):
        clear_cart(request.user)
        return Response(status=status.HTTP_204_NO_CONTENT)


class CartAddView(APIView):
    permission_classes = [IsAuthenticated, IsCustomer]

    def post(self, request):
        ser = CartAddSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        try:
            cart = add_cart_item(
                request.user,
                ser.validated_data["menu_item_id"],
                ser.validated_data.get("quantity", 1),
            )
        except CityMismatchError as exc:
            return Response(
                {"detail": str(exc), "code": "city_mismatch", "cart_city": exc.cart_city, "new_city": exc.new_city},
                status=status.HTTP_409_CONFLICT,
            )
        except CartValidationError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(serialize_cart(cart))


class CartItemView(APIView):
    permission_classes = [IsAuthenticated, IsCustomer]

    def patch(self, request, item_id: int):
        ser = CartQuantitySerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        try:
            cart = set_cart_item_quantity(request.user, item_id, ser.validated_data["quantity"])
        except CartValidationError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(serialize_cart(cart))

    def delete(self, request, item_id: int):
        try:
            cart = set_cart_item_quantity(request.user, item_id, 0)
        except CartValidationError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(serialize_cart(cart))


class CartCheckoutView(APIView):
    permission_classes = [IsAuthenticated, IsCustomer]

    def post(self, request):
        ser = CartCheckoutSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        data = ser.validated_data
        try:
            cart = validate_cart_for_checkout(request.user)
        except CartValidationError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        idem = request.headers.get("Idempotency-Key", "").strip() or None
        try:
            order, payment = checkout_order(
                branch=cart.branch,
                customer=request.user,
                customer_name=data["customer_name"],
                customer_phone=data["customer_phone"],
                notes=data.get("notes", ""),
                lines=cart_to_order_lines(cart),
                idempotency_key=idem,
            )
        except ValueError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        if data.get("save_address") and data.get("address_line1"):
            CustomerAddress.objects.create(
                user=request.user,
                line1=data["address_line1"],
                line2=data.get("address_line2", ""),
                city=data.get("address_city") or cart.branch.name,
                phone=data["customer_phone"],
                is_default=True,
            )

        clear_cart(request.user)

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


class CustomerAddressListView(APIView):
    permission_classes = [IsAuthenticated, IsCustomer]

    def get(self, request):
        qs = CustomerAddress.objects.filter(user=request.user)
        return Response(CustomerAddressSerializer(qs, many=True).data)

    def post(self, request):
        ser = CustomerAddressSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        addr = ser.save(user=request.user)
        return Response(CustomerAddressSerializer(addr).data, status=status.HTTP_201_CREATED)
