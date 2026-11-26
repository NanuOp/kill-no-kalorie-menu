"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCustomerAuth } from "@/components/platform/CustomerAuthProvider";

export default function CustomerGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useCustomerAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/account/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [loading, user, router, pathname]);

  if (loading || !user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center font-mono text-xs uppercase tracking-widest text-ink/50">
        Loading account…
      </div>
    );
  }

  return <>{children}</>;
}
