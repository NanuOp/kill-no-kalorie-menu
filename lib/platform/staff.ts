import { cities, citySlugs } from "@/data/cities";
import type { CitySlug } from "@/lib/menuTypes";
import type { AuthUser } from "@/lib/platform/client";

const CITY_SET = new Set<string>(citySlugs);

export function isStaffCitySlug(value: string): value is CitySlug {
  return CITY_SET.has(value);
}

export function staffCitiesForUser(user: AuthUser): CitySlug[] {
  if (user.role === "admin") return [...citySlugs];
  return (user.branches ?? []).filter(isStaffCitySlug);
}

export function staffCityLabel(slug: CitySlug): string {
  return cities[slug]?.name ?? slug;
}

export function staffDashboardPath(slug: CitySlug): string {
  return `/staff/${slug}/dashboard`;
}
