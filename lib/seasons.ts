/** Seasonal menu windows — evaluated in Asia/Kolkata (IST). */

export type SeasonId = "strawberry" | "mango";

export const SEASON_META: Record<
  SeasonId,
  { label: string; window: string; accent: "berry" | "mango" }
> = {
  strawberry: {
    label: "Strawberry Season",
    window: "15 Nov – 31 Jan",
    accent: "berry",
  },
  mango: {
    label: "Mango Season",
    window: "1 Apr – 30 Jun",
    accent: "mango",
  },
};

export const SEASONAL_CATEGORY_NAMES = new Set(["Strawberry Season", "Mango Season"]);

/** IST calendar date — ponytail: no luxon; Intl is enough for menu gating. */
export function todayIST(): Date {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  })
    .formatToParts(new Date())
    .reduce<Record<string, string>>((acc, p) => {
      if (p.type !== "literal") acc[p.type] = p.value;
      return acc;
    }, {});
  return new Date(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
}

export function isSeasonActive(season: SeasonId, on: Date = todayIST()): boolean {
  const m = on.getMonth() + 1;
  const d = on.getDate();
  if (season === "strawberry") {
    return (m === 11 && d >= 15) || m === 12 || (m === 1 && d <= 31);
  }
  // mango: Apr 1 – Jun 30
  if (m < 4 || m > 6) return false;
  if (m === 4) return d >= 1;
  if (m === 6) return d <= 30;
  return true;
}

export function activeSeasons(on: Date = todayIST()): SeasonId[] {
  return (["strawberry", "mango"] as const).filter((s) => isSeasonActive(s, on));
}

export type SeasonItemRef = { name: string; season?: SeasonId | null };

export function seasonUnavailableMessage(season: SeasonId): string {
  const meta = SEASON_META[season];
  return `${meta.label} dishes are only served ${meta.window}.`;
}

export function getItemSeasonStatus(item: SeasonItemRef, on: Date = todayIST()) {
  const season = item.season ?? null;
  if (!season) return { orderable: true as const, season: null, badge: null, message: null };
  const active = isSeasonActive(season, on);
  const meta = SEASON_META[season];
  if (active) {
    return {
      orderable: true as const,
      season,
      badge: `In season · ${meta.window}`,
      message: null,
    };
  }
  return {
    orderable: false as const,
    season,
    badge: `Off season · returns ${meta.window}`,
    message: `${item.name} — ${seasonUnavailableMessage(season)}`,
  };
}

export type CartSeasonLine = { name: string; season?: SeasonId | "" | null };

export function validateCartSeasons(
  items: CartSeasonLine[],
  on: Date = todayIST()
): { ok: true } | { ok: false; messages: string[] } {
  const messages: string[] = [];
  for (const line of items) {
    const season = line.season || null;
    if (!season) continue;
    const status = getItemSeasonStatus({ name: line.name, season }, on);
    if (!status.orderable && status.message) messages.push(status.message);
  }
  if (messages.length === 0) return { ok: true };
  return { ok: false, messages };
}

/** ponytail: smallest runnable check — fails if date windows drift. */
export function seasonsSelfCheck(): void {
  const dec = new Date(2025, 11, 1);
  const mar = new Date(2026, 2, 1);
  const may = new Date(2026, 4, 15);
  const jul = new Date(2026, 6, 1);
  if (!isSeasonActive("strawberry", dec)) throw new Error("strawberry should be active in Dec");
  if (isSeasonActive("strawberry", mar)) throw new Error("strawberry should be off in Mar");
  if (!isSeasonActive("mango", may)) throw new Error("mango should be active in May");
  if (isSeasonActive("mango", jul)) throw new Error("mango should be off in Jul");
}
