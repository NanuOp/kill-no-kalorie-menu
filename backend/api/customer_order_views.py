from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsCustomer
from api.services.cart import serialize_cart
from api.services.order_grace import OrderGraceError, cancel_customer_order, modify_customer_order
from api.platform_serializers import StaffOrderSerializer


class CustomerOrderCancelView(APIView):
    permission_classes = [IsAuthenticated, IsCustomer]

    def post(self, request, order_id: int):
        try:
            order = cancel_customer_order(request.user, order_id)
        except OrderGraceError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(StaffOrderSerializer(order).data)


class CustomerOrderModifyView(APIView):
    permission_classes = [IsAuthenticated, IsCustomer]

    def post(self, request, order_id: int):
        try:
            cart, order = modify_customer_order(request.user, order_id)
        except OrderGraceError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(
            {
                "cart": serialize_cart(cart),
                "branch": cart.branch.slug,
                "order": StaffOrderSerializer(order).data,
            }
        )
