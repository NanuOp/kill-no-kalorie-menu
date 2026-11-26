from __future__ import annotations

from django.conf import settings
from django.db import models
from django.utils import timezone


class Branch(models.Model):
    ACCENT_CHOICES = [
        ("berry", "Berry"),
        ("mango", "Mango"),
    ]

    slug = models.SlugField(max_length=40, unique=True)
    name = models.CharField(max_length=80)
    region = models.CharField(max_length=120)
    tagline = models.CharField(max_length=200, blank=True)
    rating = models.DecimalField(max_digits=2, decimal_places=1, default=0)
    review_count = models.PositiveIntegerField(default=0)
    address = models.JSONField(default=list)
    hours = models.CharField(max_length=80)
    phone_label = models.CharField(max_length=40, blank=True)
    phone_href = models.CharField(max_length=40, blank=True)
    price_range = models.CharField(max_length=40, blank=True)
    hero_image = models.CharField(max_length=200, blank=True)
    accent = models.CharField(max_length=10, choices=ACCENT_CHOICES, default="berry")
    menu_pdf = models.CharField(max_length=200, blank=True)
    maps_query = models.CharField(max_length=120, blank=True)
    links = models.JSONField(default=dict, blank=True)
    gst_included = models.BooleanField(default=False)
    menu_notes = models.JSONField(default=list, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]
        indexes = [
            models.Index(fields=["is_active", "slug"]),
            models.Index(fields=["name"]),
        ]

    def __str__(self) -> str:
        return self.name


class MenuCategory(models.Model):
    name = models.CharField(max_length=80)
    note = models.TextField(blank=True)
    sort_order = models.PositiveIntegerField(default=0)
    branch = models.ForeignKey(Branch, on_delete=models.CASCADE, related_name="categories")

    class Meta:
        ordering = ["sort_order", "name"]
        unique_together = ("branch", "name")

    def __str__(self) -> str:
        return f"{self.branch.name} / {self.name}"


class MenuItem(models.Model):
    name = models.CharField(max_length=160)
    price = models.PositiveIntegerField(blank=True, null=True)
    description = models.TextField(blank=True)
    season = models.CharField(max_length=40, blank=True, default="")
    is_jain = models.BooleanField(default=False)
    is_spicy = models.BooleanField(default=False)
    is_extreme_spicy = models.BooleanField(default=False)
    is_must_try = models.BooleanField(default=False)
    is_available = models.BooleanField(default=True)
    image = models.ImageField(upload_to="dishes/", blank=True, null=True)
    sort_order = models.PositiveIntegerField(default=0)
    category = models.ForeignKey(MenuCategory, on_delete=models.CASCADE, related_name="items")
    prep_minutes = models.PositiveSmallIntegerField(default=15)

    class Meta:
        ordering = ["sort_order", "name"]
        unique_together = ("category", "name")
        indexes = [
            models.Index(fields=["is_available", "name"]),
            models.Index(fields=["is_must_try", "is_available"]),
            models.Index(fields=["category", "is_available"]),
        ]

    def __str__(self) -> str:
        return self.name

    @property
    def flags(self) -> dict:
        return {
            "jain": self.is_jain,
            "spicy": self.is_spicy,
            "extreme_spicy": self.is_extreme_spicy,
            "must_try": self.is_must_try,
        }


class Order(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        PAYMENT_VERIFIED = "payment_verified", "Payment Verified"
        PREPARING = "preparing", "Preparing"
        READY = "ready", "Ready"
        COMPLETED = "completed", "Completed"
        DELIVERED = "delivered", "Delivered"
        CANCELLED = "cancelled", "Cancelled"

    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="orders",
    )
    branch = models.ForeignKey(Branch, on_delete=models.PROTECT, related_name="orders")
    customer_name = models.CharField(max_length=80)
    customer_phone = models.CharField(max_length=20)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )
    subtotal = models.PositiveIntegerField()
    gst_amount = models.PositiveIntegerField(default=0)
    total = models.PositiveIntegerField()
    notes = models.TextField(blank=True)
    idempotency_key = models.CharField(max_length=64, unique=True, blank=True, null=True)
    locked_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Order {self.pk} - {self.branch.name}"


