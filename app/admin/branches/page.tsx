"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import AdminShell from "@/components/platform/AdminShell";
import AdminGate from "@/components/platform/AdminGate";
import { cityDisplayName } from "@/lib/menuTypes";
import {
  createBranch,
  fetchBranches,
  patchBranch,
  syncBranchMenu,
  uploadBranchHero,
} from "@/lib/platform/admin";

type Tab = "branches" | "add";
type BranchPanel = "menu" | "image";

const EMPTY_BRANCH = {
  slug: "",
  name: "",
  region: "",
  tagline: "",
  hours: "12:00 PM – 10:00 PM",
  hero_image: "/menu/hero-freakshake.webp",
  accent: "berry",
  menu_pdf: "",
  maps_query: "",
  price_range: "₹200 – ₹400",
  address: [""],
  links: {},
  gst_included: false,
  is_active: true,
};

function BranchesBody() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>("branches");
  const [draft, setDraft] = useState(EMPTY_BRANCH);
  const [menuMd, setMenuMd] = useState<Record<string, string>>({});
  const [branchPanel, setBranchPanel] = useState<Record<string, BranchPanel>>({});
  const [syncSlug, setSyncSlug] = useState<string | null>(null);
  const [uploadSlug, setUploadSlug] = useState<string | null>(null);

  const { data, isLoading } = useQuery({ queryKey: ["admin-branches"], queryFn: fetchBranches });

  const toggle = useMutation({
    mutationFn: ({ slug, field, value }: { slug: string; field: "is_active" | "gst_included"; value: boolean }) =>
      patchBranch(slug, { [field]: value }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-branches"] });
      qc.invalidateQueries({ queryKey: ["public-branches"] });
    },
  });

  const create = useMutation({
    mutationFn: () =>
      createBranch({
        ...draft,
        slug: draft.slug.trim().toLowerCase().replace(/\s+/g, "-"),
        address: draft.address.filter(Boolean),
        rating: "4.0",
        review_count: 0,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-branches"] });
      qc.invalidateQueries({ queryKey: ["public-branches"] });
      setDraft(EMPTY_BRANCH);
      setTab("branches");
    },
  });

  const syncMenu = useMutation({
    mutationFn: ({ slug, markdown }: { slug: string; markdown?: string }) =>
      syncBranchMenu(slug, markdown),
    onSettled: () => setSyncSlug(null),
  });

  const heroUpload = useMutation({
    mutationFn: ({ slug, file }: { slug: string; file: File }) => uploadBranchHero(slug, file),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-branches"] });
      qc.invalidateQueries({ queryKey: ["public-branches"] });
    },
    onSettled: () => setUploadSlug(null),
  });

  return (
    <AdminShell
      title="Branches"
      subtitle="Add cities without code deploy. Sync menus from markdown — see data/menus/MENU_FORMAT.md."
    >
      <div className="mb-6 flex gap-2 font-mono text-[10px] uppercase tracking-widest">
        {(
          [
            ["branches", "All branches"],
            ["add", "Add branch"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-full px-4 py-2 ${
              tab === id ? "bg-ink text-paper" : "bg-ink/5 text-ink/55"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "add" && (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate();
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="font-mono text-[10px] uppercase text-ink/45">Slug (URL)</span>
              <input
                required
                value={draft.slug}
                onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                placeholder="pune"
                className="mt-1 w-full border border-ink/15 px-3 py-2"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[10px] uppercase text-ink/45">Display name</span>
              <input
                required
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="mt-1 w-full border border-ink/15 px-3 py-2"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="font-mono text-[10px] uppercase text-ink/45">Region</span>
              <input
                required
                value={draft.region}
                onChange={(e) => setDraft({ ...draft, region: e.target.value })}
                className="mt-1 w-full border border-ink/15 px-3 py-2"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="font-mono text-[10px] uppercase text-ink/45">Tagline</span>
              <input
                value={draft.tagline}
                onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                className="mt-1 w-full border border-ink/15 px-3 py-2"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[10px] uppercase text-ink/45">Hours</span>
              <input
                value={draft.hours}
                onChange={(e) => setDraft({ ...draft, hours: e.target.value })}
                className="mt-1 w-full border border-ink/15 px-3 py-2"
              />
            </label>
            <label className="block">
              <span className="font-mono text-[10px] uppercase text-ink/45">Accent</span>
              <select
                value={draft.accent}
                onChange={(e) => setDraft({ ...draft, accent: e.target.value })}
                className="mt-1 w-full border border-ink/15 px-3 py-2"
              >
                <option value="berry">Berry</option>
                <option value="mango">Mango</option>
              </select>
            </label>
          </div>
          {create.error && <p className="text-sm text-berry">{(create.error as Error).message}</p>}
          <button
            type="submit"
            disabled={create.isPending}
            className="min-h-11 bg-ink px-6 font-mono text-xs uppercase tracking-widest text-paper"
          >
            Create branch
          </button>
          <p className="text-sm text-ink/50">
            After creating, add <code className="text-ink">data/menus/{draft.slug || "slug"}.md</code> or
            paste markdown below on the branch card and sync.
          </p>
        </form>
      )}

      {tab === "branches" && (
        <>
          {isLoading && <p className="font-mono text-sm text-ink/50">Loading branches…</p>}
          <ul className="space-y-6">
            {data?.map((b) => (
              <li key={b.slug} className="border border-ink/10 bg-white/70 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-2xl uppercase">
                      {cityDisplayName(b.slug, b.name)}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-ink/45">
                      /{b.slug}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 font-mono text-[9px] uppercase tracking-widest ${
                      b.is_active !== false ? "bg-mango/20 text-ink" : "bg-berry/15 text-berry"
                    }`}
                  >
                    {b.is_active !== false ? "Open" : "Closed"}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-4">
                  <label className="flex cursor-pointer items-center gap-2 font-mono text-[10px] uppercase tracking-widest">
                    <input
                      type="checkbox"
                      checked={b.is_active ?? true}
                      disabled={toggle.isPending}
                      onChange={(e) =>
                        toggle.mutate({ slug: b.slug, field: "is_active", value: e.target.checked })
                      }
                    />
                    Accepting orders
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 font-mono text-[10px] uppercase tracking-widest">
                    <input
                      type="checkbox"
                      checked={b.gst_included}
                      disabled={toggle.isPending}
                      onChange={(e) =>
                        toggle.mutate({ slug: b.slug, field: "gst_included", value: e.target.checked })
                      }
                    />
                    GST included
                  </label>
                </div>

                <div className="mt-5 border-t border-dashed border-ink/10 pt-4">
                  <div className="flex gap-2 font-mono text-[9px] uppercase tracking-widest">
                    {(
                      [
                        ["menu", "Menu"],
                        ["image", "Hero image"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setBranchPanel((p) => ({ ...p, [b.slug]: id }))}
                        className={`rounded-full px-3 py-1 ${
                          (branchPanel[b.slug] ?? "menu") === id
                            ? "bg-ink text-paper"
                            : "bg-ink/5 text-ink/55"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {(branchPanel[b.slug] ?? "menu") === "menu" ? (
                    <>
                      <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-ink/45">
                        Menu markdown
                      </p>
                      <textarea
                        value={menuMd[b.slug] ?? ""}
                        onChange={(e) => setMenuMd((m) => ({ ...m, [b.slug]: e.target.value }))}
                        rows={6}
                        placeholder={`gst_included: false\n\n## Starters\n\n- Dish · 199 — Description`}
                        className="mt-2 w-full border border-ink/15 px-3 py-2 font-mono text-xs"
                      />
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={syncMenu.isPending}
                          onClick={() => {
                            setSyncSlug(b.slug);
                            syncMenu.mutate({ slug: b.slug, markdown: menuMd[b.slug] });
                          }}
                          className="min-h-9 bg-ink px-4 font-mono text-[9px] uppercase tracking-widest text-paper"
                        >
                          {syncSlug === b.slug && syncMenu.isPending ? "Syncing…" : "Sync from paste"}
                        </button>
                        <button
                          type="button"
                          disabled={syncMenu.isPending}
                          onClick={() => {
                            setSyncSlug(b.slug);
                            syncMenu.mutate({ slug: b.slug });
                          }}
                          className="min-h-9 border border-ink/15 px-4 font-mono text-[9px] uppercase tracking-widest"
                        >
                          Sync from data/menus/{b.slug}.md
                        </button>
                      </div>
                      {syncSlug === b.slug && syncMenu.isSuccess && (
                        <p className="mt-2 font-mono text-[10px] uppercase text-mango">Menu synced</p>
                      )}
                      {syncSlug === b.slug && syncMenu.error && (
                        <p className="mt-2 text-sm text-berry">{(syncMenu.error as Error).message}</p>
                      )}
                    </>
                  ) : (
                    <div className="mt-4">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-ink/45">
                        Homepage & city card image
                      </p>
                      {b.hero_image && (
                        <img
                          src={b.hero_image.split("?")[0]}
                          alt={`${b.name} hero`}
                          className="mt-3 aspect-[4/3] w-full max-w-xs rounded-xl border border-ink/10 object-cover"
                        />
                      )}
                      <label className="mt-4 block">
                        <span className="font-mono text-[9px] uppercase tracking-widest text-ink/45">
                          Upload JPG, PNG, or WebP (max 5 MB)
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="mt-2 block w-full text-sm"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setUploadSlug(b.slug);
                            heroUpload.mutate({ slug: b.slug, file });
                            e.target.value = "";
                          }}
                        />
                      </label>
                      {uploadSlug === b.slug && heroUpload.isPending && (
                        <p className="mt-2 font-mono text-[10px] uppercase text-ink/50">Uploading…</p>
                      )}
                      {uploadSlug === b.slug && heroUpload.isSuccess && (
                        <p className="mt-2 font-mono text-[10px] uppercase text-mango">Image updated</p>
                      )}
                      {uploadSlug === b.slug && heroUpload.error && (
                        <p className="mt-2 text-sm text-berry">{(heroUpload.error as Error).message}</p>
                      )}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </AdminShell>
  );
}

export default function AdminBranchesPage() {
  return (
    <AdminGate>
      <BranchesBody />
    </AdminGate>
  );
}
