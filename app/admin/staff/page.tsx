"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import AdminShell from "@/components/platform/AdminShell";
import AdminGate from "@/components/platform/AdminGate";
import { CITY_ORDER_LABELS } from "@/lib/menuTypes";
import type { CitySlug } from "@/lib/menuTypes";
import {
  createAdminStaff,
  fetchAdminStaff,
  patchAdminStaff,
  type AdminStaffUser,
} from "@/lib/platform/admin";

function StaffRow({
  member,
  branchSlugs,
  onSaved,
}: {
  member: AdminStaffUser;
  branchSlugs: string[];
  onSaved: () => void;
}) {
  const [draft, setDraft] = useState<string[]>(member.branches);
  const dirty =
    draft.length !== member.branches.length ||
    draft.some((s) => !member.branches.includes(s));

  const save = useMutation({
    mutationFn: () => patchAdminStaff(member.id, { branches: draft }),
    onSuccess: onSaved,
  });

  const toggleActive = useMutation({
    mutationFn: () => patchAdminStaff(member.id, { is_active: !member.is_active }),
    onSuccess: onSaved,
  });

  function toggleBranch(slug: string) {
    setDraft((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  }

  return (
    <li className="border border-ink/10 bg-white/70 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-display text-2xl uppercase">{member.username}</p>
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink/45">
            {member.email || "no email"}
          </p>
        </div>
        <button
          type="button"
          disabled={toggleActive.isPending}
          onClick={() => toggleActive.mutate()}
          className={`rounded-full px-3 py-1 font-mono text-[9px] uppercase tracking-widest ${
            member.is_active ? "bg-mango/20 text-ink" : "bg-berry/15 text-berry"
          }`}
        >
          {member.is_active ? "Active" : "Disabled"}
        </button>
      </div>

      <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-ink/45">
        Kitchen access — staff only sees orders for checked cities
      </p>
      <div className="mt-2 flex flex-wrap gap-3">
        {branchSlugs.map((slug) => (
          <label
            key={slug}
            className="flex cursor-pointer items-center gap-2 border border-ink/15 px-3 py-2 font-mono text-[10px] uppercase tracking-widest"
          >
            <input
              type="checkbox"
              checked={draft.includes(slug)}
              onChange={() => toggleBranch(slug)}
            />
            {CITY_ORDER_LABELS[slug as CitySlug] ?? slug}
          </label>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!dirty || save.isPending}
          onClick={() => save.mutate()}
          className="border border-ink bg-ink px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-paper hover:bg-berry disabled:opacity-40"
        >
          {save.isPending ? "Saving…" : "Save locations"}
        </button>
        {draft.length === 0 && (
          <p className="text-xs text-berry">Assign at least one city or they cannot open any kitchen queue.</p>
        )}
        {save.isError && <p className="text-xs text-berry">{(save.error as Error).message}</p>}
      </div>
    </li>
  );
}

function CreateStaffForm({ branchSlugs, onCreated }: { branchSlugs: string[]; onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [branches, setBranches] = useState<string[]>([]);

  const create = useMutation({
    mutationFn: () => createAdminStaff({ username, password, email: email || undefined, branches }),
    onSuccess: () => {
      setUsername("");
      setPassword("");
      setEmail("");
      setBranches([]);
      setOpen(false);
      onCreated();
    },
  });

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-8 border border-dashed border-ink/25 px-5 py-3 font-mono text-[10px] uppercase tracking-widest text-ink/55 hover:border-ink hover:text-ink"
      >
        + Add kitchen staff
      </button>
    );
  }

  return (
    <form
      className="mt-8 border border-ink/15 bg-white/80 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        create.mutate();
      }}
    >
      <p className="font-mono text-[10px] uppercase tracking-widest text-berry">New staff account</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="font-mono text-[10px] uppercase tracking-widest text-ink/45">Username</span>
          <input
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="mt-1 w-full border border-ink/20 px-3 py-2 font-mono text-sm"
          />
        </label>
        <label className="block">
          <span className="font-mono text-[10px] uppercase tracking-widest text-ink/45">Password</span>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full border border-ink/20 px-3 py-2 font-mono text-sm"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="font-mono text-[10px] uppercase tracking-widest text-ink/45">Email (optional)</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full border border-ink/20 px-3 py-2 font-mono text-sm"
          />
        </label>
      </div>
      <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-ink/45">Assign cities</p>
      <div className="mt-2 flex flex-wrap gap-3">
        {branchSlugs.map((slug) => (
          <label
            key={slug}
            className="flex cursor-pointer items-center gap-2 border border-ink/15 px-3 py-2 font-mono text-[10px] uppercase tracking-widest"
          >
            <input
              type="checkbox"
              checked={branches.includes(slug)}
              onChange={() =>
                setBranches((prev) =>
                  prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
                )
              }
            />
            {CITY_ORDER_LABELS[slug as CitySlug] ?? slug}
          </label>
        ))}
      </div>
      {create.error && <p className="mt-3 text-sm text-berry">{(create.error as Error).message}</p>}
      <div className="mt-4 flex gap-3">
        <button
          type="submit"
          disabled={create.isPending || branches.length === 0}
          className="border border-ink bg-ink px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-paper disabled:opacity-40"
        >
          {create.isPending ? "Creating…" : "Create staff"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="font-mono text-[10px] uppercase tracking-widest text-ink/45"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function StaffBody() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["admin-staff"], queryFn: fetchAdminStaff });

  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-staff"] });
  const branchSlugs = data?.branches.map((b) => b.slug) ?? [];

  return (
    <AdminShell
      title="Kitchen staff"
      subtitle="Assign each staff member to one or more cities. They only see and update orders for those locations."
    >
      {isLoading && <p className="font-mono text-sm text-ink/50">Loading staff…</p>}

      {data && data.staff.length === 0 && (
        <p className="border border-dashed border-ink/20 p-8 text-center text-sm text-ink/50">
          No staff accounts yet. Create one below or set role to Staff under Accounts → Users.
        </p>
      )}

      <ul className="space-y-4">
        {data?.staff.map((member) => (
          <StaffRow key={member.id} member={member} branchSlugs={branchSlugs} onSaved={refresh} />
        ))}
      </ul>

      {data && <CreateStaffForm branchSlugs={branchSlugs} onCreated={refresh} />}
    </AdminShell>
  );
}

export default function AdminStaffPage() {
  return (
    <AdminGate>
      <StaffBody />
    </AdminGate>
  );
}
