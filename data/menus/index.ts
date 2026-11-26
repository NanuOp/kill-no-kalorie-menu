import type { CityMenu, CitySlug } from "@/lib/menuTypes";
import chennaiMenu from "./chennai";
import thaneMenu from "./thane";
import gandhidhamMenu from "./gandhidham";
import { seasonalCategories } from "./seasonal";

export const menus: Record<CitySlug, CityMenu> = {
  chennai: chennaiMenu,
  thane: thaneMenu,
  gandhidham: gandhidhamMenu,
};

function withSeasonal(menu: CityMenu): CityMenu {
  return { ...menu, categories: [...seasonalCategories, ...menu.categories] };
}

/** Remove "₹NN" price tokens from a note, keeping the descriptive parts. */
function stripPrices(note: string): string {
  return note
    .split("·")
    .map((part) => part.trim())
    .filter((part) => part.length > 0 && !part.includes("₹"))
    .join(" · ");
}

/** Returns a price-free copy of the menu (prices intentionally not shown). */
export function getMenu(slug: CitySlug): CityMenu {
  const menu = withSeasonal(menus[slug]);
  return {
    ...menu,
    notes: menu.notes?.map(stripPrices).filter((n) => n.length > 0),
    categories: menu.categories.map((cat) => ({
      ...cat,
      note: cat.note ? stripPrices(cat.note) || undefined : undefined,
      items: cat.items.map((item) => ({
        name: item.name,
        ...(item.desc ? { desc: item.desc } : {}),
        ...(item.flags ? { flags: item.flags } : {}),
      })),
    })),
  };
}
