"use client";

import Link from "next/link";
import { useQuestSettings } from "@/lib/useQuestSettings";
import { footerTagline } from "@/lib/landingCopy";
import { useBranches } from "@/lib/useBranches";

export default function Footer() {
  const { branches } = useBranches();
  const { settings } = useQuestSettings();
  const tagline = footerTagline(branches.length, settings.footer_tagline);
  const orderLinks = branches.find((b) => b.links.swiggy || b.links.zomato) ?? branches[0];

  return (
    <footer className="border-t border-paper/10 bg-ink px-6 py-14 text-paper">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <div className="font-display text-3xl uppercase tracking-tighter md:text-4xl">
              Kill No Kalorie
            </div>
            <p className="mt-3 text-sm text-paper/50">
              A place where we value the most beautiful thing amongst us — FOOD.
              Two brothers, the same enthusiasm for serving it.
            </p>
            <p className="mt-4 font-mono text-xs uppercase tracking-widest text-paper/40">
              killnokalorie@gmail.com · 8082160869 / 8879404213
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-paper/40">
                Locations
              </p>
              <ul className="mt-3 space-y-2 font-mono text-sm">
                {branches.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/${c.slug}`} className="hover:text-mango">
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-paper/40">
                Order
              </p>
              <ul className="mt-3 space-y-2 font-mono text-sm">
                {orderLinks?.links.swiggy && (
                  <li>
                    <a
                      href={orderLinks.links.swiggy}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-mango"
                    >
                      Swiggy
                    </a>
                  </li>
                )}
                {orderLinks?.links.zomato && (
                  <li>
                    <a
                      href={orderLinks.links.zomato}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-mango"
                    >
                      Zomato
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-paper/40">
                Follow
              </p>
              <ul className="mt-3 space-y-2 font-mono text-sm">
                <li>
                  <a
                    href="https://www.instagram.com/killnokalorie/?hl=en"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-mango"
                  >
                    Instagram
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.killnokalorie.com"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-mango"
                  >
                    killnokalorie.com
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <p className="mt-12 font-mono text-[10px] uppercase tracking-[0.3em] text-paper/40">
          © {new Date().getFullYear()} · {tagline}
        </p>
      </div>
    </footer>
  );
}
