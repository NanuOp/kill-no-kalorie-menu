"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { clearAdminSession } from "@/components/platform/AdminGate";
import { fetchAdminRegistry } from "@/lib/platform/adminCrud";

const staticLinks = [
  { href: "/admin/dashboard", label: "Overview", exact: true },
  { href: "/admin/quest", label: "Quest 01" },
  { href: "/admin/staff", label: "Staff" },
  { href: "/admin/branches", label: "Branches" },
  { href: "/staff", label: "Kitchen" },
];

export default function AdminShell({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle?: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data: registry } = useQuery({
    queryKey: ["admin-registry"],
    queryFn: fetchAdminRegistry,
  });

  return (
    <div className="min-h-screen bg-ink text-paper">
      <header className="border-b border-paper/10 bg-berry px-6 py-8">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-mango">Admin · Full control</p>
          <h1 className="mt-2 font-display text-4xl uppercase tracking-tight md:text-5xl">{title}</h1>
          {subtitle && <div className="mt-2 max-w-lg text-sm text-paper/70">{subtitle}</div>}
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-8 lg:flex-row">
        <nav className="hidden max-h-[80vh] shrink-0 overflow-y-auto font-mono text-[10px] uppercase tracking-widest lg:block lg:w-52">
          {staticLinks.map((l) => {
            const active = l.exact ? pathname === l.href : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`mb-1 block border px-3 py-2 ${
                  active ? "border-mango bg-mango/10 text-mango" : "border-transparent text-paper/60 hover:border-paper/20"
                }`}
              >
                {l.label}
              </Link>
            );
          })}

          {registry?.map((app) => (
            <div key={app.app_label} className="mt-4 border-t border-paper/10 pt-3">
              <p className="px-3 py-1 text-paper/35">{app.name}</p>
              {app.models.map((m) => {
                const href = `/admin/data/${m.app_label}/${m.model}`;
                const active = pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`mb-0.5 block px-3 py-1.5 ${
                      active ? "bg-mango/15 text-mango" : "text-paper/55 hover:text-paper"
                    }`}
                  >
                    {m.name}
                  </Link>
                );
              })}
            </div>
          ))}

          <button
            type="button"
            onClick={() => {
              clearAdminSession();
              window.location.href = "/admin/login";
            }}
            className="mt-6 px-3 py-2 text-left text-paper/40 hover:text-berry"
          >
            Sign out
          </button>
        </nav>

        <div className="min-w-0 flex-1 rounded-2xl border border-paper/10 bg-paper p-6 text-ink shadow-[4px_4px_0_0_rgba(232,168,56,0.15)]">
          {children}
        </div>
      </div>
    </div>
  );
}

export function AdminStat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="border border-ink/15 bg-white/80 p-5 shadow-[4px_4px_0_0_rgba(28,25,23,0.06)]">
      <p className="font-mono text-[10px] uppercase tracking-widest text-ink/45">{label}</p>
      <p className="mt-2 font-display text-3xl">{value}</p>
      {hint && <p className="mt-1 font-mono text-[9px] uppercase tracking-widest text-ink/35">{hint}</p>}
    </div>
  );
}
