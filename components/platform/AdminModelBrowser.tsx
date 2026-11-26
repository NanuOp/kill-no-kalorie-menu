"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { fetchAdminRegistry } from "@/lib/platform/adminCrud";

export default function AdminModelBrowser() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-registry"],
    queryFn: fetchAdminRegistry,
  });

  if (isLoading) {
    return <p className="font-mono text-sm text-ink/50">Loading admin models…</p>;
  }

  return (
    <div className="space-y-8">
      {data?.map((app) => (
        <section key={app.app_label}>
          <h2 className="font-display text-2xl uppercase tracking-tight">{app.name}</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {app.models.map((m) => (
              <li key={`${m.app_label}.${m.model}`}>
                <Link
                  href={`/admin/data/${m.app_label}/${m.model}`}
                  className="flex items-center justify-between border border-ink/10 bg-white/70 px-4 py-3 transition-colors hover:border-mango/40 hover:bg-mango/5"
                >
                  <span className="font-medium">{m.name}</span>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-ink/40">
                    {m.permissions.add ? "Add" : ""}
                    {m.permissions.change ? " · Edit" : ""}
                    {m.permissions.delete ? " · Del" : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
