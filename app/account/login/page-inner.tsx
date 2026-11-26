"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCustomerAuth } from "@/components/platform/CustomerAuthProvider";

export default function CustomerLoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "/account";
  const { login, register } = useCustomerAuth();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const submit = useMutation({
    mutationFn: async () => {
      if (tab === "login") await login(username, password);
      else await register({ username, password, email: email || undefined, phone: phone || undefined });
    },
    onSuccess: () => router.push(next),
  });

  return (
    <main className="min-h-screen bg-ink text-paper">
      <div className="mx-auto grid min-h-screen max-w-6xl lg:grid-cols-2">
        <section className="relative hidden overflow-hidden bg-berry p-12 lg:flex lg:flex-col lg:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.35em] text-mango">Kill No Kalorie</p>
            <h1 className="mt-6 font-display text-6xl uppercase leading-[0.9] tracking-tighter">
              Your
              <br />
              Indulgence
              <br />
              Passport
            </h1>
            <p className="mt-6 max-w-sm text-paper/70">
              Track orders, payments, and invoices across Thane, Gandhidham & Chennai.
            </p>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-paper/40">
            Pure veg · Three cities · One craving
          </p>
          <div className="pointer-events-none absolute -right-16 top-20 h-64 w-64 rounded-full bg-mango/20 blur-3xl" />
        </section>

        <section className="flex flex-col justify-center px-6 py-12 sm:px-12">
          <Link href="/" className="mb-8 font-mono text-xs uppercase tracking-widest text-paper/50 hover:text-mango">
            ← Back to site
          </Link>

          <div className="flex gap-6 font-mono text-xs uppercase tracking-widest">
            <button
              type="button"
              onClick={() => setTab("login")}
              className={tab === "login" ? "text-mango" : "text-paper/50"}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setTab("register")}
              className={tab === "register" ? "text-mango" : "text-paper/50"}
            >
              Sign up
            </button>
          </div>

          <h2 className="mt-6 font-display text-4xl uppercase tracking-tight">
            {tab === "login" ? "Welcome back" : "Create account"}
          </h2>

          <form
            className="mt-8 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              submit.mutate();
            }}
          >
            <Field label="Username" value={username} onChange={setUsername} autoComplete="username" />
            {tab === "register" && (
              <>
                <Field label="Email" value={email} onChange={setEmail} type="email" autoComplete="email" />
                <Field label="Phone" value={phone} onChange={setPhone} type="tel" autoComplete="tel" />
              </>
            )}
            <Field
              label="Password"
              value={password}
              onChange={setPassword}
              type="password"
              autoComplete={tab === "login" ? "current-password" : "new-password"}
            />
            {tab === "login" && (
              <div className="text-right">
                <Link
                  href="/account/forgot-password"
                  className="font-mono text-[10px] uppercase tracking-widest text-paper/50 hover:text-mango"
                >
                  Forgot password?
                </Link>
              </div>
            )}
            {submit.isError && (
              <p className="text-sm text-berry">{(submit.error as Error).message}</p>
            )}
            <button
              type="submit"
              disabled={submit.isPending}
              className="mt-2 w-full bg-mango py-3 font-mono text-xs uppercase tracking-widest text-ink disabled:opacity-60"
            >
              {submit.isPending ? "Please wait…" : tab === "login" ? "Login" : "Create account"}
            </button>
          </form>

          <p className="mt-8 font-mono text-[10px] text-paper/40">
            Dev: customer / knk-customer-dev
          </p>
        </section>
      </div>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="font-mono text-[10px] uppercase tracking-widest text-paper/50">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        required
        className="mt-1 w-full border border-paper/25 bg-transparent px-3 py-2.5 text-paper outline-none focus:border-mango"
      />
    </label>
  );
}
