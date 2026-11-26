import { useQuery } from "@tanstack/react-query";
import { cityList as staticCityList } from "@/data/cities";
import { knkApi, type ApiBranch } from "@/lib/api";
import { cityDisplayName } from "@/lib/menuTypes";
import { toWebp } from "@/lib/webp";

export type PublicBranch = {
  slug: string;
  name: string;
  region: string;
  rating: number;
  heroImage: string;
  links: ApiBranch["links"];
};

function mapBranch(b: ApiBranch): PublicBranch {
  return {
    slug: b.slug,
    name: cityDisplayName(b.slug, b.name),
    region: b.region,
    rating: Number(b.rating),
    heroImage: toWebp(b.hero_image || "/menu/hero-freakshake.webp"),
    links: b.links ?? {},
  };
}

export async function fetchPublicBranches(): Promise<PublicBranch[]> {
  try {
    const rows = await knkApi.branches();
    if (rows.length) return rows.map(mapBranch);
  } catch {
    /* API down — static fallback below */
  }
  return staticCityList.map((c) => ({
    slug: c.slug,
    name: cityDisplayName(c.slug, c.name),
    region: c.region,
    rating: c.rating,
    heroImage: toWebp(c.heroImage),
    links: c.links,
  }));
}

/** Active branches for Nav, Footer, homepage — refetches from API (30s stale). */
export function useBranches() {
  const { data, isLoading, refetch, isError } = useQuery({
    queryKey: ["public-branches"],
    queryFn: fetchPublicBranches,
    staleTime: 30_000,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });
  const branches =
    data ??
    staticCityList.map((c) => ({
      slug: c.slug,
      name: cityDisplayName(c.slug, c.name),
      region: c.region,
      rating: c.rating,
      heroImage: toWebp(c.heroImage),
      links: c.links,
    }));
  return { branches, count: branches.length, loading: isLoading, error: isError, refresh: refetch };
}
