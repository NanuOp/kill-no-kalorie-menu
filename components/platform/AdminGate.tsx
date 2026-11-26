"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getToken, platformFetch, type AuthUser } from "@/lib/platform/client";

export function clearAdminSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("knk_staff_access");
}

export default function AdminGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const hasToken = !!getToken("knk_staff_access");

  const { data: user, isLoading, isError } = useQuery({
    queryKey: ["admin-me"],
    queryFn: () => platformFetch<AuthUser>("/api/auth/me/", { tokenKey: "knk_staff_access" }),
    enabled: hasToken,
    retry: false,
  });

  useEffect(() => {
    if (!hasToken) {
      router.replace(`/admin/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!isLoading && (isError || !user || user.role !== "admin")) {
      clearAdminSession();
      router.replace(`/admin/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [hasToken, isLoading, isError, user, router, pathname]);

  if (!hasToken || isLoading || !user || user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink font-mono text-xs uppercase tracking-widest text-paper/50">
        Verifying admin access…
      </div>
    );
  }

  return <>{children}</>;
}

export function AdminSignOutLink() {
  return (
    <button
      type="button"
      onClick={() => {
        clearAdminSession();
        window.location.href = "/admin/login";
      }}
      className="font-mono text-[10px] uppercase tracking-widest text-ink/45 hover:text-berry"
    >
      Sign out
    </button>
  );
}
