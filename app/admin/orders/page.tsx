"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import AdminShell from "@/components/platform/AdminShell";
import AdminGate from "@/components/platform/AdminGate";
import { StatusPill } from "@/components/platform/AccountShell";
import { fetchAdminOrders, inr } from "@/lib/platform/admin";
import { CITY_ORDER_LABELS } from "@/lib/menuTypes";
import type { CitySlug } from "@/lib/menuTypes";

const STATUSES = ["", "pending", "preparing", "ready", "completed", "cancelled"];

function OrdersBody() {
  const [status, setStatus] = useState("");
  const [branch, setBranch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-orders", status, branch],
    queryFn: () => fetchAdminOrders({ status: status || undefined, branch: branch || undefined }),
  });

  return (
    <AdminShell title="All orders" subtitle="Filter by city or kitchen status.">
      <div className="mb-6 flex flex-wrap gap-3">
        <select
          value={branch}
          onChange={(e) => setBranch(e.target.value)}
          className="border border-ink/20 bg-white px-3 py-2 font-mono text-xs uppercase"
        >
          <option value="">All cities</option>
          {Object.entries(CITY_ORDER_LABELS).map(([slug, label]) => (
            <option key={slug} value={slug}>
              {label}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border border-ink/20 bg-white px-3 py-2 font-mono text-xs uppercase"
        >
          {STATUSES.map((s) => (
            <option key={s || "all"} value={s}>
              {s ? s.replace(/_/g, " ") : "All statuses"}
            </option>
          ))}
        </select>
      </div>

      {isLoading && <p className="font-mono text-sm text-ink/50">Loading orders…</p>}

      <ul className="space-y-3">
        {data?.map((o) => (
          <li key={o.id} className="border border-ink/10 bg-white/70 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-xl uppercase">KNK-{o.id}</p>
                <p className="text-sm">{o.customer_name}</p>
                <p className="font-mono text-[10px] uppercase tracking-widest text-ink/45">
                  {CITY_ORDER_LABELS[o.branch as CitySlug] ?? o.branch} ·{" "}
                  {new Date(o.created_at).toLocaleString("en-IN")}
                </p>
              </div>
              <div className="text-right">
                <StatusPill status={o.status} />
                <p className="mt-2 font-display text-2xl">{inr(o.total)}</p>
              </div>
            </div>
            <ul className="mt-3 space-y-1 border-t border-dashed border-ink/10 pt-3 text-sm text-ink/70">
              {o.lines.map((line, i) => (
                <li key={i} className="flex justify-between">
                  <span>
                    {line.quantity}× {line.item_name}
                  </span>
                  <span className="font-mono text-xs">{inr(line.line_total)}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
        {data?.length === 0 && (
          <li className="py-12 text-center font-mono text-xs uppercase text-ink/40">No orders match</li>
        )}
      </ul>
    </AdminShell>
  );
}

export default function AdminOrdersPage() {
  return (
    <AdminGate>
      <OrdersBody />
    </AdminGate>
  );
}
