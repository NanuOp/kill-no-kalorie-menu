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
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  clearCustomerSession,
  fetchCustomerDashboard,
  fetchMe,
  getToken,
  loginCustomer,
  registerCustomer,
  touchCustomerSession,
  type AuthUser,
} from "@/lib/platform/client";
import { isCustomerSessionExpired } from "@/lib/platform/session";

type CustomerAuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (body: {
    username: string;
    password: string;
    email?: string;
    phone?: string;
  }) => Promise<void>;
  logout: () => void;
  refresh: () => void;
};

const CustomerAuthContext = createContext<CustomerAuthContextValue | null>(null);

export function CustomerAuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    if (isCustomerSessionExpired()) {
      clearCustomerSession();
      setHasToken(false);
      return;
    }
    setHasToken(!!getToken("knk_access"));
  }, []);

  useEffect(() => {
    if (!hasToken) return;
    let lastTouch = 0;
    const onActivity = () => {
      const now = Date.now();
      if (now - lastTouch < 60_000) return;
      lastTouch = now;
      touchCustomerSession();
    };
    window.addEventListener("pointerdown", onActivity);
    window.addEventListener("keydown", onActivity);
    window.addEventListener("focus", onActivity);
    return () => {
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
      window.removeEventListener("focus", onActivity);
    };
  }, [hasToken]);

  const { data: user, isLoading } = useQuery({
    queryKey: ["customer-me"],
    queryFn: fetchMe,
    enabled: hasToken,
    retry: false,
  });

  useEffect(() => {
    if (hasToken && !isLoading && !user) {
      clearCustomerSession();
      setHasToken(false);
    }
  }, [hasToken, isLoading, user]);

  const login = useCallback(
    async (username: string, password: string) => {
      await loginCustomer(username, password);
      setHasToken(true);
      await qc.invalidateQueries({ queryKey: ["customer-me"] });
      await qc.invalidateQueries({ queryKey: ["customer-dashboard"] });
      await qc.invalidateQueries({ queryKey: ["cart"] });
    },
    [qc]
  );

  const register = useCallback(
    async (body: { username: string; password: string; email?: string; phone?: string }) => {
      await registerCustomer(body);
      await login(body.username, body.password);
    },
    [login]
  );

  const logout = useCallback(() => {
    clearCustomerSession();
    setHasToken(false);
    qc.removeQueries({ queryKey: ["customer-me"] });
    qc.removeQueries({ queryKey: ["customer-dashboard"] });
    qc.removeQueries({ queryKey: ["cart"] });
  }, [qc]);

  const refresh = useCallback(() => {
    qc.invalidateQueries({ queryKey: ["customer-me"] });
    qc.invalidateQueries({ queryKey: ["customer-dashboard"] });
  }, [qc]);

  const value = useMemo(
    () => ({
      user: user ?? null,
      loading: hasToken && isLoading,
      login,
      register,
      logout,
      refresh,
    }),
    [user, hasToken, isLoading, login, register, logout, refresh]
  );

  return <CustomerAuthContext.Provider value={value}>{children}</CustomerAuthContext.Provider>;
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) throw new Error("useCustomerAuth outside provider");
  return ctx;
}

export function useCustomerDashboard() {
  const { user } = useCustomerAuth();
  return useQuery({
    queryKey: ["customer-dashboard"],
    queryFn: fetchCustomerDashboard,
    enabled: !!user,
  });
}
