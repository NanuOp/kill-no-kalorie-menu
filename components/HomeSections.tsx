"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import Reveal from "@/components/Reveal";
import TiltCard from "@/components/TiltCard";
import { useQuest } from "@/components/QuestProvider";
import { seasonalCategories } from "@/data/menus/seasonal";
import { SEASON_META, type SeasonId } from "@/lib/seasons";
import { activeSeasonsWithConfig, isSeasonLive } from "@/lib/questSettings";
import { citiesJourneyHeading } from "@/lib/landingCopy";
import { useQuestSettings } from "@/lib/useQuestSettings";
import { useBranches } from "@/lib/useBranches";
import type { CitySlug } from "@/lib/menuTypes";

const SEASON_IMAGES: Record<SeasonId, string> = {
  mango: "/menu/hero-freakshake.webp",
  strawberry: "/menu/strawberry-shake.webp",
};

const SEASON_CATEGORY: Record<SeasonId, string> = {
  mango: "Mango Season",
  strawberry: "Strawberry Season",
};

function seasonPreview(season: SeasonId) {
  const cat = seasonalCategories.find((c) => c.season === season);
  return (cat?.items ?? []).slice(0, 3);
}

const signatures = [
  { name: "Nutella Freakshake", desc: "Overflowing whipped cream, candy, drama.", img: "/menu/hero-freakshake.webp" },
  { name: "China Valley Pizza", desc: "Indo-Chinese fusion loaded with extra mozzarella.", img: "/menu/china-pizza.webp" },
  { name: "Double Decker Burger", desc: "Two pure-veg patties, melted cheese, secret sauce.", img: "/menu/double-decker.webp" },
  { name: "Lotus Biscoff Cheesecake", desc: "Rich, creamy, generous Speculoos crunch.", img: "/menu/biscoff-cheesecake.webp" },
];

function SeasonLiveCard({
  season,
  defaultCity,
  live,
  onGo,
}: {
  season: SeasonId;
  defaultCity: CitySlug;
  live: boolean;
  onGo: (season: SeasonId) => void;
}) {
  const meta = SEASON_META[season];
  const preview = seasonPreview(season);

  return (
    <article
      className={`flex h-full flex-col rounded-2xl border p-6 transition-colors ${
        live
          ? season === "mango"
            ? "border-mango/40 bg-white/80"
            : "border-berry/35 bg-white/80"
          : "border-ink/10 bg-white/40"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-ink/45">
            {live ? "Serving now" : "Off menu"}
          </p>
          <h3 className="mt-1 font-display text-3xl uppercase tracking-tight">{meta.label}</h3>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-ink/50">
            {meta.window} · IST
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-3 py-1 font-mono text-[9px] uppercase tracking-widest ${
            live ? "bg-mango/25 text-ink" : "bg-ink/5 text-ink/45"
          }`}
        >
          {live ? "Live" : "Returns later"}
        </span>
      </div>

      <div className="relative mt-5 aspect-[16/10] overflow-hidden rounded-xl bg-ink/5 ring-1 ring-ink/10">
        <Image
          src={SEASON_IMAGES[season]}
          alt={meta.label}
          fill
          loading="lazy"
          sizes="(min-width: 768px) 50vw, 100vw"
          className={`object-cover ${live ? "" : "grayscale opacity-70"}`}
        />
      </div>

      <ul className="mt-5 flex-1 space-y-2 text-sm text-ink/70">
        {preview.map((item) => (
          <li key={item.name} className="flex justify-between gap-2 border-b border-dashed border-ink/10 pb-2">
            <span>{item.name}</span>
            {item.price != null && (
              <span className="shrink-0 font-mono text-[10px] text-ink/40">₹{item.price}</span>
            )}
          </li>
        ))}
      </ul>

      {live ? (
        <Link
          href={`/${defaultCity}#menu`}
          onClick={() => onGo(season)}
          className="mt-6 inline-flex min-h-11 items-center justify-center bg-ink font-mono text-[10px] uppercase tracking-widest text-paper transition-colors hover:bg-berry"
        >
          View {meta.label} menu · +30 IP
        </Link>
      ) : (
        <p className="mt-6 font-mono text-[10px] uppercase tracking-widest text-ink/40">
          Order when the kitchen flips this season on
        </p>
      )}
    </article>
  );
}

