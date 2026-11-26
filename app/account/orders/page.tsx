"use client";

import { useQuery } from "@tanstack/react-query";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import CustomerGate from "@/components/platform/CustomerGate";
import AccountShell, { StatusPill } from "@/components/platform/AccountShell";
import { fetchCustomerOrders } from "@/lib/platform/client";
import OrderGraceActions from "@/components/platform/OrderGraceActions";

function OrdersBody() {
  const { data, isLoading } = useQuery({
    queryKey: ["customer-orders"],
    queryFn: fetchCustomerOrders,
  });

  return (
    <AccountShell title="Your orders" subtitle="Track takeaway orders in real time.">
      {isLoading && <p className="font-mono text-sm text-ink/50">Loading orders…</p>}
      <ul className="space-y-4">
        {data?.results?.map((o) => (
          <li key={o.id} className="border border-ink/10 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-2xl uppercase">Order #{o.id}</p>
                <p className="font-mono text-xs uppercase tracking-widest text-ink/50">{o.branch}</p>
              </div>
              <StatusPill status={o.status} />
            </div>
            <ul className="mt-4 space-y-1 border-t border-ink/10 pt-4 text-sm">
              {o.lines.map((line, i) => (
                <li key={i} className="flex justify-between">
                  <span>
                    {line.quantity}× {line.item_name}
                  </span>
                  <span className="font-mono text-xs">₹{line.line_total}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-right font-display text-3xl">₹{o.total}</p>
            <OrderGraceActions order={o} />
          </li>
        ))}
        {data?.results?.length === 0 && (
          <li className="border border-dashed border-ink/20 p-10 text-center text-ink/50">No orders linked to this account yet.</li>
        )}
      </ul>
    </AccountShell>
  );
}

export default function CustomerOrdersPage() {
  return (
    <>
      <Nav />
      <CustomerGate>
        <OrdersBody />
      </CustomerGate>
      <Footer />
    </>
  );
}
