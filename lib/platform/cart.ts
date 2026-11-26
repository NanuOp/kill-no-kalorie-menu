import { platformFetch } from "@/lib/platform/client";

export type CartLine = {
  id: number;
  menu_item_id: number;
  name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  image: string;
  is_available: boolean;
  prep_minutes: number;
  season?: "" | "strawberry" | "mango";
};

export type CartSnapshot = {
  id?: number;
  branch: string | null;
  branch_label: string | null;
  gst_included: boolean;
  items: CartLine[];
  subtotal: number;
  gst_amount: number;
  total: number;
  prep_minutes: number;
  item_count: number;
};

export const EMPTY_CART: CartSnapshot = {
  branch: null,
  branch_label: null,
  gst_included: true,
  items: [],
  subtotal: 0,
  gst_amount: 0,
  total: 0,
  prep_minutes: 20,
  item_count: 0,
};

export const CART_CACHE_KEY = "knk_cart_v1";

export function readCartCache(): CartSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CART_CACHE_KEY);
    return raw ? (JSON.parse(raw) as CartSnapshot) : null;
  } catch {
    return null;
  }
}

export function writeCartCache(cart: CartSnapshot) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_CACHE_KEY, JSON.stringify(cart));
}

export async function fetchCart() {
  return platformFetch<CartSnapshot>("/api/cart/");
}

export async function addCartItem(menuItemId: number, quantity = 1) {
  return platformFetch<CartSnapshot>("/api/cart/add/", {
    method: "POST",
    body: JSON.stringify({ menu_item_id: menuItemId, quantity }),
  });
}

export async function patchCartItem(cartItemId: number, quantity: number) {
  return platformFetch<CartSnapshot>(`/api/cart/items/${cartItemId}/`, {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
  });
}

export async function removeCartItem(cartItemId: number) {
  return platformFetch<CartSnapshot>(`/api/cart/items/${cartItemId}/`, {
    method: "DELETE",
  });
}

export async function clearCartRemote() {
  await platformFetch<void>("/api/cart/", { method: "DELETE" });
  return EMPTY_CART;
}

export type CheckoutBody = {
  customer_name: string;
  customer_phone: string;
  notes?: string;
  save_address?: boolean;
  address_line1?: string;
  address_line2?: string;
  address_city?: string;
};

export type CheckoutResult = {
  order_number: string;
  order: {
    id: number;
    branch: string;
    status: string;
    total: number;
    created_at: string;
    prep_minutes?: number;
    lines: { item_name: string; quantity: number; line_total: number }[];
    can_modify?: boolean;
    can_cancel?: boolean;
    seconds_remaining?: number;
    modifiable_until?: string;
  };
  payment: { transaction_id: string; amount: number; amount_paise: number };
};

export async function checkoutCart(body: CheckoutBody, idempotencyKey?: string) {
  return platformFetch<CheckoutResult>("/api/cart/checkout/", {
    method: "POST",
    body: JSON.stringify(body),
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {},
  });
}

export function inr(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}
