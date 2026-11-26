"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { CityMenu, MenuCategory, MenuFlags, MenuItem, CitySlug, SeasonId } from "@/lib/menuTypes";
import { motion } from "framer-motion";
import TiltCard from "@/components/TiltCard";
import { useQuest } from "@/components/QuestProvider";
import { useCart } from "@/components/cart/CartProvider";
import { inr } from "@/lib/platform/cart";
import {
  SEASON_META,
  SEASONAL_CATEGORY_NAMES,
} from "@/lib/seasons";
import { activeSeasonsWithConfig, getItemSeasonStatusWithConfig, isSeasonLive } from "@/lib/questSettings";
import { useQuestSettings } from "@/lib/useQuestSettings";

const PREVIEW_COUNT = 4;

function stripPrices(note: string): string {
  return note
    .split("·")
    .map((part) => part.trim())
    .filter((part) => part.length > 0 && !part.includes("₹"))
    .join(" · ");
}

function FlagBadges({ flags }: { flags?: MenuFlags }) {
  if (!flags) return null;
  const badges: { label: string; cls: string }[] = [];
  if (flags.mustTry) badges.push({ label: "Must Try", cls: "bg-mango/20 text-ink" });
  if (flags.jain) badges.push({ label: "Jain", cls: "border border-ink/20 text-ink/60" });
  if (flags.extremeSpicy) badges.push({ label: "Extra Spicy", cls: "bg-berry/15 text-berry" });
  else if (flags.spicy) badges.push({ label: "Spicy", cls: "bg-berry/10 text-berry" });
  if (badges.length === 0) return null;
  return (
    <span className="ml-2 inline-flex flex-wrap gap-1 align-middle">
      {badges.map((b) => (
        <span
          key={b.label}
          className={`rounded-full px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest ${b.cls}`}
        >
          {b.label}
        </span>
      ))}
    </span>
  );
}

function SeasonBadge({
  season,
  active,
}: {
  season: SeasonId;
  active: boolean;
}) {
  const meta = SEASON_META[season];
  return (
    <span
      className={`mt-2 inline-flex rounded-full px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest ${
        active ? "bg-mango/25 text-ink" : "bg-berry/10 text-berry"
      }`}
    >
      {active ? "In season" : `Off season · ${meta.window}`}
    </span>
  );
}

function AddToCartButton({ item, citySlug }: { item: MenuItem; citySlug?: CitySlug }) {
  const { addItem } = useCart();
  const { settings } = useQuestSettings();
  const orderable = typeof item.id === "number" && item.price != null;
  if (!orderable) return null;

  const unavailable = item.isAvailable === false;
  const seasonStatus = getItemSeasonStatusWithConfig(item, settings, undefined, true);
  const blocked = unavailable || !seasonStatus.orderable;

  return (
    <div>
      {item.season && <SeasonBadge season={item.season} active={seasonStatus.orderable} />}
      {!seasonStatus.orderable && seasonStatus.message && (
        <p className="mt-2 text-xs text-berry">{seasonStatus.message}</p>
      )}
      <button
        type="button"
        disabled={blocked}
        onClick={() => item.id && citySlug && addItem(item.id, citySlug)}
        className="mt-2 inline-flex min-h-9 items-center rounded-full border border-ink/15 px-4 font-mono text-[9px] uppercase tracking-widest text-ink/70 transition-colors hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:opacity-40"
      >
        {unavailable
          ? "Currently unavailable"
          : !seasonStatus.orderable
            ? "Not in season"
            : "Add to cart"}
      </button>
    </div>
  );
}

