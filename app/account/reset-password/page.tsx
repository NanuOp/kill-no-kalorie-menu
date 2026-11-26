"use client";

import { Suspense, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { resetPassword } from "@/lib/platform/client";

function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const uid = params.get("uid") ?? "";
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const submit = useMutation({
    mutationFn: () => {
      if (password !== confirm) throw new Error("Passwords do not match.");
      return resetPassword({ uid, token, password });
    },
    onSuccess: () => router.push("/account/login"),
  });

  if (!uid || !token) {
    return (
      <p className="mt-8 text-berry">
        Invalid reset link.{" "}
        <Link href="/account/forgot-password" className="underline">
          Request a new one
        </Link>
        .
      </p>
    );
  }

  return (
    <form
      className="mt-8 space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        submit.mutate();
      }}
    >
      <Field label="New password" value={password} onChange={setPassword} type="password" />
      <Field label="Confirm password" value={confirm} onChange={setConfirm} type="password" />
      {submit.isError && <p className="text-sm text-berry">{(submit.error as Error).message}</p>}
      {submit.isSuccess && <p className="text-sm text-mango">{submit.data.detail}</p>}
      <button
        type="submit"
        disabled={submit.isPending}
        className="w-full bg-mango py-3 font-mono text-xs uppercase tracking-widest text-ink"
      >
        {submit.isPending ? "Saving…" : "Set new password"}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="min-h-screen bg-ink px-6 py-12 text-paper">
      <div className="mx-auto max-w-md">
        <Link href="/account/login" className="font-mono text-xs uppercase tracking-widest text-paper/50 hover:text-mango">
          ← Back to login
        </Link>
        <h1 className="mt-8 font-display text-4xl uppercase tracking-tight">New password</h1>
        <Suspense fallback={<p className="mt-8 text-paper/50">Loading…</p>}>
          <ResetForm />
        </Suspense>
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
        minLength={8}
        className="mt-1 w-full border border-paper/25 bg-transparent px-3 py-2.5 text-paper outline-none focus:border-mango"
      />
    </label>
  );
}
