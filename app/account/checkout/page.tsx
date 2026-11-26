"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import CustomerGate from "@/components/platform/CustomerGate";
import { useCart } from "@/components/cart/CartProvider";
import { useCustomerAuth } from "@/components/platform/CustomerAuthProvider";
import { cityDisplayName } from "@/lib/menuTypes";
import { checkoutCart, EMPTY_CART, inr, writeCartCache, type CheckoutResult } from "@/lib/platform/cart";
import type { CustomerOrder } from "@/lib/platform/orders";
import OrderGraceActions from "@/components/platform/OrderGraceActions";
import { validateCartSeasonsWithConfig } from "@/lib/questSettings";
import { useQuestSettings } from "@/lib/useQuestSettings";
import {
  createRazorpayOrder,
  openRazorpayCheckout,
  razorpayKeyId,
  verifyRazorpayPayment,
} from "@/lib/platform/razorpay";

function CheckoutInner() {
  const { cart } = useCart();
  const { user } = useCustomerAuth();
  const { settings } = useQuestSettings();
  const qc = useQueryClient();
  const [name, setName] = useState(
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.username || ""
  );
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [notes, setNotes] = useState("");
  const [saveAddress, setSaveAddress] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<CustomerOrder | null>(null);
  const [payError, setPayError] = useState<string | null>(null);

  const cityLabel =
    cart.branch_label ??
    (cart.branch ? cityDisplayName(cart.branch) : "");

  const seasonBlock = useMemo(
    () =>
      validateCartSeasonsWithConfig(
        cart.items.map((line) => ({
          name: line.name,
          season: line.season || undefined,
        })),
        settings
      ),
    [cart.items, settings]
  );

  const submit = useMutation({
    mutationFn: async () => {
      setPayError(null);
      const checkout: CheckoutResult = await checkoutCart({
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        notes: notes.trim(),
        save_address: saveAddress,
        address_line1: line1.trim(),
        address_line2: line2.trim(),
        address_city: city.trim(),
      });

      const amountPaise = checkout.payment.amount_paise ?? checkout.payment.amount * 100;
      const rzOrder = await createRazorpayOrder(amountPaise, checkout.payment.transaction_id);
      const keyId = rzOrder.key_id || razorpayKeyId();
      if (!keyId) throw new Error("Razorpay is not configured on the server.");

      await openRazorpayCheckout({
        orderId: rzOrder.order_id,
        amountPaise: rzOrder.amount,
        currency: rzOrder.currency,
        keyId,
        name: name.trim(),
        email: user?.email,
        phone: phone.trim(),
        description: `Order ${checkout.order_number}`,
        onDismiss: () => setPayError("Payment cancelled. Your order is saved — try paying again from orders."),
        onFailure: (msg) => setPayError(msg),
        onSuccess: async (response) => {
          const verified = await verifyRazorpayPayment(response);
          writeCartCache(EMPTY_CART);
          qc.setQueryData(["cart"], EMPTY_CART);
          setOrderNumber(checkout.order_number);
          setPlacedOrder(verified.order as CustomerOrder);
        },
      });

      return checkout;
    },
  });

  if (orderNumber && placedOrder) {
    return (
      <main className="min-h-screen bg-paper px-6 py-16 text-ink">
        <div className="mx-auto max-w-lg text-center">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-berry">Order placed</p>
          <h1 className="mt-4 font-display text-5xl uppercase tracking-tight">{orderNumber}</h1>
          <p className="mt-4 text-ink/60">Payment received. Kitchen has your order.</p>
          <OrderGraceActions order={placedOrder} />
          <Link
            href="/account/orders"
            className="mt-8 inline-flex min-h-12 items-center bg-ink px-8 font-mono text-xs uppercase tracking-widest text-paper hover:bg-berry"
          >
            View orders
          </Link>
        </div>
      </main>
    );
  }

  if (!cart.items.length) {
    return (
      <main className="min-h-screen bg-paper px-6 py-16 text-ink">
        <div className="mx-auto max-w-lg text-center">
          <h1 className="font-display text-4xl uppercase">Checkout</h1>
          <p className="mt-4 text-ink/55">Your cart is empty.</p>
          <Link href="/#cities" className="mt-6 inline-block font-mono text-xs uppercase tracking-widest text-berry">
            Browse menus
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-paper px-6 py-12 text-ink">
      <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-2">
        <section>
          <Link href="/" className="font-mono text-xs uppercase tracking-widest text-ink/45 hover:text-berry">
            ← Back
          </Link>
          <h1 className="mt-4 font-display text-4xl uppercase tracking-tight">Checkout</h1>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-ink/45">
            {cityLabel}
          </p>

          <form
            className="mt-8 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!seasonBlock.ok) return;
              submit.mutate();
            }}
          >
            <label className="block">
              <span className="font-mono text-[10px] uppercase tracking-widest text-ink/45">Name</span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full border border-ink/15 bg-white px-4 py-3"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[10px] uppercase tracking-widest text-ink/45">Phone</span>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full border border-ink/15 bg-white px-4 py-3"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[10px] uppercase tracking-widest text-ink/45">
                Address line 1
              </span>
              <input
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                className="mt-1 w-full border border-ink/15 bg-white px-4 py-3"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[10px] uppercase tracking-widest text-ink/45">
                Address line 2
              </span>
              <input
                value={line2}
                onChange={(e) => setLine2(e.target.value)}
                className="mt-1 w-full border border-ink/15 bg-white px-4 py-3"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[10px] uppercase tracking-widest text-ink/45">City</span>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder={cityLabel}
                className="mt-1 w-full border border-ink/15 bg-white px-4 py-3"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[10px] uppercase tracking-widest text-ink/45">Notes</span>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="mt-1 w-full border border-ink/15 bg-white px-4 py-3"
              />
            </label>
            <label className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-ink/55">
              <input
                type="checkbox"
                checked={saveAddress}
                onChange={(e) => setSaveAddress(e.target.checked)}
              />
              Save address
            </label>
            {(submit.error || payError) && (
              <p className="text-sm text-berry">
                {payError ?? (submit.error as Error).message}
              </p>
            )}
            {!seasonBlock.ok && (
              <div className="rounded-xl border border-berry/40 bg-berry/10 px-4 py-3 text-sm text-berry">
                <p className="font-mono text-[10px] uppercase tracking-widest">Cannot checkout</p>
                <ul className="mt-2 list-disc space-y-1 pl-4">
                  {seasonBlock.messages.map((msg) => (
                    <li key={msg}>{msg}</li>
                  ))}
                </ul>
              </div>
            )}
            <button
              type="submit"
              disabled={submit.isPending || !seasonBlock.ok}
              className="w-full min-h-12 bg-ink font-mono text-xs uppercase tracking-widest text-paper hover:bg-berry disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submit.isPending
                ? "Processing payment…"
                : !seasonBlock.ok
                  ? "Remove off-season items"
                  : "Pay & place order"}
            </button>
          </form>
        </section>

        <aside className="rounded-2xl border border-ink/10 bg-white/70 p-6">
          <h2 className="font-display text-2xl uppercase">Order summary</h2>
          <ul className="mt-6 space-y-3">
            {cart.items.map((line) => (
              <li key={line.id} className="flex justify-between text-sm">
                <span>
                  {line.quantity} × {line.name}
                </span>
                <span className="font-mono">{inr(line.line_total)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-6 space-y-2 border-t border-dashed border-ink/15 pt-4 font-mono text-[11px] uppercase tracking-wider">
            <div className="flex justify-between text-ink/55">
              <dt>Subtotal</dt>
              <dd>{inr(cart.subtotal)}</dd>
            </div>
            <div className="flex justify-between text-ink/55">
              <dt>{cart.gst_included ? "GST (included)" : "Taxes"}</dt>
              <dd>{cart.gst_included ? "—" : inr(cart.gst_amount)}</dd>
            </div>
            <div className="flex justify-between text-base text-ink">
              <dt>Grand total</dt>
              <dd>{inr(cart.total)}</dd>
            </div>
            <div className="flex justify-between text-ink/45">
              <dt>Estimated prep</dt>
              <dd>~{cart.prep_minutes} min</dd>
            </div>
          </dl>
          <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-ink/40">
            Secured by Razorpay
          </p>
        </aside>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <CustomerGate>
      <CheckoutInner />
    </CustomerGate>
  );
}
