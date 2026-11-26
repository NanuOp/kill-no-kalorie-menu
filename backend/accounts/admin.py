from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin

from .models import User


@admin.register(User)
class UserAdmin(DjangoUserAdmin):
    list_display = ("username", "email", "role", "branch_slugs", "phone", "is_active")
    list_filter = ("role", "is_active", "is_staff")
    fieldsets = DjangoUserAdmin.fieldsets + (
        ("KNK", {"fields": ("role", "phone", "branches")}),
    )
    filter_horizontal = ("branches",)

    @admin.display(description="Branches")
    def branch_slugs(self, obj: User) -> str:
        slugs = obj.branches.values_list("slug", flat=True)
        return ", ".join(slugs) if slugs else "—"
