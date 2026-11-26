"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { cityDisplayName } from "@/lib/menuTypes";
import { fetchAdminOrders, inr } from "@/lib/platform/admin";

export default function StaffDashboard({ city }: { city: string }) {
  const [status, setStatus] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["staff-orders", city, status],
    queryFn: () => fetchAdminOrders({ status: status || undefined, branch: city }),
  });

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl uppercase tracking-tight">
            {cityDisplayName(city)} — Kitchen
          </h1>
          <p className="font-mono text-xs text-ink/45">Live order queue for {cityDisplayName(city)}</p>
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border border-ink/20 bg-white px-3 py-2 font-mono text-xs uppercase"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="preparing">Preparing</option>
          <option value="ready">Ready</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-4">
        <div className="border border-ink/10 bg-white/80 p-5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink/45">Total</p>
          <p className="mt-2 font-display text-3xl">{data?.length ?? 0}</p>
        </div>
        <div className="border border-ink/10 bg-white/80 p-5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink/45">Pending</p>
          <p className="mt-2 font-display text-3xl">
            {data?.filter((o) => o.status === "pending").length ?? 0}
          </p>
        </div>
        <div className="border border-ink/10 bg-white/80 p-5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink/45">Preparing</p>
          <p className="mt-2 font-display text-3xl">
            {data?.filter((o) => o.status === "preparing").length ?? 0}
          </p>
        </div>
        <div className="border border-ink/10 bg-white/80 p-5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink/45">Ready</p>
          <p className="mt-2 font-display text-3xl">
            {data?.filter((o) => o.status === "ready").length ?? 0}
          </p>
        </div>
      </div>

      {isLoading && <p className="mt-8 font-mono text-sm text-ink/50">Loading orders…</p>}

      <ul className="mt-8 space-y-4">
        {data?.map((o) => (
          <li key={o.id} className="border border-ink/10 bg-white/70 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-xl uppercase">KNK-{o.id}</p>
                <p className="font-mono text-xs text-ink/50">{o.customer_name}</p>
                <p className="font-mono text-[10px] text-ink/45">
                  {o.lines?.length ?? 0} items · {inr(o.total)}
                </p>
              </div>
              <div className="font-mono text-xs uppercase text-ink/45">
                {new Date(o.created_at).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>
          </li>
        ))}
        {!isLoading && data?.length === 0 && (
          <li className="border border-dashed border-ink/20 p-10 text-center text-ink/50">
            No orders for {cityDisplayName(city)}
          </li>
        )}
      </ul>
    </div>
  );
}
