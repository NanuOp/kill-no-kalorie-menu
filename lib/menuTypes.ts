export type SeasonId = "strawberry" | "mango";

export type MenuFlags = {
  jain?: boolean;
  spicy?: boolean;
  extremeSpicy?: boolean;
  mustTry?: boolean;
};

export type MenuItem = {
  id?: number;
  name: string;
  price?: number;
  desc?: string;
  flags?: MenuFlags;
  season?: SeasonId;
  isAvailable?: boolean;
  prepMinutes?: number;
  imageUrl?: string;
};

export type MenuCategory = {
  name: string;
  note?: string;
  season?: SeasonId;
  items: MenuItem[];
};

export type CityMenu = {
  /** Whether listed prices already include GST. */
  gstIncluded: boolean;
  /** Short note shown near the menu (e.g. GST / add-ons). */
  notes?: string[];
  categories: MenuCategory[];
};

export type CitySlug = string;

/** Known display overrides; any API branch slug works dynamically. */
export const CITY_ORDER_LABELS: Record<string, string> = {
  thane: "Mumbai",
  gandhidham: "Gandhidham",
  chennai: "Chennai",
};

export function cityDisplayName(slug: string, fallbackName?: string): string {
  return CITY_ORDER_LABELS[slug] ?? fallbackName ?? slug.replace(/-/g, " ");
}

export type City = {
  slug: CitySlug;
  name: string;
  region: string;
  tagline: string;
  rating: number;
  reviewCount: number;
  address: string[];
  hours: string;
  phone?: { label: string; href: string };
  priceRange: string;
  heroImage: string;
  accent: "berry" | "mango";
  menuPdf: string;
  mapsQuery: string;
  links: {
    swiggy?: string;
    zomato?: string;
    instagram?: string;
    district?: string;
  };
};
