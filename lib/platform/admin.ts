import { platformFetch } from "@/lib/platform/client";

// ---------- Currency formatter ----------

export function inr(value: number | string): string {
  const num = typeof value === "string" ? parseFloat(value) : value;
  return `₹${num.toLocaleString("en-IN")}`;
}

// ---------- Types ----------

export type AnalyticsPeriod = "day" | "week" | "month" | "year";

export interface RevenueBucket {
  label: string;
  revenue: number;
  orders: number;
}

export interface AdminStaffUser {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  is_active: boolean;
  branches: string[];
}

export interface AdminOrderLine {
  quantity: number;
  item_name: string;
  line_total: number;
}

export interface AdminOrder {
  id: number;
  branch: string;
  customer_name: string;
  status: string;
  total: number;
  created_at: string;
  lines: AdminOrderLine[];
}

export interface AnalyticsData {
  revenue: number;
  orders_total: number;
  orders_today: number;
  active_orders: number;
  refunds_pending: number;
  revenue_series: RevenueBucket[];
  peak_hour: { hour: number } | null;
  slow_hour: { hour: number } | null;
  orders_by_hour: { hour: number; orders: number }[];
  orders_by_weekday: { day: string; orders: number }[];
  top_items: { item_name: string; quantity: number; revenue: number | null }[];
  least_items: { item_name: string; quantity: number }[];
  orders_by_branch: { branch__slug: string; count: number; revenue: number | null }[];
  recent_orders: AdminOrder[];
}

export interface AdminBranch {
  slug: string;
  name: string;
  region: string;
  tagline: string;
  hours: string;
  hero_image: string;
  accent: string;
  menu_pdf: string;
  maps_query: string;
  price_range: string;
  address: string[];
  links: Record<string, string>;
  gst_included: boolean;
  is_active: boolean;
  rating: string;
  review_count: number;
}

export interface BranchCreateBody {
  slug: string;
  name: string;
  region: string;
  tagline: string;
  hours: string;
  hero_image: string;
  accent: string;
  menu_pdf: string;
  maps_query: string;
  price_range: string;
  address: string[];
  links: Record<string, string>;
  gst_included: boolean;
  is_active: boolean;
  rating: string;
  review_count: number;
}

export async function fetchBranches(): Promise<AdminBranch[]> {
  return platformFetch<AdminBranch[]>("/api/admin/branches/", { tokenKey: "knk_staff_access" });
}

export async function patchBranch(slug: string, body: Partial<AdminBranch>): Promise<AdminBranch> {
  return platformFetch<AdminBranch>(`/api/admin/branches/${slug}/`, {
    method: "PATCH",
    body: JSON.stringify(body),
    tokenKey: "knk_staff_access",
  });
}

export async function createBranch(body: BranchCreateBody): Promise<AdminBranch> {
  return platformFetch<AdminBranch>("/api/admin/branches/", {
    method: "POST",
    body: JSON.stringify(body),
    tokenKey: "knk_staff_access",
  });
}

export async function syncBranchMenu(slug: string, markdown?: string): Promise<{ detail: string }> {
  return platformFetch<{ detail: string }>(`/api/admin/branches/${slug}/sync-menu/`, {
    method: "POST",
    body: markdown ? JSON.stringify({ markdown }) : undefined,
    tokenKey: "knk_staff_access",
  });
}

export async function uploadBranchHero(slug: string, file: File): Promise<{ hero_image: string }> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL || ""}/api/admin/branches/${slug}/hero/`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("knk_staff_access")}`,
      },
      body: formData,
    }
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error((err as { detail?: string }).detail ?? "Upload failed");
  }
  return res.json() as Promise<{ hero_image: string }>;
}

// ---------- Analytics ----------

export async function fetchAdminAnalytics(period: AnalyticsPeriod = "month"): Promise<AnalyticsData> {
  return platformFetch<AnalyticsData>(`/api/admin/analytics/?period=${period}`, {
    tokenKey: "knk_staff_access",
  });
}

// ---------- Orders ----------

export async function fetchAdminOrders(options?: { status?: string; branch?: string }): Promise<AdminOrder[]> {
  const params = new URLSearchParams();
  if (options?.status) params.set("status", options.status);
  if (options?.branch) params.set("branch", options.branch);
  const qs = params.toString();
  return platformFetch<AdminOrder[]>(`/api/admin/orders/${qs ? `?${qs}` : ""}`, {
    tokenKey: "knk_staff_access",
  });
}

// ---------- Staff management ----------

export async function fetchAdminStaff(): Promise<{
  staff: AdminStaffUser[];
  branches: { slug: string; name: string }[];
}> {
  return platformFetch<{
    staff: AdminStaffUser[];
    branches: { slug: string; name: string }[];
  }>("/api/admin/staff/", {
    tokenKey: "knk_staff_access",
  });
}

export async function createAdminStaff(body: {
  username: string;
  password: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  role?: string;
  branches: string[];
}): Promise<AdminStaffUser> {
  return platformFetch<AdminStaffUser>("/api/admin/staff/", {
    method: "POST",
    body: JSON.stringify(body),
    tokenKey: "knk_staff_access",
  });
}

export async function patchAdminStaff(
  id: number,
  body: Partial<AdminStaffUser>
): Promise<AdminStaffUser> {
  return platformFetch<AdminStaffUser>(`/api/admin/staff/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(body),
    tokenKey: "knk_staff_access",
  });
}
