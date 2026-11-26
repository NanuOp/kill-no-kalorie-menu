import { platformFetch } from "@/lib/platform/client";

export type AdminModelPerm = { view: boolean; add: boolean; change: boolean; delete: boolean };

export type AdminRegistryModel = {
  app_label: string;
  model: string;
  name: string;
  permissions: AdminModelPerm;
  list_display: string[];
};

export type AdminRegistryApp = {
  app_label: string;
  name: string;
  models: AdminRegistryModel[];
};

export type AdminFieldMeta = {
  name: string;
  type: string;
  required: boolean;
  readonly: boolean;
  choices?: { value: string | number | boolean; label: string }[] | null;
  related?: string;
};

export function fetchAdminRegistry() {
  return platformFetch<AdminRegistryApp[]>("/api/admin/registry/", { tokenKey: "knk_staff_access" });
}

export function fetchAdminModelList(app: string, model: string, q?: string) {
  const qs = q ? `?q=${encodeURIComponent(q)}` : "";
  const path = qs ? `/api/admin/data/${app}/${model}/${qs}` : `/api/admin/data/${app}/${model}/`;
  return platformFetch<{
    count: number;
    results: Record<string, unknown>[];
    list_display: string[];
    permissions: AdminModelPerm;
  }>(path, { tokenKey: "knk_staff_access" });
}

export function fetchAdminModelMeta(app: string, model: string) {
  return platformFetch<{ fields: AdminFieldMeta[]; permissions: AdminModelPerm }>(
    `/api/admin/data/${app}/${model}/meta/`,
    { tokenKey: "knk_staff_access" }
  );
}

export function fetchAdminModelRow(app: string, model: string, id: number) {
  return platformFetch<Record<string, unknown>>(`/api/admin/data/${app}/${model}/${id}/`, {
    tokenKey: "knk_staff_access",
  });
}

export function createAdminModelRow(app: string, model: string, body: Record<string, unknown>) {
  return platformFetch<Record<string, unknown>>(`/api/admin/data/${app}/${model}/`, {
    method: "POST",
    tokenKey: "knk_staff_access",
    body: JSON.stringify(body),
  });
}

export function updateAdminModelRow(app: string, model: string, id: number, body: Record<string, unknown>) {
  return platformFetch<Record<string, unknown>>(`/api/admin/data/${app}/${model}/${id}/`, {
    method: "PATCH",
    tokenKey: "knk_staff_access",
    body: JSON.stringify(body),
  });
}

export function deleteAdminModelRow(app: string, model: string, id: number) {
  return platformFetch<void>(`/api/admin/data/${app}/${model}/${id}/`, {
    method: "DELETE",
    tokenKey: "knk_staff_access",
  });
}

export function modelPath(app: string, model: string) {
  return `/admin/data/${app}/${model}`;
}

export function modelRowPath(app: string, model: string, id: number | "new") {
  return `/admin/data/${app}/${model}/${id}`;
}

export function cellText(value: unknown): string {
  if (value == null) return "—";
  if (typeof value === "object" && value !== null && "display" in value) {
    return String((value as { display: string }).display);
  }
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}
