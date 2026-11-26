"use client";

import { useQuery } from "@tanstack/react-query";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import CustomerGate from "@/components/platform/CustomerGate";
import AccountShell, { StatusPill } from "@/components/platform/AccountShell";
import { fetchPaymentHistory } from "@/lib/platform/client";

function PaymentsBody() {
  const { data, isLoading } = useQuery({
    queryKey: ["payment-history"],
    queryFn: fetchPaymentHistory,
  });

  return (
    <AccountShell title="Payments" subtitle="Transaction ledger — like Swiggy & Zomato.">
      {isLoading && <p className="font-mono text-sm text-ink/50">Loading payments…</p>}
      <ul className="divide-y divide-ink/10 border border-ink/10">
        {data?.map((p) => (
          <li key={p.transaction_id} className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <p className="font-display text-xl capitalize">{p.branch}</p>
              <p className="font-mono text-xs text-ink/50">Order #{p.order_id}</p>
              <p className="mt-1 font-mono text-[10px] text-ink/40">{p.transaction_id}</p>
            </div>
            <div className="text-right">
              <p className="font-display text-3xl">₹{p.amount}</p>
              <StatusPill status={p.status} />
            </div>
          </li>
        ))}
        {data?.length === 0 && (
          <li className="p-10 text-center text-ink/50">No payments yet.</li>
        )}
      </ul>
    </AccountShell>
  );
}

export default function PaymentHistoryPage() {
  return (
    <>
      <Nav />
      <CustomerGate>
        <PaymentsBody />
      </CustomerGate>
      <Footer />
    </>
  );
}
