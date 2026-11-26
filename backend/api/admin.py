from django.contrib import admin

from .models import (
    Branch,
    Brochure,
    Cart,
    CartItem,
    CustomerAddress,
    FAQ,
    Invoice,
    MenuCategory,
    MenuItem,
    Order,
    OrderLine,
    Payment,
    Promotion,
    Refund,
    Reservation,
    Review,
    StaffNotification,
)


class MenuItemInline(admin.TabularInline):
    model = MenuItem
    extra = 0
    fields = ("name", "price", "prep_minutes", "is_available", "is_must_try", "sort_order")


class MenuCategoryInline(admin.TabularInline):
    model = MenuCategory
    extra = 0
    fields = ("name", "note", "sort_order")


@admin.register(Branch)
class BranchAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "rating", "review_count", "gst_included", "is_active")
    list_filter = ("is_active", "gst_included", "accent")
    search_fields = ("name", "slug", "region")
    prepopulated_fields = {"slug": ("name",)}
    inlines = [MenuCategoryInline]


@admin.register(MenuCategory)
class MenuCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "branch", "sort_order")
    list_filter = ("branch",)
    search_fields = ("name",)
    inlines = [MenuItemInline]


@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "category",
        "price",
        "is_available",
        "is_must_try",
        "is_jain",
        "is_spicy",
    )
    list_filter = ("is_available", "is_must_try", "is_jain", "is_spicy", "category__branch")
    search_fields = ("name", "description")
    list_editable = ("price", "is_available")


class OrderLineInline(admin.TabularInline):
    model = OrderLine
    extra = 0
    readonly_fields = ("menu_item", "item_name", "quantity", "unit_price", "line_total")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("id", "branch", "customer_name", "status", "total", "created_at")
    list_filter = ("status", "branch", "created_at")
    search_fields = ("customer_name", "customer_phone")
    inlines = [OrderLineInline]
    readonly_fields = ("subtotal", "gst_amount", "total", "created_at", "updated_at")


@admin.register(Reservation)
class ReservationAdmin(admin.ModelAdmin):
    list_display = ("name", "branch", "party_size", "reserved_at", "status", "created_at")
    list_filter = ("status", "branch")
    search_fields = ("name", "phone")


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("author_name", "branch", "rating", "is_published", "created_at")
    list_filter = ("is_published", "branch", "rating")
    search_fields = ("author_name", "text")
    list_editable = ("is_published",)


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("transaction_id", "order", "amount", "status", "paid_at")
    list_filter = ("status", "gateway")


@admin.register(Refund)
class RefundAdmin(admin.ModelAdmin):
    list_display = ("id", "payment", "amount", "status", "created_at")


@admin.register(Promotion)
class PromotionAdmin(admin.ModelAdmin):
    list_display = ("code", "title", "discount_percent", "is_active")


@admin.register(Brochure)
class BrochureAdmin(admin.ModelAdmin):
    list_display = ("title", "branch", "is_active")


@admin.register(FAQ)
class FAQAdmin(admin.ModelAdmin):
    list_display = ("question", "category", "is_published")


@admin.register(StaffNotification)
class StaffNotificationAdmin(admin.ModelAdmin):
    list_display = ("message", "branch", "is_read", "created_at")


@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = ("invoice_number", "order", "issued_at")


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ("user", "branch", "updated_at")


@admin.register(CartItem)
class CartItemAdmin(admin.ModelAdmin):
    list_display = ("cart", "menu_item", "quantity")


@admin.register(CustomerAddress)
class CustomerAddressAdmin(admin.ModelAdmin):
    list_display = ("user", "label", "city", "is_default")
