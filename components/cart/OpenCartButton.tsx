"use client";

import { useCart } from "@/components/cart/CartProvider";

export default function OpenCartButton({
  children,
  variant = "nav",
  className = "",
  onAfterClick,
}: {
  children: React.ReactNode;
  variant?: "hero" | "chip" | "nav";
  className?: string;
  onAfterClick?: () => void;
}) {
  const { openDrawer } = useCart();

  return (
    <button
      type="button"
      className={`font-mono text-xs uppercase tracking-widest transition-colors ${
        variant === "hero"
          ? "bg-ink text-paper hover:bg-mango"
          : variant === "chip"
          ? "bg-paper text-ink border border-ink/10 px-4 py-2 hover:bg-ink/5"
          : "bg-ink text-paper hover:bg-mango"
      } ${className}`}
      onClick={() => {
        openDrawer();
        onAfterClick?.();
      }}
    >
      {children}
    </button>
  );
}