function CategoryModal({
  category,
  citySlug,
  onClose,
}: {
  category: MenuCategory;
  citySlug?: CitySlug;
  onClose: () => void;
}) {
  const { settings } = useQuestSettings();
  const season = category.season ?? (category.name === "Strawberry Season" ? "strawberry" : category.name === "Mango Season" ? "mango" : undefined);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${category.name} menu`}
      className="fixed inset-0 z-[100] flex items-end justify-center bg-ink/70 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        className="relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-paper text-ink shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink/10 px-6 py-5 sm:px-8">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-berry">
              Category unlocked
            </p>
            <h3 className="font-display text-3xl uppercase tracking-tight sm:text-4xl">
              {category.name}
            </h3>
            {season && (
              <SeasonBadge
                season={season}
                active={getItemSeasonStatusWithConfig(
                  { name: category.name, season },
                  settings,
                  undefined,
                  false
                ).orderable}
              />
            )}
            {category.note && stripPrices(category.note) && (
              <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-ink/40">
                {stripPrices(category.note)}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/15 text-xl text-ink/60 transition-colors hover:bg-ink hover:text-paper"
          >
            ×
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-6 sm:px-8">
          <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
            {category.items.map((item, i) => (
              <motion.li
                key={item.id ?? item.name}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.02 }}
                className="border-b border-dashed border-ink/10 pb-3"
              >
                <p className="font-medium leading-snug">
                  {item.name}
                  <FlagBadges flags={item.flags} />
                </p>
                {item.desc && <p className="mt-1 text-sm text-ink/55">{item.desc}</p>}
                {item.price != null && (
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-ink/45">
                    {inr(item.price)}
                  </p>
                )}
                <AddToCartButton item={item} citySlug={citySlug} />
              </motion.li>
            ))}
          </ul>
        </div>
      </motion.div>
    </div>
  );
}

export default function MenuList({
  menu,
  pdfHref,
  citySlug,
}: {
  menu: CityMenu;
  pdfHref: string;
  citySlug?: CitySlug;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const { award, state } = useQuest();
  const { settings } = useQuestSettings();
  const active = menu.categories.find((c) => c.name === open) ?? null;
  const prefix = citySlug ? `${citySlug}:` : "";

  const { seasonal, regular } = useMemo(() => {
    const seasonalCats: MenuCategory[] = [];
    const regularCats: MenuCategory[] = [];
    for (const cat of menu.categories) {
      if (SEASONAL_CATEGORY_NAMES.has(cat.name)) seasonalCats.push(cat);
      else regularCats.push(cat);
    }
    return { seasonal: seasonalCats, regular: regularCats };
  }, [menu.categories]);

  const liveSeasons = activeSeasonsWithConfig(settings);

  function openCategory(name: string) {
    setOpen(name);
    award({ type: "open_category", id: `${prefix}${name}` });
  }

  const unlocked = regular.filter((c) =>
    state.categoriesOpened.includes(`${prefix}${c.name}`)
  ).length;

  return (
    <section id="menu" className="bg-paper px-6 py-20 text-ink">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 font-mono text-sm uppercase tracking-[0.2em] text-berry">
              Quest · Menu mastery
            </p>
            <h2 className="font-display text-5xl uppercase tracking-tighter md:text-6xl">
              Everything we make
            </h2>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-ink/45">
              {unlocked}/{regular.length} categories discovered · +25 IP each
            </p>
          </div>
          <a
            href={pdfHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper transition-colors hover:bg-berry"
          >
            View full menu (PDF)
          </a>
        </div>

        {menu.notes && menu.notes.length > 0 && (
          <ul className="mt-6 space-y-1 font-mono text-[11px] uppercase tracking-wider text-ink/45">
            {menu.notes.map((n) => (
              <li key={n}>{stripPrices(n) || n}</li>
            ))}
          </ul>
        )}

        {seasonal.length > 0 && (
          <div className="mt-10">
            <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-berry">
              Seasonal menus · IST
            </p>
            <p className="mt-2 max-w-2xl text-sm text-ink/55">
              Strawberry dishes are served 15 Nov – 31 Jan. Mango dishes are served 1 Apr – 30 Jun.
              {liveSeasons.length > 0
                ? ` Now live: ${liveSeasons.map((s) => SEASON_META[s].label).join(" & ")}.`
                : " No seasonal menu is live right now — browse for when you visit."}
            </p>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {seasonal.map((cat, i) => {
                const season =
                  cat.season ??
                  (cat.name === "Strawberry Season" ? "strawberry" : "mango");
                const inSeason = isSeasonLive(season, settings);
                const meta = SEASON_META[season];
                const id = `${prefix}${cat.name}`;
                const discovered = state.categoriesOpened.includes(id);
                return (
                  <RevealWrap key={cat.name} delay={i * 0.04}>
                    <TiltCard className="group h-full">
                      <div
                        className={`flex h-full flex-col rounded-2xl border p-6 transition-all ${
                          inSeason
                            ? season === "strawberry"
                              ? "border-berry/35 bg-berry/5"
                              : "border-mango/40 bg-mango/10"
                            : "border-ink/10 bg-white/50 opacity-90"
                        }`}
                      >
                        <div className="mb-2 flex items-start justify-between gap-2">
                          <h3 className="font-display text-2xl uppercase tracking-tight">
                            {cat.name}
                          </h3>
                          <span className="font-mono text-[10px] uppercase tracking-widest text-ink/40">
                            {cat.items.length} items
                          </span>
                        </div>
                        <SeasonBadge season={season} active={inSeason} />
                        {cat.note && (
                          <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-ink/40">
                            {stripPrices(cat.note)}
                          </p>
                        )}
                        <ul className="mt-4 flex-1 space-y-2 text-sm text-ink/75">
                          {cat.items.slice(0, 3).map((item) => (
                            <li key={item.name}>
                              {item.name}
                              {item.price != null && (
                                <span className="ml-2 font-mono text-[10px] text-ink/40">
                                  {inr(item.price)}
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                        <button
                          type="button"
                          onClick={() => openCategory(cat.name)}
                          className={`mt-5 inline-flex min-h-11 items-center justify-center rounded-full border px-5 font-mono text-[10px] uppercase tracking-widest transition-colors ${
                            discovered
                              ? "border-mango/40 text-mango"
                              : "border-ink/15 text-ink/70 hover:bg-ink hover:text-paper"
                          }`}
                        >
                          {inSeason ? "View & order" : "View menu (off season)"}
                        </button>
                      </div>
                    </TiltCard>
                  </RevealWrap>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-2 font-mono text-[9px] uppercase tracking-widest">
          <span className="rounded-full border border-ink/20 px-2 py-0.5 text-ink/60">Jain available</span>
          <span className="rounded-full bg-berry/10 px-2 py-0.5 text-berry">Spicy</span>
          <span className="rounded-full bg-berry/15 px-2 py-0.5 text-berry">Extra Spicy</span>
          <span className="rounded-full bg-mango/20 px-2 py-0.5 text-ink">Must Try</span>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {regular.map((cat, i) => {
            const preview = cat.items.slice(0, PREVIEW_COUNT);
            const remaining = cat.items.length - preview.length;
            const id = `${prefix}${cat.name}`;
            const discovered = state.categoriesOpened.includes(id);
            return (
              <RevealWrap key={cat.name} delay={i * 0.04}>
                <TiltCard className="group h-full">
                  <div
                    className={`flex h-full flex-col rounded-2xl border p-6 transition-all ${
                      discovered
                        ? "border-mango/30 bg-mango/5"
                        : "border-ink/10 bg-white/60 hover:border-ink/25"
                    }`}
                  >
                    <div className="mb-4 flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-2xl uppercase tracking-tight">
                        {cat.name}
                      </h3>
                      <span
                        className={`font-mono text-[10px] uppercase tracking-widest ${
                          discovered ? "text-mango" : "text-ink/35"
                        }`}
                      >
                        {discovered ? "✓" : cat.items.length}
                      </span>
                    </div>
                    <ul className="flex-1 space-y-2.5">
                      {preview.map((item) => (
                        <li key={item.name} className="text-sm leading-snug text-ink/75">
                          {item.name}
                          <FlagBadges flags={item.flags} />
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => openCategory(cat.name)}
                      className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full border border-ink/15 px-5 font-mono text-[10px] uppercase tracking-widest text-ink/70 transition-colors hover:bg-ink hover:text-paper"
                    >
                      {remaining > 0 ? `Unlock — ${remaining} more` : "View all"}
                    </button>
                  </div>
                </TiltCard>
              </RevealWrap>
            );
          })}
        </div>
      </div>

      {active && (
        <CategoryModal category={active} citySlug={citySlug} onClose={() => setOpen(null)} />
      )}
    </section>
  );
}

function RevealWrap({ children, delay }: { children: ReactNode; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
