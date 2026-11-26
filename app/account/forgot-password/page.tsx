"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { requestPasswordReset } from "@/lib/platform/client";

export default function ForgotPasswordPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [useEmail, setUseEmail] = useState(false);

  const submit = useMutation({
    mutationFn: () =>
      requestPasswordReset(
        useEmail ? { email } : { username }
      ),
  });

  return (
    <main className="min-h-screen bg-ink px-6 py-12 text-paper">
      <div className="mx-auto max-w-md">
        <Link href="/account/login" className="font-mono text-xs uppercase tracking-widest text-paper/50 hover:text-mango">
          ← Back to login
        </Link>
        <h1 className="mt-8 font-display text-4xl uppercase tracking-tight">Forgot password</h1>
        <p className="mt-3 text-sm text-paper/60">
          Enter your username or email. We&apos;ll send reset instructions if the account exists.
        </p>

        {!submit.isSuccess ? (
          <form
            className="mt-8 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              submit.mutate();
            }}
          >
            <div className="flex gap-4 font-mono text-xs uppercase tracking-widest">
              <button
                type="button"
                onClick={() => setUseEmail(false)}
                className={!useEmail ? "text-mango" : "text-paper/50"}
              >
                Username
              </button>
              <button
                type="button"
                onClick={() => setUseEmail(true)}
                className={useEmail ? "text-mango" : "text-paper/50"}
              >
                Email
              </button>
            </div>
            {useEmail ? (
              <Field label="Email" value={email} onChange={setEmail} type="email" />
            ) : (
              <Field label="Username" value={username} onChange={setUsername} />
            )}
            {submit.isError && (
              <p className="text-sm text-berry">{(submit.error as Error).message}</p>
            )}
            <button
              type="submit"
              disabled={submit.isPending}
              className="w-full bg-mango py-3 font-mono text-xs uppercase tracking-widest text-ink"
            >
              {submit.isPending ? "Sending…" : "Send reset link"}
            </button>
          </form>
        ) : (
          <div className="mt-8 border border-paper/20 p-6">
            <p className="text-paper/80">{submit.data?.detail}</p>
            {submit.data?.dev_reset_url && (
              <Link
                href={submit.data.dev_reset_url}
                className="mt-4 inline-block font-mono text-xs uppercase tracking-widest text-mango underline"
              >
                Open reset page (dev)
              </Link>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="font-mono text-[10px] uppercase tracking-widest text-paper/50">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        className="mt-1 w-full border border-paper/25 bg-transparent px-3 py-2.5 text-paper outline-none focus:border-mango"
      />
    </label>
  );
}
