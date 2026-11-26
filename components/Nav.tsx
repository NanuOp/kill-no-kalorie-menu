"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCustomerAuth } from "@/components/platform/CustomerAuthProvider";
import { useCart } from "@/components/cart/CartProvider";
import OpenCartButton from "@/components/cart/OpenCartButton";
import { useBranches } from "@/lib/useBranches";
import type { CitySlug } from "@/lib/menuTypes";

export default function Nav({
  activeCity,
  orderOpensCart,
}: {
  activeCity?: CitySlug;
  /** On city pages, Order opens the in-site cart instead of an external link. */
  orderOpensCart?: boolean;
}) {
  const { user, loading, logout } = useCustomerAuth();
  const { branches } = useBranches();
  const { cart, openDrawer } = useCart();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const useCartOrder = orderOpensCart ?? !!activeCity;
  const accountHref = user ? "/account" : "/account/login";
  const accountLabel = loading ? "…" : user ? "Account" : "Login";

  function handleLogout() {
    logout();
    setOpen(false);
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-paper/10 bg-berry text-paper">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="font-display text-xl uppercase tracking-tighter sm:text-2xl"
        >
          Kill No Kalorie
        </Link>

        <div className="hidden items-center gap-6 font-mono text-xs uppercase tracking-widest md:flex">
          {branches.map((c) => (
            <Link
              key={c.slug}
              href={`/${c.slug}`}
              className={`transition-opacity hover:line-through ${
                activeCity === c.slug ? "text-mango" : "text-paper/90"
              }`}
            >
              {c.name}
            </Link>
          ))}
          <Link href="/search" className="text-paper/90 transition-opacity hover:text-mango">
            Search
          </Link>
          <button
            type="button"
            onClick={openDrawer}
            className="relative border border-paper/40 px-4 py-2 transition-colors hover:bg-paper hover:text-berry"
            aria-label={`Cart, ${cart.item_count} items`}
          >
            Cart
            {cart.item_count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-mango px-1 font-mono text-[10px] text-ink">
                {cart.item_count}
              </span>
            )}
          </button>
          <Link
            href={accountHref}
            className={`border px-4 py-2 transition-colors ${
              user
                ? "border-mango/60 text-mango hover:bg-mango hover:text-ink"
                : "border-paper/40 hover:bg-paper hover:text-berry"
            }`}
          >
            {accountLabel}
          </Link>
          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="border border-paper/20 px-4 py-2 text-paper/70 transition-colors hover:border-paper/50 hover:text-paper"
            >
              Log out
            </button>
          )}
          {useCartOrder ? (
            <OpenCartButton variant="nav">Order</OpenCartButton>
          ) : (
            <Link
              href="/#cities"
              className="border border-paper/40 px-4 py-2 transition-colors hover:bg-paper hover:text-berry"
            >
              Order
            </Link>
          )}
        </div>

        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex h-11 w-11 items-center justify-center md:hidden"
        >
          <div className="space-y-1.5">
            <span
              className={`block h-0.5 w-6 bg-paper transition-transform ${
                open ? "translate-y-2 rotate-45" : ""
              }`}
            />
            <span
              className={`block h-0.5 w-6 bg-paper transition-opacity ${
                open ? "opacity-0" : ""
              }`}
            />
            <span
              className={`block h-0.5 w-6 bg-paper transition-transform ${
                open ? "-translate-y-2 -rotate-45" : ""
              }`}
            />
          </div>
        </button>
      </div>

      {open && (
        <div className="border-t border-paper/10 bg-berry px-6 pb-8 pt-2 md:hidden">
          <div className="flex flex-col gap-1 font-mono text-sm uppercase tracking-widest">
            {branches.map((c) => (
              <Link
                key={c.slug}
                href={`/${c.slug}`}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center border-b border-paper/10"
              >
                {c.name}
                <span className="ml-3 text-paper/40">{c.region.split("·")[0].trim()}</span>
              </Link>
            ))}
            <Link
              href="/search"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center border-b border-paper/10"
            >
              Search
            </Link>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openDrawer();
              }}
              className="flex min-h-11 items-center border-b border-paper/10"
            >
              Cart
              {cart.item_count > 0 && (
                <span className="ml-2 rounded-full bg-mango px-2 font-mono text-[10px] text-ink">
                  {cart.item_count}
                </span>
              )}
            </button>
            <Link
              href={accountHref}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center border-b border-paper/10 text-mango"
            >
              {accountLabel}
            </Link>
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="flex min-h-11 items-center border-b border-paper/10 text-paper/70"
              >
                Log out
              </button>
            )}
            {useCartOrder ? (
              <OpenCartButton
                variant="nav"
                className="mt-4 flex min-h-11 w-full items-center justify-center"
                onAfterClick={() => setOpen(false)}
              >
                Order Online
              </OpenCartButton>
            ) : (
              <Link
                href="/#cities"
                onClick={() => setOpen(false)}
                className="mt-4 flex min-h-11 items-center justify-center border border-paper/40 px-4 transition-colors hover:bg-paper hover:text-berry"
              >
                Order Online
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
