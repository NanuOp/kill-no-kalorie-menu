"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { StatusPill } from "@/components/platform/AccountShell";
import { cityDisplayName } from "@/lib/menuTypes";
import {
  fetchAdminAnalytics,
  inr,
  type AnalyticsPeriod,
  type RevenueBucket,
} from "@/lib/platform/admin";

function BarChart({
  data,
  valueKey,
  max,
}: {
  data: RevenueBucket[];
  valueKey: "revenue" | "orders";
  max?: number;
}) {
  const peak = max ?? Math.max(...data.map((d) => d[valueKey]), 1);
  return (
    <div className="flex h-40 items-end gap-1 border-b border-ink/10 pb-1">
      {data.map((d) => (
        <div key={d.label} className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <div
            className="w-full rounded-t bg-mango/80 transition-all"
            style={{ height: `${(d[valueKey] / peak) * 100}%`, minHeight: d[valueKey] ? 4 : 0 }}
            title={`${d.label}: ${valueKey === "revenue" ? inr(d.revenue) : d.orders}`}
          />
          <span className="truncate font-mono text-[8px] uppercase tracking-wider text-ink/40">
            {d.label}
          </span>
        </div>
      ))}
      {data.length === 0 && (
        <p className="w-full py-8 text-center font-mono text-xs uppercase text-ink/35">No data</p>
      )}
    </div>
  );
}

function HourChart({ hours }: { hours: { hour: number; orders: number }[] }) {
  const peak = Math.max(...hours.map((h) => h.orders), 1);
  return (
    <div className="flex h-32 items-end gap-0.5">
      {hours.map((h) => (
        <div
          key={h.hour}
          className="flex-1 rounded-t bg-berry/70"
          style={{ height: `${(h.orders / peak) * 100}%`, minHeight: h.orders ? 3 : 0 }}
          title={`${h.hour}:00 — ${h.orders} orders`}
        />
      ))}
    </div>
  );
}

const PERIODS: { id: AnalyticsPeriod; label: string }[] = [
  { id: "day", label: "Day" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "year", label: "Year" },
];

export default function AdminDashboard() {
  const [period, setPeriod] = useState<AnalyticsPeriod>("month");
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["admin-analytics", period],
    queryFn: () => fetchAdminAnalytics(period),
    refetchInterval: 30_000,
  });

  if (isLoading) {
    return <p className="font-mono text-sm text-ink/50">Loading analytics…</p>;
  }

  if (isError) {
    return <p className="text-sm text-berry">{(error as Error).message}</p>;
  }

  if (!data) return null;

  const maxBranchRevenue = Math.max(...data.orders_by_branch.map((b) => b.revenue ?? 0), 1);

  return (
    <>
      <div className="flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-widest">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPeriod(p.id)}
            className={`rounded-full px-4 py-2 ${
              period === p.id ? "bg-ink text-paper" : "bg-ink/5 text-ink/55 hover:bg-ink/10"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-ink/15 bg-white/80 p-5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink/45">Revenue</p>
          <p className="mt-2 font-display text-3xl">{inr(data.revenue)}</p>
          <p className="mt-1 font-mono text-[9px] uppercase text-ink/35">{period} view</p>
        </div>
        <div className="border border-ink/15 bg-white/80 p-5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink/45">Orders</p>
          <p className="mt-2 font-display text-3xl">{data.orders_total}</p>
          <p className="mt-1 font-mono text-[9px] uppercase text-ink/35">{data.orders_today} today</p>
        </div>
        <div className="border border-ink/15 bg-white/80 p-5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink/45">Active kitchen</p>
          <p className="mt-2 font-display text-3xl">{data.active_orders}</p>
        </div>
        <div className="border border-ink/15 bg-white/80 p-5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink/45">Refunds pending</p>
          <p className="mt-2 font-display text-3xl">{data.refunds_pending}</p>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-2xl uppercase tracking-tight">Revenue trend</h2>
        <BarChart data={data.revenue_series} valueKey="revenue" />
      </section>

      <section className="mt-10 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-tight">Peak hours (IST)</h2>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-ink/45">
            {data.peak_hour
              ? `Busiest ~${String(data.peak_hour.hour).padStart(2, "0")}:00`
              : "No orders in period"}
            {data.slow_hour
              ? ` · Quietest ~${String(data.slow_hour.hour).padStart(2, "0")}:00`
              : ""}
          </p>
          <div className="mt-4">
            <HourChart hours={data.orders_by_hour} />
          </div>
        </div>
        <div>
          <h2 className="font-display text-2xl uppercase tracking-tight">By weekday</h2>
          <ul className="mt-4 space-y-2">
            {data.orders_by_weekday.map((d) => (
              <li key={d.day} className="flex items-center gap-3">
                <span className="w-10 font-mono text-xs uppercase text-ink/50">{d.day}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink/10">
                  <div
                    className="h-full bg-berry/70"
                    style={{
                      width: `${(d.orders / Math.max(...data.orders_by_weekday.map((x) => x.orders), 1)) * 100}%`,
                    }}
                  />
                </div>
                <span className="w-8 text-right font-mono text-xs">{d.orders}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-10 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-tight">Top sellers</h2>
          <ul className="mt-4 space-y-2">
            {data.top_items.map((row, i) => (
              <li
                key={row.item_name}
                className="flex justify-between border-b border-dashed border-ink/10 pb-2 text-sm"
              >
                <span>
                  <span className="font-mono text-ink/35">{i + 1}.</span> {row.item_name}
                </span>
                <span className="font-mono text-xs text-ink/50">
                  {row.quantity} · {inr(row.revenue ?? 0)}
                </span>
              </li>
            ))}
            {data.top_items.length === 0 && (
              <li className="font-mono text-xs uppercase text-ink/40">No line items yet</li>
            )}
          </ul>
        </div>
        <div>
          <h2 className="font-display text-2xl uppercase tracking-tight">Slow movers</h2>
          <ul className="mt-4 space-y-2">
            {data.least_items.map((row) => (
              <li
                key={row.item_name}
                className="flex justify-between border-b border-dashed border-ink/10 pb-2 text-sm"
              >
                <span>{row.item_name}</span>
                <span className="font-mono text-xs text-ink/50">{row.quantity} sold</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl uppercase tracking-tight">By city</h2>
        <ul className="mt-4 space-y-3">
          {data.orders_by_branch.map((row) => (
            <li key={row.branch__slug}>
              <div className="mb-1 flex justify-between font-mono text-xs uppercase tracking-widest text-ink/50">
                <span>{cityDisplayName(row.branch__slug)}</span>
                <span>
                  {row.count} orders · {inr(row.revenue ?? 0)}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-ink/10">
                <div
                  className="h-full bg-mango transition-all"
                  style={{ width: `${((row.revenue ?? 0) / maxBranchRevenue) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl uppercase tracking-tight">Recent orders</h2>
          <Link href="/admin/orders" className="font-mono text-xs uppercase tracking-widest text-berry">
            View all
          </Link>
        </div>
        <ul className="mt-4 space-y-2">
          {data.recent_orders.map((o) => (
            <li
              key={o.id}
              className="flex flex-wrap items-center justify-between gap-3 border border-ink/10 bg-white/60 px-4 py-3"
            >
              <div>
                <p className="font-display text-lg uppercase">KNK-{o.id}</p>
                <p className="font-mono text-[10px] uppercase tracking-widest text-ink/45">
                  {cityDisplayName(o.branch)} · {o.customer_name}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusPill status={o.status} />
                <span className="font-display text-xl">{inr(o.total)}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