export default function HomeSections() {
  const { award } = useQuest();
  const { settings } = useQuestSettings();
  const { branches: cityList } = useBranches();
  const live = activeSeasonsWithConfig(settings);
  const defaultCity = (settings.default_city_slug || cityList[0]?.slug || "thane") as CitySlug;
  const quest03Heading = citiesJourneyHeading(cityList.length, settings.quest_03_heading);
  const cityGridClass =
    cityList.length <= 2
      ? "md:grid-cols-2"
      : cityList.length === 3
        ? "md:grid-cols-3"
        : "md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
  const headline =
    settings.custom_headline.trim() ||
    (live.length > 0 ? "In season now" : "Between seasons");
  const subtext =
    settings.custom_subtext.trim() ||
    (live.length > 0
      ? `The kitchen is on ${live.map((s) => SEASON_META[s].label).join(" & ")}. Jump to a city menu to order.`
      : "No seasonal menu is live today. Year-round signatures and city menus are still open.");

  useEffect(() => {
    const el = document.getElementById("live-season");
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) award({ type: "reach_section", id: "live-season" });
      },
      { threshold: 0.35 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [award]);

  useEffect(() => {
    const el = document.getElementById("cities");
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) award({ type: "reach_section", id: "cities" });
      },
      { threshold: 0.35 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [award]);

  function goToSeason(season: SeasonId) {
    if (!isSeasonLive(season, settings)) return;
    award({ type: "start_live_season", season });
  }

  const seasonsToShow = (["mango", "strawberry"] as const).filter(
    (s) => settings.show_off_season_cards || isSeasonLive(s, settings)
  );

  return (
    <div className="relative z-10 bg-paper text-ink">
      <section className="relative overflow-hidden bg-[#070707] px-6 py-28 text-paper sm:py-36">
        <div className="pointer-events-none absolute -top-16 right-0 select-none font-display text-[24vw] leading-none text-paper/[0.03]">
          EAT
        </div>
        <motion.div
          className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-mango/10 blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.55, 0.3] }}
          transition={{ duration: 6, repeat: Infinity }}
        />
        <div className="relative mx-auto max-w-6xl">
          <Reveal>
            <p className="mb-5 font-mono text-sm uppercase tracking-[0.3em] text-mango">
              Now — the good part
            </p>
            <h2 className="max-w-4xl font-display text-5xl uppercase leading-[0.9] tracking-tighter sm:text-7xl lg:text-8xl">
              Our food is <span className="text-mango">better than your ex.</span>
            </h2>
            <p className="mt-8 max-w-md text-lg leading-relaxed text-paper/60">
              A cozy haven for unapologetically decadent comfort food — from
              freakshakes that defy gravity to pizzas loaded beyond reason.
              Pure veg. Three cities. One obsession.
            </p>
          </Reveal>
        </div>
      </section>

      {settings.section_enabled && (
        <section id="live-season" className="border-y border-ink/5 bg-mango/10 py-24">
          <div className="mx-auto max-w-6xl px-6">
            <Reveal>
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-berry">
                {settings.quest_01_label}
              </p>
              <h2 className="font-display text-5xl uppercase tracking-tighter md:text-6xl">
                {headline}
              </h2>
              <p className="mt-4 max-w-2xl text-sm text-ink/60">{subtext}</p>
            </Reveal>

            <div
              className={`mt-12 grid gap-8 ${
                seasonsToShow.length > 1 ? "md:grid-cols-2" : "max-w-xl"
              }`}
            >
              {seasonsToShow.map((season, i) => (
                <Reveal key={season} delay={i * 0.08}>
                  <TiltCard className="h-full">
                    <SeasonLiveCard
                      season={season}
                      defaultCity={defaultCity}
                      live={isSeasonLive(season, settings)}
                      onGo={goToSeason}
                    />
                  </TiltCard>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.15}>
              <p className="mt-10 text-center font-mono text-[10px] uppercase tracking-widest text-ink/45">
                Badge tip: open both {SEASON_CATEGORY.strawberry} and {SEASON_CATEGORY.mango} on any
                city menu to earn Seasonal Scout
              </p>
            </Reveal>
          </div>
        </section>
      )}

      <section className="px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className="mb-4 font-mono text-sm uppercase tracking-[0.2em] text-berry">
              {settings.quest_02_label}
            </p>
            <h2 className="mb-16 font-display text-5xl uppercase tracking-tighter md:text-6xl">
              Crowd Pleasers
            </h2>
          </Reveal>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {signatures.map((s, i) => (
              <Reveal key={s.name} delay={i * 0.06}>
                <TiltCard className="group h-full">
                  <article className="h-full rounded-2xl border border-ink/10 bg-white/50 p-3 transition-colors group-hover:border-ink/25">
                    <div className="relative mb-5 aspect-square overflow-hidden rounded-xl bg-white ring-1 ring-ink/5">
                      <Image
                        src={s.img}
                        alt={s.name}
                        fill
                        loading="lazy"
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                      />
                    </div>
                    <h3 className="mb-2 font-display text-xl uppercase tracking-tight">
                      {s.name}
                    </h3>
                    <p className="text-sm text-ink/60">{s.desc}</p>
                  </article>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="cities" className="bg-ink px-6 py-24 text-paper">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className="mb-4 font-mono text-sm uppercase tracking-[0.2em] text-mango">
              {settings.quest_03_label}
            </p>
            <h2 className="mb-16 font-display text-5xl uppercase tracking-tighter md:text-6xl">
              {quest03Heading.includes(". ") ? (
                <>
                  {quest03Heading.split(". ")[0]}.{" "}
                  <br className="hidden sm:block" />
                  {quest03Heading.split(". ").slice(1).join(". ")}
                </>
              ) : (
                quest03Heading
              )}
            </h2>
          </Reveal>
          <div className={`grid gap-8 ${cityGridClass}`}>
            {cityList.map((c, i) => (
              <Reveal key={c.slug} delay={i * 0.1}>
                <TiltCard className="group">
                  <Link
                    href={`/${c.slug}`}
                    className="block overflow-hidden rounded-2xl border border-paper/10 bg-paper/5 transition-colors hover:border-mango/40"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Image
                        src={c.heroImage}
                        alt={`${c.name} — Kill No Kalorie`}
                        fill
                        loading="lazy"
                        sizes="(min-width: 768px) 33vw, 100vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
                      <div className="absolute left-4 top-4 rounded-full border border-paper/20 bg-ink/60 px-3 py-1 font-mono text-[9px] uppercase tracking-widest text-mango backdrop-blur-sm">
                        +50 IP
                      </div>
                      <div className="absolute bottom-4 left-5">
                        <h3 className="font-display text-3xl uppercase tracking-tight">
                          {c.name}
                        </h3>
                        <p className="font-mono text-[11px] uppercase tracking-widest text-paper/70">
                          {c.region}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between px-5 py-4 font-mono text-xs uppercase tracking-widest">
                      <span className="text-mango">{c.rating.toFixed(1)} ★</span>
                      <span className="text-paper/60 transition-colors group-hover:text-mango">
                        Enter city →
                      </span>
                    </div>
                  </Link>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
