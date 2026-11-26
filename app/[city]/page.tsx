import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import MenuList from "@/components/MenuList";
import CityHero, { CityContact } from "@/components/CityHero";
import CityReviews from "@/components/CityReviews";
import QuestCityTracker from "@/components/QuestCityTracker";
import { getCityPageData, getCitySlugs } from "@/lib/cms";
import type { CitySlug } from "@/lib/menuTypes";

export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
  const slugs = await getCitySlugs();
  return slugs.map((city) => ({ city }));
}

async function cityExists(slug: string): Promise<boolean> {
  const slugs = await getCitySlugs();
  return slugs.includes(slug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city: citySlug } = await params;
  if (!(await cityExists(citySlug))) return {};
  const { city } = await getCityPageData(citySlug);
  const title = `Kill No Kalorie ${city.name} — Menu, Hours & Order`;
  const description = `${city.tagline} Pure-veg cafe in ${city.region}. View the full menu, hours and order online. Rated ${city.rating.toFixed(
    1
  )}★ by ${city.reviewCount.toLocaleString()} guests.`;
  return {
    title,
    description,
    alternates: { canonical: `/${city.slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      images: [{ url: city.heroImage }],
    },
  };
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city: citySlug } = await params;
  if (!(await cityExists(citySlug))) notFound();
  const { city, menu } = await getCityPageData(citySlug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: `Kill No Kalorie — ${city.name}`,
    servesCuisine: ["Cafe", "Pizza", "Pasta", "Continental", "Desserts"],
    priceRange: "$$",
    image: city.heroImage,
    url: `https://www.killnokalorie.com/${city.slug}`,
    ...(city.phone ? { telephone: city.phone.label } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: city.address.join(" "),
      addressLocality: city.name,
      addressCountry: "IN",
    },
    openingHours: city.hours,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: city.rating,
      reviewCount: city.reviewCount,
    },
    sameAs: [
      city.links.swiggy,
      city.links.zomato,
      city.links.instagram,
      city.links.district,
    ].filter(Boolean),
  };

  return (
    <main className="bg-paper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Nav activeCity={city.slug} orderOpensCart />
      <QuestCityTracker city={city.slug} />
      <CityHero city={city} />
      <CityReviews city={city} />
      <MenuList menu={menu} pdfHref={city.menuPdf} citySlug={city.slug} />
      <CityContact city={city} />
      <Footer />
    </main>
  );
}
