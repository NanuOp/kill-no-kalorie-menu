from django.core.management.base import BaseCommand

from api.models import Branch, FAQ
from django.contrib.auth import get_user_model

User = get_user_model()


class Command(BaseCommand):
    help = "Seed platform demo users (local dev only)."

    def handle(self, *args, **options):
        drupad, _ = User.objects.get_or_create(
            username="Drupad",
            defaults={"email": "drupad@killnokalorie.com", "role": User.Role.ADMIN, "is_staff": True, "is_superuser": True},
        )
        drupad.set_password("Drupad124@")
        drupad.role = User.Role.ADMIN
        drupad.is_staff = True
        drupad.is_superuser = True
        drupad.save()

        staff, _ = User.objects.get_or_create(
            username="staff",
            defaults={"email": "staff@killnokalorie.com", "role": User.Role.STAFF, "is_staff": True},
        )
        if not staff.check_password("knk-staff-dev"):
            staff.set_password("knk-staff-dev")
            staff.role = User.Role.STAFF
            staff.is_staff = True
            staff.save()

        customer, _ = User.objects.get_or_create(
            username="customer",
            defaults={"email": "guest@killnokalorie.com", "role": User.Role.CUSTOMER, "phone": "9876543210"},
        )
        if not customer.check_password("knk-customer-dev"):
            customer.set_password("knk-customer-dev")
            customer.role = User.Role.CUSTOMER
            customer.save()

        for slug in Branch.objects.filter(is_active=True).values_list("slug", flat=True):
            staff.branches.add(Branch.objects.get(slug=slug))
        staff.save()

        thane_staff, _ = User.objects.get_or_create(
            username="thane-staff",
            defaults={"email": "thane@killnokalorie.com", "role": User.Role.STAFF, "is_staff": True},
        )
        thane_staff.set_password("knk-staff-dev")
        thane_staff.role = User.Role.STAFF
        thane_staff.is_staff = True
        thane_staff.save()
        thane_branch = Branch.objects.filter(slug="thane").first()
        if thane_branch:
            thane_staff.branches.set([thane_branch])

        FAQ.objects.get_or_create(
            question="Do you serve non-veg?",
            defaults={"answer": "Kill No Kalorie is 100% pure vegetarian.", "category": "General"},
        )

        self.stdout.write(self.style.SUCCESS("Platform users seeded (dev passwords in docs/PLATFORM.md)"))
