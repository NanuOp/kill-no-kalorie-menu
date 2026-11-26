import { knkApi } from "@/lib/api";
import {
  activeSeasons,
  isSeasonActive,
  type SeasonId,
  todayIST,
  seasonUnavailableMessage,
  SEASON_META,
  getItemSeasonStatus,
  type SeasonItemRef,
  type CartSeasonLine,
} from "@/lib/seasons";

/** Shape of QuestSettings from the Django backend. */
export interface QuestSettings {
  id: number;
  season_mode: "calendar" | "both_live" | "mango_only" | "strawberry_only" | "none_live";
  orders_use_calendar: boolean;
  section_enabled: boolean;
  custom_headline: string;
  custom_subtext: string;
  default_city_slug: string;
  show_off_season_cards: boolean;
  footer_tagline: string;
  quest_01_label: string;
  quest_02_label: string;
  quest_03_heading: string;
  quest_03_label: string;
  updated_at: string | null;
}

export const DEFAULT_QUEST_SETTINGS: QuestSettings = {
  id: 1,
  season_mode: "calendar",
  orders_use_calendar: false,
  section_enabled: true,
  custom_headline: "",
  custom_subtext: "",
  default_city_slug: "thane",
  show_off_season_cards: false,
  footer_tagline: "",
  quest_01_label: "Quest 01 · Season watch",
  quest_02_label: "Quest 02 · Hall of Fame",
  quest_03_heading: "",
  quest_03_label: "Quest 03 · Choose your arena",
  updated_at: null,
};

export function fetchQuestSettings(): Promise<QuestSettings> {
  return knkApi.questSettings();
}

/** Which seasons are currently active based on backend settings + IST calendar. */
export function activeSeasonsWithConfig(
  settings: QuestSettings,
  on: Date = todayIST()
): SeasonId[] {
  if (settings.season_mode === "none_live") return [];
  if (settings.season_mode === "both_live") return ["strawberry", "mango"];
  if (settings.season_mode === "mango_only") return ["mango"];
  if (settings.season_mode === "strawberry_only") return ["strawberry"];

  // calendar mode — use IST calendar windows
  if (settings.orders_use_calendar) {
    return activeSeasons(on);
  }
  // calendar mode but orders_use_calendar is false: still show live seasons for browsing
  return activeSeasons(on);
}

/** Whether a specific season is considered "live" under the current config. */
export function isSeasonLive(season: SeasonId, settings: QuestSettings, on: Date = todayIST()): boolean {
  if (settings.season_mode === "none_live") return false;
  if (settings.season_mode === "both_live") return true;
  if (settings.season_mode === "mango_only") return season === "mango";
  if (settings.season_mode === "strawberry_only") return season === "strawberry";
  // calendar mode
  return isSeasonActive(season, on);
}

/** Season status for a single menu item, respecting backend config. */
export function getItemSeasonStatusWithConfig(
  item: SeasonItemRef,
  settings: QuestSettings,
  on: Date = todayIST(),
  _includeBadge = false
): { orderable: boolean; season: SeasonId | null; badge: string | null; message: string | null } {
  const season = (item.season as SeasonId | null) ?? null;
  if (!season) return { orderable: true, season: null, badge: null, message: null };

  const live = isSeasonLive(season, settings, on);
  if (live) {
    return {
      orderable: true,
      season,
      badge: null,
      message: null,
    };
  }
  return {
    orderable: false,
    season,
    badge: null,
    message: seasonUnavailableMessage(season),
  };
}

/** Validate that no off-season items are in the cart. */
export function validateCartSeasonsWithConfig(
  items: CartSeasonLine[],
  settings: QuestSettings,
  on: Date = todayIST()
): { ok: true } | { ok: false; messages: string[] } {
  const messages: string[] = [];
  for (const line of items) {
    const season = (line.season as SeasonId | null) ?? null;
    if (!season) continue;
    const live = isSeasonLive(season, settings, on);
    if (!live) {
      messages.push(seasonUnavailableMessage(season));
    }
  }
  if (messages.length === 0) return { ok: true };
  return { ok: false, messages };
}