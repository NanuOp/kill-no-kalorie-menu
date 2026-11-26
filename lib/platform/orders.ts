import { platformFetch } from "@/lib/platform/client";
import type { CartSnapshot } from "@/lib/platform/cart";

export type CustomerOrder = {
  id: number;
  branch: string;
  customer_name: string;
  status: string;
  total: number;
  created_at: string;
  lines: { item_name: string; quantity: number; line_total: number }[];
  can_modify?: boolean;
  can_cancel?: boolean;
  seconds_remaining?: number;
  modifiable_until?: string;
};

export async function cancelCustomerOrder(orderId: number) {
  return platformFetch<CustomerOrder>(`/api/customer/orders/${orderId}/cancel/`, { method: "POST" });
}

export async function modifyCustomerOrder(orderId: number) {
  return platformFetch<{ cart: CartSnapshot; branch: string; order: CustomerOrder }>(
    `/api/customer/orders/${orderId}/modify/`,
    { method: "POST" }
  );
}

export function formatCountdown(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}
