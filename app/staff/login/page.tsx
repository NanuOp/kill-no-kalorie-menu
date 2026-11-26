"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { loginStaff } from "@/lib/platform/client";
import { staffCitiesForUser, staffDashboardPath } from "@/lib/platform/staff";

export default function StaffLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const login = useMutation({
    mutationFn: () => loginStaff(username, password),
    onSuccess: (data) => {
      const cities = staffCitiesForUser(data);
      if (cities.length === 1) router.push(staffDashboardPath(cities[0]));
      else router.push("/staff");
    },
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
        <p className="font-mono text-xs uppercase tracking-widest text-mango">Staff Portal</p>
        <h1 className="mt-2 font-display text-4xl uppercase">Kitchen Login</h1>
        <input
          className="mt-6 w-full border border-paper/30 bg-transparent px-3 py-2"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          className="mt-3 w-full border border-paper/30 bg-transparent px-3 py-2"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {login.isError && <p className="mt-3 text-sm text-berry">{(login.error as Error).message}</p>}
        <button type="submit" className="mt-6 w-full bg-mango py-3 font-mono text-xs uppercase text-ink">
          Sign in
        </button>
      </form>
    </main>
  );
}
