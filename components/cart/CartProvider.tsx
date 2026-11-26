"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCustomerAuth } from "@/components/platform/CustomerAuthProvider";
import {
  EMPTY_CART,
  addCartItem,
  clearCartRemote,
  fetchCart,
  patchCartItem,
  readCartCache,
  removeCartItem,
  type CartSnapshot,
  writeCartCache,
} from "@/lib/platform/cart";

type CartContextValue = {
  cart: CartSnapshot;
  loading: boolean;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (menuItemId: number, citySlug: string) => Promise<void>;
  setQuantity: (cartItemId: number, quantity: number) => Promise<void>;
  removeItem: (cartItemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  error: string | null;
  clearError: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function applyCart(qc: ReturnType<typeof useQueryClient>, cart: CartSnapshot) {
  writeCartCache(cart);
  qc.setQueryData(["cart"], cart);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useCustomerAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const cached = readCartCache();
    if (cached) qc.setQueryData(["cart"], cached);
    setHydrated(true);
  }, [qc]);

  const { data: cart = readCartCache() ?? EMPTY_CART, isLoading } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const remote = await fetchCart();
      writeCartCache(remote);
      return remote;
    },
    enabled: !!user && hydrated,
    staleTime: 30_000,
  });

  const requireAuth = useCallback(
    (citySlug?: string) => {
      const next = citySlug ? `/${citySlug}#menu` : "/account/checkout";
      router.push(`/account/login?next=${encodeURIComponent(next)}`);
    },
    [router]
  );

  const addMutation = useMutation({
    mutationFn: ({ menuItemId }: { menuItemId: number }) => addCartItem(menuItemId),
    onSuccess: (next) => {
      applyCart(qc, next);
      setDrawerOpen(true);
      setError(null);
    },
    onError: (err: Error) => setError(err.message),
  });

  const addItem = useCallback(
    async (menuItemId: number, _citySlug: string) => {
      if (!user) {
        requireAuth(_citySlug);
        return;
      }
      await addMutation.mutateAsync({ menuItemId });
    },
    [user, requireAuth, addMutation]
  );

  const setQuantity = useCallback(
    async (cartItemId: number, quantity: number) => {
      if (!user) {
        requireAuth();
        return;
      }
      const next =
        quantity <= 0 ? await removeCartItem(cartItemId) : await patchCartItem(cartItemId, quantity);
      applyCart(qc, next);
      setError(null);
    },
    [user, requireAuth, qc]
  );

  const removeItem = useCallback(
    async (cartItemId: number) => {
      if (!user) return;
      const next = await removeCartItem(cartItemId);
      applyCart(qc, next);
    },
    [user, qc]
  );

  const clearCart = useCallback(async () => {
    if (!user) {
      applyCart(qc, EMPTY_CART);
      return;
    }
    const next = await clearCartRemote();
    applyCart(qc, next);
    setError(null);
  }, [user, qc]);

  const value = useMemo(
    () => ({
      cart,
      loading: !!user && isLoading,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      addItem,
      setQuantity,
      removeItem,
      clearCart,
      error,
      clearError: () => setError(null),
    }),
    [cart, user, isLoading, drawerOpen, addItem, setQuantity, removeItem, clearCart, error]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart outside CartProvider");
  return ctx;
}
