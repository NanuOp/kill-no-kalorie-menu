"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { CustomerAuthProvider } from "@/components/platform/CustomerAuthProvider";
import { CartProvider } from "@/components/cart/CartProvider";
import CartDrawer from "@/components/cart/CartDrawer";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <CustomerAuthProvider>
        <CartProvider>
          {children}
          <CartDrawer />
        </CartProvider>
      </CustomerAuthProvider>
    </QueryClientProvider>
  );
}
