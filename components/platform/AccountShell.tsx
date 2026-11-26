import Link from "next/link";

const links = [
  { href: "/account", label: "Home", exact: true },
  { href: "/account/orders", label: "Orders" },
  { href: "/account/payments", label: "Payments" },
  { href: "/search", label: "Search" },
];

export default function AccountShell({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-ink/10 bg-berry px-6 py-8 text-paper">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-mango">Customer</p>
        <h1 className="mt-2 font-display text-4xl uppercase tracking-tight md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-lg text-sm text-paper/70">{subtitle}</p>}
      </header>

      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-8 lg:flex-row">
        <nav className="hidden shrink-0 flex-col gap-1 font-mono text-xs uppercase tracking-widest lg:flex lg:w-48">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="border border-transparent px-3 py-2 transition-colors hover:border-ink/20 hover:bg-ink/5"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="min-w-0 flex-1">{children}</div>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-ink/10 bg-paper/95 backdrop-blur lg:hidden">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="flex min-h-14 flex-1 items-center justify-center font-mono text-[10px] uppercase tracking-widest"
          >
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="h-16 lg:hidden" />
    </div>
  );
}

export function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-ink/15 bg-paper p-5 shadow-[4px_4px_0_0_rgba(28,25,23,0.08)]">
      <p className="font-mono text-[10px] uppercase tracking-widest text-ink/45">{label}</p>
      <p className="mt-2 font-display text-3xl">{value}</p>
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const tone =
    status.includes("ready") || status.includes("completed") || status.includes("delivered")
      ? "bg-mango/20 text-ink"
      : status.includes("cancel") || status.includes("fail")
        ? "bg-berry/15 text-berry"
        : "bg-ink/5 text-ink/70";
  return (
    <span className={`rounded-full px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest ${tone}`}>
      {status.replace(/_/g, " ")}
    </span>
  );
}
