"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  cancelCustomerOrder,
  formatCountdown,
  modifyCustomerOrder,
  type CustomerOrder,
} from "@/lib/platform/orders";
import { writeCartCache } from "@/lib/platform/cart";

export default function OrderGraceActions({
  order,
  onDone,
}: {
  order: Pick<
    CustomerOrder,
    "id" | "can_modify" | "can_cancel" | "seconds_remaining" | "modifiable_until" | "status"
  >;
  onDone?: () => void;
}) {
  const router = useRouter();
  const qc = useQueryClient();
  const [seconds, setSeconds] = useState(order.seconds_remaining ?? 0);

  useEffect(() => {
    const tick = () => {
      if (order.modifiable_until) {
        const rem = Math.max(
          0,
          Math.floor((new Date(order.modifiable_until).getTime() - Date.now()) / 1000)
        );
        setSeconds(rem);
      } else {
        setSeconds(order.seconds_remaining ?? 0);
      }
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [order.id, order.modifiable_until, order.seconds_remaining]);

  const active =
    seconds > 0 &&
    order.status !== "cancelled" &&
    (order.can_modify || order.can_cancel);

  const cancel = useMutation({
    mutationFn: () => cancelCustomerOrder(order.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["customer-orders"] });
      qc.invalidateQueries({ queryKey: ["customer-dashboard"] });
      onDone?.();
    },
  });

  const modify = useMutation({
    mutationFn: () => modifyCustomerOrder(order.id),
    onSuccess: (data) => {
      writeCartCache(data.cart);
      qc.setQueryData(["cart"], data.cart);
      qc.invalidateQueries({ queryKey: ["customer-orders"] });
      router.push("/account/checkout");
    },
  });

  if (!active) return null;

  return (
    <div className="mt-6 rounded-xl border border-mango/40 bg-mango/10 px-4 py-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[10px] uppercase tracking-widest text-ink/55">
          Change or cancel within
        </p>
        <span
          className="font-display text-2xl tabular-nums text-berry"
          aria-live="polite"
          aria-label={`${seconds} seconds remaining`}
        >
          {formatCountdown(seconds)}
        </span>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={modify.isPending || cancel.isPending}
          onClick={() => modify.mutate()}
          className="min-h-10 flex-1 border border-ink bg-ink px-4 font-mono text-[10px] uppercase tracking-widest text-paper hover:bg-berry disabled:opacity-50 sm:flex-none"
        >
          {modify.isPending ? "Loading cart…" : "Modify order"}
        </button>
        <button
          type="button"
          disabled={modify.isPending || cancel.isPending}
          onClick={() => cancel.mutate()}
          className="min-h-10 flex-1 border border-berry px-4 font-mono text-[10px] uppercase tracking-widest text-berry hover:bg-berry/10 disabled:opacity-50 sm:flex-none"
        >
          {cancel.isPending ? "Cancelling…" : "Cancel order"}
        </button>
      </div>
      {(modify.error || cancel.error) && (
        <p className="mt-3 text-sm text-berry">
          {((modify.error || cancel.error) as Error).message}
        </p>
      )}
      <p className="mt-2 font-mono text-[9px] uppercase tracking-widest text-ink/40">
        Modify restores items to your cart so you can edit and checkout again
      </p>
    </div>
  );
}
