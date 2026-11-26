"use client";

import AnimatedCounter from "@/components/AnimatedCounter";
import type { City } from "@/lib/menuTypes";
import { motion } from "framer-motion";

export default function CityReviews({ city }: { city: City }) {
  const googleReviews = `https://www.google.com/maps/search/?api=1&query=${city.mapsQuery}`;
  const fullStars = Math.round(city.rating);

  return (
    <section id="reviews" className="relative overflow-hidden bg-paper px-6 py-20 text-ink">
      <motion.div
        className="pointer-events-none absolute -right-20 top-10 h-56 w-56 rounded-full bg-mango/15 blur-3xl"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 5, repeat: Infinity }}
      />
      <div className="relative mx-auto max-w-6xl">
        <div className="flex flex-col items-start gap-8 sm:flex-row sm:items-end sm:justify-between">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <div className="flex items-center gap-3">
              <span className="font-display text-5xl md:text-6xl">
                <AnimatedCounter value={city.rating} decimals={1} />
              </span>
              <span className="text-2xl text-mango md:text-3xl">
                {Array.from({ length: 5 }).map((_, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 + i * 0.08 }}
                    className={i < fullStars ? "text-mango" : "text-ink/20"}
                  >
                    ★
                  </motion.span>
                ))}
              </span>
            </div>
            <h2 className="mt-4 font-display text-4xl uppercase tracking-tighter md:text-5xl">
              <AnimatedCounter value={city.reviewCount} decimals={0} /> people
              <br className="hidden md:block" /> can&apos;t be wrong
            </h2>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex flex-wrap gap-3 font-mono text-xs uppercase tracking-widest"
          >
            <a
              href={googleReviews}
              target="_blank"
              rel="noreferrer"
              className="border border-ink/20 px-5 py-3 transition-colors hover:bg-ink hover:text-paper"
            >
              Read on Google
            </a>
            {city.links.zomato && (
              <a
                href={city.links.zomato}
                target="_blank"
                rel="noreferrer"
                className="border border-ink/20 px-5 py-3 transition-colors hover:bg-ink hover:text-paper"
              >
                Read on Zomato
              </a>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
