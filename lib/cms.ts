/**
 * Unified data layer — Django API when reachable, static TS modules as fallback.
 * ponytail: no cache layer; upgrade path = Redis or Next fetch cache tags.
 */

import { cities as staticCities, citySlugs as staticCitySlugs } from "@/data/cities";
import { getMenu as getStaticMenu } from "@/data/menus";
import { knkApi, type ApiBranch, type ApiMenuResponse } from "@/lib/api";
import type { City, CityMenu, CitySlug } from "@/lib/menuTypes";

function stripPrices(note: string): string {
  return note
    .split("·")
    .map((part) => part.trim())
    .filter((part) => part.length > 0 && !part.includes("₹"))
    .join(" · ");
}

function stripMenuPrices(menu: CityMenu): CityMenu {
  return {
    ...menu,
    notes: menu.notes?.map(stripPrices).filter((n) => n.length > 0),
    categories: menu.categories.map((cat) => ({
      ...cat,
      note: cat.note ? stripPrices(cat.note) || undefined : undefined,
      items: cat.items,
    })),
  };
}

function apiBranchToCity(b: ApiBranch): City {
  return {
    slug: b.slug as CitySlug,
    name: b.name,
    region: b.region,
    tagline: b.tagline,
    rating: Number(b.rating),
    reviewCount: b.review_count,
    address: b.address,
    hours: b.hours,
    phone: b.phone ?? undefined,
    priceRange: b.price_range,
    heroImage: b.hero_image,
    accent: b.accent as City["accent"],
    menuPdf: b.menu_pdf,
    mapsQuery: b.maps_query,
    links: b.links as City["links"],
  };
}

function apiMenuToCityMenu(data: ApiMenuResponse): CityMenu {
  return stripMenuPrices({
    gstIncluded: data.gst_included,
    notes: data.notes,
    categories: (data.categories ?? []).map((cat) => ({
      name: cat.name,
      note: cat.note,
      items: cat.items.map((item) => ({
        id: item.id,
        name: item.name,
        ...(item.price != null ? { price: item.price } : {}),
        ...(item.desc ? { desc: item.desc } : {}),
        ...(item.flags && Object.keys(item.flags).length ? { flags: item.flags } : {}),
        ...(item.season ? { season: item.season as "strawberry" | "mango" } : {}),
        isAvailable: item.is_available,
        prepMinutes: item.prep_minutes,
        ...(item.image ? { imageUrl: item.image } : {}),
      })),
    })),
  });
}

async function tryApi<T>(fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch {
    return null;
  }
}

export async function getCitySlugs(): Promise<CitySlug[]> {
  const branches = await tryApi(() => knkApi.branches());
  if (branches?.length) {
    return branches.map((b) => b.slug as CitySlug);
  }
  return [...staticCitySlugs];
}

export async function getCity(slug: CitySlug): Promise<City> {
  const branch = await tryApi(() => knkApi.branch(slug));
  if (branch) return apiBranchToCity(branch);
  const fallback = staticCities[slug as keyof typeof staticCities];
  if (fallback) return fallback;
  throw new Error(`Unknown city: ${slug}`);
}

export async function getMenu(slug: CitySlug): Promise<CityMenu> {
  const data = await tryApi(() => knkApi.menu(slug));
  if (data?.categories) return apiMenuToCityMenu(data);
  return getStaticMenu(slug);
}

export async function getCityPageData(slug: CitySlug): Promise<{ city: City; menu: CityMenu }> {
  const [branch, menuData] = await Promise.all([
    tryApi(() => knkApi.branch(slug)),
    tryApi(() => knkApi.menu(slug)),
  ]);

  const city = branch
    ? apiBranchToCity(branch)
    : staticCities[slug as keyof typeof staticCities];
  if (!city) {
    throw new Error(`Unknown city: ${slug}`);
  }
  const menu = menuData?.categories ? apiMenuToCityMenu(menuData) : getStaticMenu(slug as keyof typeof staticCities);
  return { city, menu };
}

/** ponytail: run via `npm run check:cms` — fails if static fallback breaks. */
export async function selfCheckCms(): Promise<void> {
  const { city, menu } = await getCityPageData("thane");
  if (!city.name || !menu.categories.length) throw new Error("cms self-check failed");
}
