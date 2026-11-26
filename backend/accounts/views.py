from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .permissions import IsStaffRole
from .serializers import (
    ForgotPasswordSerializer,
    RegisterSerializer,
    ResetPasswordSerializer,
    UserSerializer,
)

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer


class MeView(generics.RetrieveAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


class StaffTokenView(TokenObtainPairView):
    """Staff/admin login — rejects customer accounts."""

    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code != 200:
            return response
        username = request.data.get("username", "")
        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response({"detail": "Invalid credentials."}, status=status.HTTP_401_UNAUTHORIZED)
        if user.role == User.Role.CUSTOMER:
            return Response({"detail": "Staff portal only."}, status=status.HTTP_403_FORBIDDEN)
        response.data["user"] = UserSerializer(user).data
        return response


class CustomerTokenView(TokenObtainPairView):
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code != 200:
            return response
        username = request.data.get("username", "")
        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response({"detail": "Invalid credentials."}, status=status.HTTP_401_UNAUTHORIZED)
        response.data["user"] = UserSerializer(user).data
        return response


class ForgotPasswordView(APIView):
    """Request a password reset link (email in prod; dev returns link parts)."""

    permission_classes = [AllowAny]

    def post(self, request):
        ser = ForgotPasswordSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        username = ser.validated_data["username"]
        email = ser.validated_data["email"]

        user = None
        if username:
            user = User.objects.filter(username__iexact=username, role=User.Role.CUSTOMER).first()
        elif email:
            user = User.objects.filter(email__iexact=email, role=User.Role.CUSTOMER).first()

        payload: dict = {
            "detail": "If an account exists, password reset instructions have been sent.",
        }

        if user:
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            reset_path = f"/account/reset-password?uid={uid}&token={token}"
            # ponytail: prod sends email via Celery; dev exposes link for local testing
            if settings.DEBUG:
                payload["dev_reset_url"] = reset_path
                payload["uid"] = uid
                payload["token"] = token
            else:
                from api.tasks import send_password_reset_email

                send_password_reset_email.delay(user.id, uid, token)

        return Response(payload)


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        ser = ResetPasswordSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        try:
            uid = force_str(urlsafe_base64_decode(ser.validated_data["uid"]))
            user = User.objects.get(pk=uid, role=User.Role.CUSTOMER)
        except (User.DoesNotExist, ValueError, TypeError, OverflowError):
            return Response({"detail": "Invalid reset link."}, status=status.HTTP_400_BAD_REQUEST)

        token = ser.validated_data["token"]
        if not default_token_generator.check_token(user, token):
            return Response({"detail": "Reset link expired or invalid."}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(ser.validated_data["password"])
        user.save(update_fields=["password"])
        return Response({"detail": "Password updated. You can log in now."})


class DeleteAccountView(APIView):
    """DELETE /api/auth/account/ — permanently remove a customer account."""

    permission_classes = [IsAuthenticated]

    def delete(self, request):
        user = request.user
        if user.role != User.Role.CUSTOMER:
            return Response(
                {"detail": "Only customer accounts can be deleted here."},
                status=status.HTTP_403_FORBIDDEN,
            )

        password = str(request.data.get("password", ""))
        confirm = str(request.data.get("confirm", "")).strip()
        if confirm != "DELETE":
            return Response(
                {"detail": 'Type DELETE in the confirm field to proceed.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not user.check_password(password):
            return Response({"detail": "Incorrect password."}, status=status.HTTP_400_BAD_REQUEST)

        user.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class StaffOnlyProbeView(APIView):
    permission_classes = [IsStaffRole]

    def get(self, request):
        return Response({"ok": True, "role": request.user.role})
