export type BadgeId =
  | "first_bite"
  | "menu_explorer"
  | "city_starter"
  | "city_hopper"
  | "seasonal_scout"
  | "indulgence_king";

export type QuestAction =
  | { type: "visit_city"; city: string }
  | { type: "open_category"; id: string }
  | { type: "toggle_season"; season: string }
  | { type: "start_live_season"; season: string }
  | { type: "reach_section"; id: string };

export type QuestState = {
  xp: number;
  citiesVisited: string[];
  categoriesOpened: string[];
  seasonsSeen: string[];
  sectionsReached: string[];
  badges: BadgeId[];
};

export type LevelInfo = {
  level: number;
  title: string;
  xp: number;
  xpIntoLevel: number;
  xpForLevel: number;
  progress: number;
};

export type AwardResult = {
  state: QuestState;
  xpGained: number;
  leveledUp: boolean;
  newBadges: BadgeId[];
  level: LevelInfo;
};

const STORAGE_KEY = "knk-quest-v1";

export const XP = {
  visit_city: 50,
  open_category: 25,
  toggle_season: 15,
  start_live_season: 30,
  reach_section: 10,
} as const;

export const LEVELS = [
  { title: "Snack Curious" },
  { title: "Comfort Food Fan" },
  { title: "Cheese Pull Pro" },
  { title: "Freakshake Fiend" },
  { title: "Menu Master" },
  { title: "KNK Legend" },
] as const;

export const BADGES: Record<
  BadgeId,
  { label: string; abbr: string; hint: string }
> = {
  first_bite: { label: "First Bite", abbr: "FB", hint: "Open any menu category" },
  menu_explorer: { label: "Menu Explorer", abbr: "ME", hint: "Open 5 menu categories" },
  city_starter: { label: "City Starter", abbr: "CS", hint: "Visit your first city" },
  city_hopper: { label: "City Hopper", abbr: "CH", hint: "Visit all 3 cities" },
  seasonal_scout: {
    label: "Seasonal Scout",
    abbr: "SS",
    hint: "Open Strawberry & Mango menus on a city page",
  },
  indulgence_king: { label: "Indulgence King", abbr: "IK", hint: "Reach level 5" },
};

const EMPTY: QuestState = {
  xp: 0,
  citiesVisited: [],
  categoriesOpened: [],
  seasonsSeen: [],
  sectionsReached: [],
  badges: [],
};

export function levelFromXp(xp: number): LevelInfo {
  const perLevel = 100;
  const max = LEVELS.length - 1;
  const raw = Math.floor(xp / perLevel);
  const level = Math.min(raw, max);
  const xpIntoLevel = xp - level * perLevel;
  const xpForLevel = level >= max ? perLevel : perLevel;
  const progress = level >= max ? 1 : xpIntoLevel / perLevel;
  return {
    level: level + 1,
    title: LEVELS[level].title,
    xp,
    xpIntoLevel,
    xpForLevel,
    progress,
  };
}

function hasBadge(state: QuestState, id: BadgeId) {
  return state.badges.includes(id);
}

function openedCategory(state: QuestState, categoryName: string) {
  return state.categoriesOpened.some(
    (id) => id === categoryName || id.endsWith(`:${categoryName}`)
  );
}

function grantBadges(state: QuestState): BadgeId[] {
  const next = new Set(state.badges);
  if (state.categoriesOpened.length >= 1) next.add("first_bite");
  if (state.categoriesOpened.length >= 5) next.add("menu_explorer");
  if (state.citiesVisited.length >= 1) next.add("city_starter");
  if (state.citiesVisited.length >= 3) next.add("city_hopper");
  if (
    openedCategory(state, "Strawberry Season") &&
    openedCategory(state, "Mango Season")
  ) {
    next.add("seasonal_scout");
  }
  if (levelFromXp(state.xp).level >= 5) next.add("indulgence_king");
  const merged = Array.from(next);
  return merged.filter((b) => !state.badges.includes(b));
}

export function applyAction(state: QuestState, action: QuestAction): AwardResult {
  const prevLevel = levelFromXp(state.xp).level;
  let xpGained = 0;
  const next: QuestState = {
    ...state,
    citiesVisited: [...state.citiesVisited],
    categoriesOpened: [...state.categoriesOpened],
    seasonsSeen: [...state.seasonsSeen],
    sectionsReached: [...state.sectionsReached],
    badges: [...state.badges],
  };

  switch (action.type) {
    case "visit_city":
      if (!next.citiesVisited.includes(action.city)) {
        next.citiesVisited.push(action.city);
        xpGained += XP.visit_city;
      }
      break;
    case "open_category":
      if (!next.categoriesOpened.includes(action.id)) {
        next.categoriesOpened.push(action.id);
        xpGained += XP.open_category;
      }
      break;
    case "toggle_season":
      if (!next.seasonsSeen.includes(action.season)) {
        next.seasonsSeen.push(action.season);
        xpGained += XP.toggle_season;
      }
      break;
    case "start_live_season": {
      const key = `live-season-go:${action.season}`;
      if (!next.sectionsReached.includes(key)) {
        next.sectionsReached.push(key);
        xpGained += XP.start_live_season;
      }
      break;
    }
    case "reach_section":
      if (!next.sectionsReached.includes(action.id)) {
        next.sectionsReached.push(action.id);
        xpGained += XP.reach_section;
      }
      break;
  }

  next.xp += xpGained;
  const newBadges = grantBadges(next);
  next.badges = [...next.badges, ...newBadges];
  const level = levelFromXp(next.xp);

  return {
    state: next,
    xpGained,
    leveledUp: level.level > prevLevel,
    newBadges,
    level,
  };
}

export function loadQuest(): QuestState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    return EMPTY;
  }
}

export function saveQuest(state: QuestState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ponytail: smallest runnable check for quest math
if (typeof process !== "undefined" && process.env.NODE_ENV !== "production") {
  const s = applyAction(EMPTY, { type: "open_category", id: "pizza" });
  console.assert(s.xpGained === 25 && s.newBadges.includes("first_bite"));
  const hopper = ["thane", "chennai", "gandhidham"].reduce(
    (acc, city) => applyAction(acc.state, { type: "visit_city", city }),
    { state: EMPTY, xpGained: 0, leveledUp: false, newBadges: [] as BadgeId[], level: levelFromXp(0) }
  );
  console.assert(hopper.newBadges.includes("city_hopper"));
  const scout = applyAction(
    {
      ...EMPTY,
      categoriesOpened: ["thane:Strawberry Season", "chennai:Mango Season"],
    },
    { type: "open_category", id: "unused" }
  );
  console.assert(scout.state.badges.includes("seasonal_scout"));
}
