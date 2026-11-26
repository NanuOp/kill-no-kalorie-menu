from django.urls import re_path

from .views import (
    CustomerTokenView,
    DeleteAccountView,
    ForgotPasswordView,
    MeView,
    RegisterView,
    ResetPasswordView,
    StaffOnlyProbeView,
    StaffTokenView,
)

urlpatterns = [
    re_path(r"^register/?$", RegisterView.as_view(), name="auth-register"),
    re_path(r"^login/?$", CustomerTokenView.as_view(), name="auth-login"),
    re_path(r"^staff/login/?$", StaffTokenView.as_view(), name="staff-login"),
    re_path(r"^me/?$", MeView.as_view(), name="auth-me"),
    re_path(r"^account/?$", DeleteAccountView.as_view(), name="auth-delete-account"),
    re_path(r"^staff/probe/?$", StaffOnlyProbeView.as_view(), name="staff-probe"),
    re_path(r"^forgot-password/?$", ForgotPasswordView.as_view(), name="auth-forgot"),
    re_path(r"^reset-password/?$", ResetPasswordView.as_view(), name="auth-reset"),
]
