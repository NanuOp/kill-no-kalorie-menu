/**
 * KNK REST API client — talks to Django backend (context_KNK_website.md endpoints).
 * Set NEXT_PUBLIC_API_URL (default http://localhost:8000).
 */

function apiBase(): string {
  // Browser: empty = same-origin /api (Next dev rewrite or Django in prod)
  if (typeof window !== "undefined") {
    let base = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
    const host = window.location.hostname;
    if (
      base.includes("trycloudflare.com") &&
      (host === "localhost" || host === "127.0.0.1")
    ) {
      base = "http://localhost:8000";
    }
    return base;
  }
  // Server/build: API_URL for internal Django, else public URL, else localhost
  return (
    process.env.API_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    "http://localhost:8000"
  ).replace(/\/$/, "");
}

type FetchOpts = RequestInit & { params?: Record<string, string | undefined> };

type Paginated<T> = { count: number; next: string | null; previous: string | null; results: T[] };

/** DRF may return a bare array or `{ results: [...] }` depending on pagination. */
export function unwrapList<T>(data: T[] | Paginated<T>): T[] {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray((data as Paginated<T>).results)) return (data as Paginated<T>).results;
  return [];
}

async function api<T>(path: string, opts: FetchOpts = {}): Promise<T> {
  const base = apiBase();
  const url = new URL(
    base ? `${base}${path}` : path,
    base ? undefined : typeof window !== "undefined" ? window.location.origin : "http://localhost:8000"
  );
  if (opts.params) {
    for (const [k, v] of Object.entries(opts.params)) {
      if (v) url.searchParams.set(k, v);
    }
  }
  const { params: _p, ...init } = opts;
  const urlStr = url.toString();
  const res = await fetch(urlStr, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(urlStr.includes("ngrok") ? { "ngrok-skip-browser-warning": "1" } : {}),
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error((err as { detail?: string }).detail ?? "API error");
  }
  return res.json() as Promise<T>;
}

export type ApiBranch = {
  id: number;
  slug: string;
  name: string;
  region: string;
  tagline: string;
  rating: string;
  review_count: number;
  address: string[];
  hours: string;
  phone?: { label: string; href: string };
  price_range: string;
  hero_image: string;
  accent: string;
  menu_pdf: string;
  maps_query: string;
  links: Record<string, string>;
  gst_included: boolean;
  is_active?: boolean;
  menu_notes: string[];
  specials: ApiMenuItem[];
};

export type ApiMenuItem = {
  id: number;
  branch: string;
  category: string;
  name: string;
  price: number | null;
  desc: string;
  flags: Record<string, boolean>;
  season?: "" | "strawberry" | "mango";
  is_available: boolean;
  prep_minutes?: number;
  image?: string;
};

export type ApiMenuCategory = {
  name: string;
  note?: string;
  items: ApiMenuItem[];
};

export type ApiMenuResponse = {
  branch: string;
  gst_included: boolean;
  notes?: string[];
  categories?: ApiMenuCategory[];
  category?: string;
  items?: ApiMenuItem[];
};

export type ApiOrderLine = { menu_item_id: number; quantity: number };

export const knkApi = {
  branch: (city: string) => api<ApiBranch>(`/api/branch/${city}/`),
  branches: async () => unwrapList(await api<ApiBranch[] | Paginated<ApiBranch>>("/api/branches/")),
  menu: (branch: string, category?: string) =>
    api<ApiMenuResponse>("/api/menu/", {
      params: { branch, category },
    }),
  search: (q: string, branch?: string, page = 1, pageSize = 20) =>
    api<{
      q: string;
      count: number;
      page: number;
      page_size: number;
      has_more: boolean;
      results: ApiMenuItem[];
    }>("/api/search/", {
      params: { q, branch, page: String(page), page_size: String(pageSize) },
    }),
  submitReview: (body: { branch: string; author_name: string; rating: number; text: string }) =>
    api("/api/reviews/", { method: "POST", body: JSON.stringify(body) }),
  reserve: (body: {
    branch: string;
    name: string;
    phone: string;
    email?: string;
    party_size: number;
    reserved_at: string;
    notes?: string;
  }) => api("/api/reserve/", { method: "POST", body: JSON.stringify(body) }),
  order: (body: {
    branch: string;
    customer_name: string;
    customer_phone: string;
    notes?: string;
    lines: ApiOrderLine[];
  }) => api("/api/order/", { method: "POST", body: JSON.stringify(body) }),
  orderStatus: (id: number) => api(`/api/order/${id}/`),
  questSettings: () => api<import("@/lib/questSettings").QuestSettings>("/api/quest-settings/"),
};
