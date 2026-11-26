from __future__ import annotations

from django.db import transaction

from api.models import Branch, Cart, CartItem


class CityMismatchError(Exception):
    """Raised when the cart's branch city doesn't match the new item's branch."""

    def __init__(self, message: str, cart_city: str, new_city: str):
        super().__init__(message)
        self.cart_city = cart_city
        self.new_city = new_city


class CartValidationError(Exception):
    """Raised when cart validation fails."""

    pass


def _get_or_create_cart(user, branch: Branch) -> Cart:
    """Get or create a cart for the user at the given branch."""
    cart, created = Cart.objects.get_or_create(
        user=user,
        defaults={"branch": branch},
    )
    return cart


def get_user_cart(user) -> Cart:
    """Get the user's active cart, or create one."""
    try:
        return Cart.objects.select_related("branch", "branch__categories__items").prefetch_related(
            "items__menu_item", "items__menu_item__category"
        ).get(user=user)
    except Cart.DoesNotExist:
        return None


def serialize_cart(cart: Cart) -> dict:
    """Serialize a Cart instance to a dictionary."""
    if cart is None:
        return {"items": [], "branch": None, "subtotal": 0, "total": 0}

    items = []
    subtotal = 0
    for item in cart.items.select_related("menu_item").order_by("menu_item__sort_order", "menu_item__id"):
        menu_item = item.menu_item
        line_total = (menu_item.price or 0) * item.quantity
        subtotal += line_total
        items.append(
            {
                "cart_item_id": item.pk,
                "menu_item_id": menu_item.pk,
                "name": menu_item.name,
                "price": menu_item.price,
                "quantity": item.quantity,
                "line_total": line_total,
                "desc": menu_item.description or "",
                "image": menu_item.image.url if menu_item.image else "",
                "flags": menu_item.flags,
                "season": menu_item.season or "",
                "prep_minutes": menu_item.prep_minutes,
                "category": menu_item.category.name,
            }
        )

    branch_slug = cart.branch.slug if cart.branch else None
    return {
        "branch": branch_slug,
        "items": items,
        "subtotal": subtotal,
        "gst_amount": round(subtotal * 0.05) if cart.branch and not cart.branch.gst_included else 0,
        "total": subtotal,
    }


@transaction.atomic
def add_cart_item(user, menu_item_id: int, quantity: int = 1) -> Cart:
    """Add a menu item to the user's cart, or increase its quantity."""
    from api.models import MenuItem

    menu_item = MenuItem.objects.select_related("category__branch").get(pk=menu_item_id)
    branch = menu_item.category.branch

    # Check if cart exists and has a different branch
    try:
        cart = Cart.objects.select_related("branch").get(user=user)
        if cart.branch.pk != branch.pk:
            raise CityMismatchError(
                f"Cart is for '{cart.branch.name}'. New item is from '{branch.name}'.",
                cart_city=cart.branch.slug,
                new_city=branch.slug,
            )
    except Cart.DoesNotExist:
        cart = Cart.objects.create(user=user, branch=branch)

    # Add or update cart item
    cart_item, created = CartItem.objects.get_or_create(
        cart=cart,
        menu_item=menu_item,
    )
    if not created:
        cart_item.quantity += quantity
    else:
        cart_item.quantity = quantity
    cart_item.save(update_fields=["quantity", "updated_at"])
    cart.updated_at = cart_item.save.__self__  # force save
    cart.save(update_fields=["updated_at"])

    return cart


@transaction.atomic
def set_cart_item_quantity(user, item_id: int, quantity: int) -> Cart:
    """Set a cart item's quantity. Quantity 0 removes the item."""
    if quantity < 0:
        raise CartValidationError("Quantity cannot be negative.")
    if quantity > 20:
        raise CartValidationError("Maximum quantity per item is 20.")

    cart_item = CartItem.objects.select_related("cart").get(pk=item_id, cart__user=user)
    if quantity == 0:
        cart_item.delete()
    else:
        cart_item.quantity = quantity
        cart_item.save(update_fields=["quantity"])
    return cart_item.cart


@transaction.atomic
def clear_cart(user) -> None:
    """Remove all items from the user's cart."""
    CartItem.objects.filter(cart__user=user).delete()


def validate_cart_for_checkout(user) -> Cart:
    """Validate that the cart has items and returns the cart."""
    cart = get_user_cart(user)
    if cart is None:
        raise CartValidationError("Cart is empty.")
    if cart.items.count() == 0:
        raise CartValidationError("Cart is empty.")
    if not cart.branch or not cart.branch.is_active:
        raise CartValidationError("Branch is not available.")
    # Validate all menu items are still available
    for item in cart.items.select_related("menu_item"):
        if not item.menu_item.is_available:
            raise CartValidationError(f"Item '{item.menu_item.name}' is no longer available.")
    return cart


def cart_to_order_lines(cart: Cart) -> list[dict]:
    """Convert cart items to the order line format used by checkout."""
    return [
        {
            "menu_item_id": item.menu_item.pk,
            "menu_item": item.menu_item,
            "item_name": item.menu_item.name,
            "quantity": item.quantity,
            "unit_price": item.menu_item.price or 0,
            "line_total": (item.menu_item.price or 0) * item.quantity,
        }
        for item in cart.items.select_related("menu_item").order_by("menu_item__sort_order", "menu_item__id")
    ]