import Image from "next/image";
import { toWebp } from "@/lib/webp";
import type { City } from "@/lib/menuTypes";
import { mapEmbedSrc } from "@/data/cities";
import OpenCartButton from "@/components/cart/OpenCartButton";

function HeroStars({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return (
    <span className="text-mango" aria-label={`${rating} out of 5`}>
      {"★".repeat(full)}
      <span className="text-paper/30">{"★".repeat(5 - full)}</span>
    </span>
  );
}

export default function CityHero({ city }: { city: City }) {
  const directions = `https://www.google.com/maps/search/?api=1&query=${city.mapsQuery}`;
  return (
    <header className="relative isolate overflow-hidden bg-ink text-paper">
      <Image
        src={toWebp(city.heroImage)}
        alt={`Kill No Kalorie — ${city.name}`}
        fill
        priority
        sizes="100vw"
        className="object-cover opacity-40"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/30" />

      <div className="relative mx-auto max-w-6xl px-6 pb-16 pt-24 sm:pt-28">
        <p className="font-mono text-sm uppercase tracking-[0.3em] text-mango">
          {city.region}
        </p>
        <h1 className="mt-4 font-display text-6xl uppercase leading-[0.85] tracking-tighter sm:text-8xl lg:text-9xl">
          {city.name}
        </h1>
        <p className="mt-5 max-w-md text-lg text-paper/70">{city.tagline}</p>

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs uppercase tracking-widest text-paper/70">
          <span>
            <HeroStars rating={city.rating} /> {city.rating.toFixed(1)}
          </span>
          <span className="text-paper/30">·</span>
          <span>{city.reviewCount.toLocaleString()} reviews</span>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <OpenCartButton variant="hero">Order Online</OpenCartButton>
          <a
            href={directions}
            target="_blank"
            rel="noreferrer"
            className="border-2 border-paper/40 px-7 py-3.5 font-display text-lg uppercase tracking-widest transition-colors hover:bg-paper hover:text-ink"
          >
            Directions
          </a>
          {city.phone && (
            <a
              href={city.phone.href}
              className="border-2 border-paper/40 px-7 py-3.5 font-display text-lg uppercase tracking-widest transition-colors hover:bg-paper hover:text-ink"
            >
              Call
            </a>
          )}
        </div>
      </div>
    </header>
  );
}

export function CityContact({ city }: { city: City }) {
  const directions = `https://www.google.com/maps/search/?api=1&query=${city.mapsQuery}`;
  const orderLinks = [
    { label: "Swiggy", cart: true as const },
    { label: "Zomato", cart: true as const },
    { label: "Instagram", href: city.links.instagram },
    { label: "District.in", href: city.links.district },
  ].filter((l) => l.cart || l.href) as (
    | { label: string; cart: true }
    | { label: string; href: string }
  )[];

  return (
    <section id="visit" className="bg-ink px-6 py-20 text-paper">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-4xl uppercase tracking-tighter md:text-5xl">
            Visit {city.name}
          </h2>
          <div className="mt-8 space-y-6 font-mono text-sm">
            <div>
              <p className="mb-2 uppercase tracking-widest text-paper/40">Address</p>
              <p className="font-sans text-base not-italic text-paper/90">
                {city.address.map((line, i) => (
                  <span key={i}>
                    {line}
                    {i < city.address.length - 1 && <br />}
                  </span>
                ))}
              </p>
            </div>
            <div className="flex flex-wrap gap-x-12 gap-y-6">
              <div>
                <p className="mb-2 uppercase tracking-widest text-paper/40">Hours</p>
                <p className="text-paper/90">{city.hours}</p>
              </div>
              {city.phone && (
                <div>
                  <p className="mb-2 uppercase tracking-widest text-paper/40">Phone</p>
                  <a href={city.phone.href} className="text-paper/90 hover:text-mango">
                    {city.phone.label}
                  </a>
                </div>
              )}
            </div>
            <a
              href={directions}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center border border-paper/30 px-6 py-3 text-xs uppercase tracking-widest transition-colors hover:bg-paper hover:text-ink"
            >
              Get Directions
            </a>
            {orderLinks.length > 0 && (
              <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
                {orderLinks.map((l) =>
                  "cart" in l ? (
                    <OpenCartButton key={l.label} variant="chip" className="w-full">
                      {l.label}
                    </OpenCartButton>
                  ) : (
                    <a
                      key={l.label}
                      href={l.href}
                      target="_blank"
                      rel="noreferrer"
                      className="border border-paper/10 py-2.5 text-center text-[10px] uppercase tracking-widest transition-colors hover:bg-paper/10"
                    >
                      {l.label}
                    </a>
                  )
                )}
              </div>
            )}
          </div>
        </div>

        <div className="min-h-[320px] overflow-hidden rounded-2xl border border-paper/10">
          <iframe
            title={`Map — Kill No Kalorie ${city.name}`}
            src={mapEmbedSrc(city.mapsQuery)}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full min-h-[320px] w-full"
          />
        </div>
      </div>
    </section>
  );
}
