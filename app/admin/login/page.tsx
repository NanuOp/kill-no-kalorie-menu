"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { clearAdminSession } from "@/components/platform/AdminGate";
import { fetchMe, loginStaff, platformFetch, type AuthUser } from "@/lib/platform/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "/admin/dashboard";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const login = useMutation({
    mutationFn: async () => {
      await loginStaff(username, password);
      const user = await platformFetch<AuthUser>("/api/auth/me/", { tokenKey: "knk_staff_access" });
      if (user.role !== "admin") {
        clearAdminSession();
        throw new Error("Admin access only. Staff should use /staff/login.");
      }
    },
    onSuccess: () => router.push(next),
  });

  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-6 text-paper">
      <form
        className="w-full max-w-md border border-paper/20 p-8"
        onSubmit={(e) => {
          e.preventDefault();
          login.mutate();
        }}
      >
        <Link href="/" className="font-mono text-[10px] uppercase tracking-widest text-paper/40 hover:text-mango">
          ← Site
        </Link>
        <p className="mt-6 font-mono text-xs uppercase tracking-widest text-mango">Admin Portal</p>
        <h1 className="mt-2 font-display text-4xl uppercase">Control Room</h1>
        <p className="mt-2 text-sm text-paper/55">Drupad / admin accounts only</p>
        <input
          className="mt-6 w-full border border-paper/30 bg-transparent px-3 py-2"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
        />
        <input
          type="password"
          className="mt-3 w-full border border-paper/30 bg-transparent px-3 py-2"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />
        {login.isError && <p className="mt-3 text-sm text-berry">{(login.error as Error).message}</p>}
        <button type="submit" className="mt-6 w-full bg-mango py-3 font-mono text-xs uppercase text-ink">
          Sign in
        </button>
        <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-widest text-paper/40">
          Kitchen staff →{" "}
          <Link href="/staff/login" className="text-mango hover:underline">
            Staff login
          </Link>
        </p>
      </form>
    </main>
  );
}
