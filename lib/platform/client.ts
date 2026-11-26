/**
 * Auth & API client — talks to Django backend /api/auth/ endpoints.
 */

// ---------- token helpers ----------

export function getToken(key: string): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(key);
}

export function setToken(key: string, token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, token);
}

// ---------- platformFetch ----------

interface PlatformFetchOptions {
  method?: string;
  body?: unknown;
  tokenKey?: string;
  params?: Record<string, string>;
  headers?: Record<string, string>;
}

async function platformFetch<T>(
  path: string,
  opts: PlatformFetchOptions = {}
): Promise<T> {
  const { method = "GET", body, tokenKey = "knk_access", params, headers: extraHeaders } = opts;
  const base = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
  const url = new URL(
    base ? `${base}${path}` : path,
    base ? undefined : typeof window !== "undefined" ? window.location.origin : "http://localhost:8000"
  );
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v) url.searchParams.set(k, v);
    }
  }
  const token = getToken(tokenKey);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (extraHeaders) Object.assign(headers, extraHeaders);
  const res = await fetch(url.toString(), {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    const msg = (err as { detail?: string }).detail ?? "API error";
    if (res.status === 401 || res.status === 403) {
      // Token expired or invalid — clear session
      if (typeof window !== "undefined") {
        localStorage.removeItem(tokenKey);
      }
    }
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

// ---------- AuthUser type ----------

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  phone: string;
  role: string;
  branches: string[];
  first_name: string;
  last_name: string;
}

interface TokenResponse {
  access: string;
  refresh: string;
  user: AuthUser;
}

// ---------- Customer auth ----------

export async function fetchMe(): Promise<AuthUser> {
  return platformFetch<AuthUser>("/api/auth/me/");
}

export async function loginCustomer(
  username: string,
  password: string
): Promise<AuthUser> {
  const res = await platformFetch<TokenResponse>(
    "/api/auth/login/",
    {
      method: "POST",
      body: { username, password },
      tokenKey: "knk_access",
    }
  );
  setToken("knk_access", res.access);
  setToken("knk_refresh", res.refresh);
  return res.user;
}

export async function registerCustomer(body: {
  username: string;
  password: string;
  email?: string;
  phone?: string;
}): Promise<AuthUser> {
  const res = await platformFetch<TokenResponse>(
    "/api/auth/register/",
    {
      method: "POST",
      body,
      tokenKey: "knk_access",
    }
  );
  setToken("knk_access", res.access);
  setToken("knk_refresh", res.refresh);
  return res.user;
}

export async function fetchCustomerDashboard(): Promise<{
  total_orders: number;
  recent_orders: unknown[];
}> {
  return platformFetch("/api/customer/dashboard/");
}

// ---------- Customer order type ----------

export interface CustomerOrder {
  id: number;
  branch: string;
  lines: {
    quantity: number;
    item_name: string;
    line_total: number;
  }[];
  status: string;
  total: number;
}

export async function fetchCustomerOrders(): Promise<{
  count: number;
  next: string | null;
  previous: string | null;
  results: CustomerOrder[];
}> {
  return platformFetch("/api/customer/orders/");
}

// ---------- Staff auth ----------

export async function loginStaff(
  username: string,
  password: string
): Promise<AuthUser> {
  const res = await platformFetch<TokenResponse>(
    "/api/auth/staff/login/",
    {
      method: "POST",
      body: { username, password },
      tokenKey: "knk_staff_access",
    }
  );
  setToken("knk_staff_access", res.access);
  setToken("knk_staff_refresh", res.refresh);
  return res.user;
}

// ---------- Payments ----------

// ---------- Payment type ----------

export interface Payment {
  transaction_id: string;
  branch: string;
  order_id: number;
  amount: number;
  status: string;
}

export async function fetchPaymentHistory(): Promise<Payment[]> {
  return platformFetch("/api/payments/history/");
}

// ---------- Password ----------

export async function requestPasswordReset(body: {
  username?: string;
  email?: string;
}): Promise<{ dev_reset_url?: string; uid?: string; token?: string; detail?: string }> {
  return platformFetch("/api/auth/forgot-password/", {
    method: "POST",
    body,
  });
}

export async function resetPassword(body: {
  uid: string;
  token: string;
  password: string;
}): Promise<{ detail: string }> {
  return platformFetch("/api/auth/reset-password/", {
    method: "POST",
    body,
  });
}

// ---------- Search ----------

export interface SearchHit {
  type: string;
  id?: number;
  slug?: string;
  title: string;
  subtitle?: string;
}

export async function globalSearch(
  q: string,
  branch?: string,
  page = 1,
  pageSize = 20
): Promise<{
  q: string;
  branch: string | null;
  count: number;
  page: number;
  page_size: number;
  has_more: boolean;
  results: SearchHit[];
}> {
  return platformFetch("/api/search/global/", {
    params: { q, branch: branch ?? "", page: String(page), page_size: String(pageSize) },
  });
}

// ---------- Re-export platformFetch ----------

export { platformFetch };

// ---------- Re-export session helpers (used by CustomerAuthProvider) ----------

export {
  clearCustomerSession,
  touchCustomerSession,
  isCustomerSessionExpired,
} from "./session";