class OrderLine(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="lines")
    menu_item = models.ForeignKey(MenuItem, on_delete=models.PROTECT)
    item_name = models.CharField(max_length=160)
    quantity = models.PositiveSmallIntegerField()
    unit_price = models.PositiveIntegerField()
    line_total = models.PositiveIntegerField()

    class Meta:
        ordering = ["id"]

    def __str__(self) -> str:
        return f"{self.item_name} x{self.quantity}"


class Reservation(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        CONFIRMED = "confirmed", "Confirmed"
        CANCELLED = "cancelled", "Cancelled"

    branch = models.ForeignKey(Branch, on_delete=models.CASCADE, related_name="reservations")
    name = models.CharField(max_length=80)
    phone = models.CharField(max_length=20)
    email = models.EmailField(blank=True)
    party_size = models.PositiveSmallIntegerField()
    reserved_at = models.DateTimeField()
    notes = models.TextField(blank=True)
    status = models.CharField(
        max_length=12,
        choices=Status.choices,
        default=Status.PENDING,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Reservation {self.pk} - {self.name}"


class Review(models.Model):
    branch = models.ForeignKey(Branch, on_delete=models.CASCADE, related_name="reviews")
    author_name = models.CharField(max_length=80)
    rating = models.PositiveSmallIntegerField()
    text = models.TextField()
    is_published = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["is_published", "-created_at"]),
            models.Index(fields=["branch", "is_published"]),
        ]

    def __str__(self) -> str:
        return f"Review by {self.author_name} on {self.branch.name}"


class FAQ(models.Model):
    question = models.CharField(max_length=240)
    answer = models.TextField()
    category = models.CharField(max_length=60, blank=True)
    sort_order = models.PositiveIntegerField(default=0)
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ["sort_order", "id"]
        indexes = [
            models.Index(fields=["is_published", "sort_order"]),
        ]

    def __str__(self) -> str:
        return self.question


class IdempotencyRecord(models.Model):
    key = models.CharField(max_length=64, unique=True)
    user_id = models.IntegerField(blank=True, null=True)
    endpoint = models.CharField(max_length=120)
    response_status = models.PositiveSmallIntegerField()
    response_body = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.key


class Cart(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="cart",
    )
    branch = models.ForeignKey(Branch, on_delete=models.CASCADE, related_name="carts")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return f"Cart for {self.user.username}"


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name="items")
    menu_item = models.ForeignKey(MenuItem, on_delete=models.CASCADE)
    quantity = models.PositiveSmallIntegerField(default=1)

    class Meta:
        unique_together = ("cart", "menu_item")

    def __str__(self) -> str:
        return f"{self.menu_item.name} x{self.quantity}"


class CustomerAddress(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="addresses",
    )
    label = models.CharField(max_length=40, default="Home")
    line1 = models.CharField(max_length=200)
    line2 = models.CharField(max_length=200, blank=True)
    city = models.CharField(max_length=80)
    phone = models.CharField(max_length=20)
    is_default = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-is_default", "-created_at"]

    def __str__(self) -> str:
        return f"{self.label} - {self.user.username}"


class Payment(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        SUCCESS = "success", "Success"
        FAILED = "failed", "Failed"
        REFUNDED = "refunded", "Refunded"
        CANCELLED = "cancelled", "Cancelled"

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="payments")
    transaction_id = models.CharField(max_length=64, unique=True)
    gateway = models.CharField(max_length=40, default="razorpay")
    gateway_payment_id = models.CharField(max_length=120, blank=True)
    gateway_order_id = models.CharField(max_length=120, blank=True)
    amount = models.PositiveIntegerField()
    status = models.CharField(
        max_length=12,
        choices=Status.choices,
        default=Status.PENDING,
    )
    idempotency_key = models.CharField(max_length=64, unique=True)
    failure_reason = models.TextField(blank=True)
    paid_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Payment {self.transaction_id} - {self.status}"


