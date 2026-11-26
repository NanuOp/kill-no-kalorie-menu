"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/components/cart/CartProvider";
import { useCustomerAuth } from "@/components/platform/CustomerAuthProvider";
import { inr } from "@/lib/platform/cart";
import { validateCartSeasonsWithConfig } from "@/lib/questSettings";
import { useQuestSettings } from "@/lib/useQuestSettings";

export default function CartDrawer() {
  const { cart, drawerOpen, closeDrawer, setQuantity, removeItem, clearCart, error, clearError } =
    useCart();
  const { user } = useCustomerAuth();
  const { settings } = useQuestSettings();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeDrawer();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen, closeDrawer]);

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

  const taxesLabel = cart.gst_included ? "GST (included)" : "Taxes (5%)";

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div className="fixed inset-0 z-[120]">
          <motion.button
            type="button"
            aria-label="Close cart"
            className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
          />
          <motion.aside
            role="dialog"
            aria-label="Your cart"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="absolute bottom-0 right-0 flex max-h-[92vh] w-full max-w-md flex-col rounded-t-3xl bg-paper text-ink shadow-2xl sm:bottom-0 sm:top-0 sm:max-h-none sm:rounded-none sm:rounded-l-3xl"
          >
            <header className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-berry">Your cart</p>
                {cart.branch_label && (
                  <p className="font-mono text-[10px] uppercase tracking-widest text-ink/45">
                    {cart.branch_label}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-xl text-ink/60 hover:bg-ink hover:text-paper"
              >
                ×
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {error && (
                <div className="mb-4 rounded-xl border border-berry/30 bg-berry/10 px-4 py-3 text-sm">
                  <p>{error}</p>
                  {error.includes("Clear cart") && (
                    <button
                      type="button"
                      onClick={() => {
                        clearCart();
                        clearError();
                      }}
                      className="mt-2 font-mono text-[10px] uppercase tracking-widest text-berry underline"
                    >
                      Clear cart
                    </button>
                  )}
                </div>
              )}

              {!seasonBlock.ok && (
                <div className="mb-4 rounded-xl border border-berry/40 bg-berry/10 px-4 py-3 text-sm text-berry">
                  <p className="font-mono text-[10px] uppercase tracking-widest">Seasonal items</p>
                  <ul className="mt-2 list-disc space-y-1 pl-4">
                    {seasonBlock.messages.map((msg) => (
                      <li key={msg}>{msg}</li>
                    ))}
                  </ul>
                  <p className="mt-2 text-ink/70">Remove off-season dishes to checkout.</p>
                </div>
              )}

              {cart.items.length === 0 ? (
                <p className="py-12 text-center font-mono text-xs uppercase tracking-widest text-ink/40">
                  Cart is empty
                </p>
              ) : (
                <ul className="space-y-4">
                  {cart.items.map((line) => (
                    <li key={line.id} className="flex gap-3 border-b border-dashed border-ink/10 pb-4">
                      {line.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={line.image}
                          alt=""
                          className="h-16 w-16 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-ink/5 font-display text-lg uppercase text-ink/30">
                          {line.name.slice(0, 1)}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-medium leading-snug">
                          {line.name}
                          {!line.is_available && (
                            <span className="ml-2 font-mono text-[9px] uppercase text-berry">
                              Unavailable
                            </span>
                          )}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-ink/45">
                          {inr(line.unit_price)} each
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => setQuantity(line.id, line.quantity - 1)}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 text-lg"
                          >
                            −
                          </button>
                          <span className="min-w-[1.5rem] text-center font-mono text-sm">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => setQuantity(line.id, line.quantity + 1)}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 text-lg"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(line.id)}
                            className="ml-auto font-mono text-[9px] uppercase tracking-widest text-ink/40 hover:text-berry"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <p className="shrink-0 font-mono text-sm">{inr(line.line_total)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cart.items.length > 0 && (
              <footer className="border-t border-ink/10 px-6 py-5">
                <dl className="space-y-2 font-mono text-[11px] uppercase tracking-wider">
                  <div className="flex justify-between text-ink/55">
                    <dt>Subtotal</dt>
                    <dd>{inr(cart.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between text-ink/55">
                    <dt>{taxesLabel}</dt>
                    <dd>{cart.gst_included ? "—" : inr(cart.gst_amount)}</dd>
                  </div>
                  <div className="flex justify-between text-base text-ink">
                    <dt>Total</dt>
                    <dd>{inr(cart.total)}</dd>
                  </div>
                  <div className="flex justify-between text-ink/45">
                    <dt>Estimated time</dt>
                    <dd>~{cart.prep_minutes} min</dd>
                  </div>
                </dl>

                {user ? (
                  seasonBlock.ok ? (
                    <Link
                      href="/account/checkout"
                      onClick={closeDrawer}
                      className="mt-5 flex min-h-12 items-center justify-center bg-ink font-mono text-xs uppercase tracking-widest text-paper transition-colors hover:bg-berry"
                    >
                      Checkout
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="mt-5 flex min-h-12 w-full cursor-not-allowed items-center justify-center bg-ink/40 font-mono text-xs uppercase tracking-widest text-paper"
                    >
                      Checkout blocked — off-season items
                    </button>
                  )
                ) : (
                  <Link
                    href="/account/login?next=%2Faccount%2Fcheckout"
                    onClick={closeDrawer}
                    className="mt-5 flex min-h-12 items-center justify-center bg-ink font-mono text-xs uppercase tracking-widest text-paper transition-colors hover:bg-berry"
                  >
                    Login to checkout
                  </Link>
                )}
              </footer>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