class Refund(models.Model):
    class Status(models.TextChoices):
        REQUESTED = "requested", "Requested"
        PROCESSING = "processing", "Processing"
        COMPLETED = "completed", "Completed"
        REJECTED = "rejected", "Rejected"

    payment = models.ForeignKey(Payment, on_delete=models.CASCADE, related_name="refunds")
    amount = models.PositiveIntegerField()
    reason = models.TextField(blank=True)
    status = models.CharField(
        max_length=12,
        choices=Status.choices,
        default=Status.REQUESTED,
    )
    gateway_refund_id = models.CharField(max_length=120, blank=True)
    processed_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"Refund {self.pk} - {self.amount}"


class Promotion(models.Model):
    title = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    code = models.CharField(max_length=40, unique=True)
    discount_percent = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    starts_at = models.DateTimeField(blank=True, null=True)
    ends_at = models.DateTimeField(blank=True, null=True)
    branch = models.ForeignKey(
        Branch,
        on_delete=models.CASCADE,
        related_name="promotions",
        blank=True,
        null=True,
    )

    def __str__(self) -> str:
        return f"{self.title} ({self.code})"


class Brochure(models.Model):
    title = models.CharField(max_length=120)
    file = models.FileField(upload_to="brochures/")
    is_active = models.BooleanField(default=True)
    branch = models.ForeignKey(
        Branch,
        on_delete=models.CASCADE,
        related_name="brochures",
        blank=True,
        null=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.title


class Invoice(models.Model):
    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name="invoice")
    invoice_number = models.CharField(max_length=32, unique=True)
    pdf_path = models.CharField(max_length=300, blank=True)
    issued_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.invoice_number


class StaffNotification(models.Model):
    message = models.CharField(max_length=240)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    branch = models.ForeignKey(Branch, on_delete=models.CASCADE, related_name="notifications")
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name="notifications",
        blank=True,
        null=True,
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.message


class QuestSettings(models.Model):
    class SeasonMode(models.TextChoices):
        CALENDAR = "calendar", "Follow calendar (IST)"
        BOTH_LIVE = "both_live", "Both seasons live"
        MANGO_ONLY = "mango_only", "Mango only"
        STRAWBERRY_ONLY = "strawberry_only", "Strawberry only"
        NONE_LIVE = "none_live", "All seasons closed"

    id = models.PositiveSmallIntegerField(primary_key=True, default=1, editable=False)
    season_mode = models.CharField(
        max_length=20,
        choices=SeasonMode.choices,
        default=SeasonMode.CALENDAR,
    )
    orders_use_calendar = models.BooleanField(
        default=False,
        help_text="When on, cart/checkout follows IST dates even if display mode forces seasons.",
    )
    section_enabled = models.BooleanField(default=True)
    custom_headline = models.CharField(max_length=120, blank=True, default="")
    custom_subtext = models.CharField(max_length=280, blank=True, default="")
    default_city_slug = models.CharField(max_length=32, default="thane")
    show_off_season_cards = models.BooleanField(default=True)
    footer_tagline = models.CharField(max_length=120, blank=True, default="")
    quest_01_label = models.CharField(max_length=80, blank=True, default="Quest 01 · Season watch")
    quest_02_label = models.CharField(max_length=80, blank=True, default="Quest 02 · Hall of Fame")
    quest_03_heading = models.CharField(
        max_length=120,
        blank=True,
        default="",
        help_text="Leave blank for auto: N Cities. One Journey. (N = active branches)",
    )
    quest_03_label = models.CharField(max_length=80, blank=True, default="Quest 03 · Choose your arena")
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Quest settings"
        verbose_name_plural = "Quest settings"

    def __str__(self) -> str:
        return "Quest Settings"

    def save(self, *args, **kwargs) -> None:
        self.id = 1
        super().save(*args, **kwargs)