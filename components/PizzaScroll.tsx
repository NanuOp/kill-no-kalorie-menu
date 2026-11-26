"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useQuest } from "@/components/QuestProvider";

gsap.registerPlugin(ScrollTrigger);

type Manifest = { frames: string[]; count: number };

const HEIGHT_VH = 320;
const MAX_DPR = 2;
const BASE = encodeURI("/Pizza Landing");
const MOBILE_MQ = "(max-width: 639px)";

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cw: number,
  ch: number
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.max(cw / iw, ch / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (cw - dw) / 2;
  const dy = (ch - dh) / 2;
  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(img, dx, dy, dw, dh);
}

export default function PizzaScroll() {
  const { level } = useQuest();
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const frameRef = useRef({ index: 0 });
  const lastDrawnRef = useRef(-1);

  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(0);
  const [isMobile, setIsMobile] = useState<boolean | null>(null);
  const [mobileSrc, setMobileSrc] = useState<string | null>(null);

  const base = BASE;

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_MQ);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`${base}/manifest.json`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((m: Manifest) => active && setManifest(m))
      .catch(() => active && setManifest({ frames: [], count: 0 }));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isMobile === null || !manifest || manifest.count === 0) return;

    let active = true;
    setReady(false);
    setLoaded(0);
    lastDrawnRef.current = -1;

    if (isMobile) {
      const file = manifest.frames[0];
      const src = `${base}/${file}`;
      setMobileSrc(src);
      const img = new Image();
      img.onload = () => {
        if (!active) return;
        imagesRef.current = [img];
        setLoaded(1);
        setReady(true);
      };
      img.onerror = () => active && setReady(true);
      img.src = src;
      return () => {
        active = false;
      };
    }

    let settled = 0;
    const imgs: HTMLImageElement[] = new Array(manifest.count);
    setMobileSrc(null);

    const onSettled = () => {
      if (!active) return;
      settled += 1;
      setLoaded(settled);
      if (settled === manifest.count) setReady(true);
    };

    manifest.frames.forEach((file, i) => {
      const img = new Image();
      img.onload = onSettled;
      img.onerror = onSettled;
      img.src = `${base}/${file}`;
      imgs[i] = img;
    });
    imagesRef.current = imgs;

    return () => {
      active = false;
    };
  }, [manifest, isMobile]);

  useEffect(() => {
    if (!ready || !manifest || manifest.count === 0 || isMobile) return;
    const section = sectionRef.current;
    const pin = pinRef.current;
    const canvas = canvasRef.current;
    if (!section || !pin || !canvas) return;

    const draw = (index: number) => {
      const idx = Math.max(0, Math.min(manifest.count - 1, index));
      if (idx === lastDrawnRef.current) return;
      lastDrawnRef.current = idx;
      const img = imagesRef.current[idx];
      if (!img?.complete || !img.naturalWidth) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      drawImageCover(ctx, img, canvas.width / dpr, canvas.height / dpr);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const w = pin.clientWidth;
      const h = pin.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      lastDrawnRef.current = -1;
      draw(frameRef.current.index);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(pin);
    resize();

    const tweens: gsap.core.Tween[] = [];
    const state = { frame: 0 };
    const tween = gsap.to(state, {
      frame: manifest.count - 1,
      ease: "none",
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: `+=${HEIGHT_VH - 100}%`,
        scrub: 0.6,
        pin: pin,
        anticipatePin: 1,
      },
      onUpdate: () => {
        const idx = Math.round(state.frame);
        frameRef.current.index = idx;
        draw(idx);
      },
    });
    tweens.push(tween);

    const overlay = overlayRef.current;
    const hint = hintRef.current;
    if (overlay) {
      tweens.push(
        gsap.to(overlay, {
          opacity: 0,
          y: -40,
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=18%",
            scrub: true,
          },
        })
      );
    }
    if (hint) {
      tweens.push(
        gsap.to(hint, {
          opacity: 0,
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=8%",
            scrub: true,
          },
        })
      );
    }

    return () => {
      ro.disconnect();
      tweens.forEach((t) => {
        t.scrollTrigger?.kill();
        t.kill();
      });
    };
  }, [ready, manifest, isMobile]);

  const pct = manifest?.count
    ? Math.round((loaded / (isMobile ? 1 : manifest.count)) * 100)
    : 0;
  const staticHero = isMobile === true;

  return (
    <section
      ref={sectionRef}
      aria-label={staticHero ? "Pizza hero" : "Pizza scroll sequence"}
      className="relative bg-[#070707]"
      style={staticHero ? undefined : { height: `${HEIGHT_VH}vh` }}
    >
      <div ref={pinRef} className="relative h-[100svh] w-full overflow-hidden">
        {staticHero && mobileSrc ? (
          // ponytail: one frame on mobile — no canvas/GSAP/240-image preload
          <img
            src={mobileSrc}
            alt=""
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        )}
        <div className="noise pointer-events-none absolute inset-0 opacity-[0.25]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070707]/80 via-transparent to-[#070707]/30" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070707]/70 via-transparent to-transparent" />

        {!ready && manifest && manifest.count > 0 && !staticHero && (
          <div className="absolute inset-0 z-20 grid place-items-center">
            <div className="flex flex-col items-center gap-4">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-mango" />
              <p className="font-mono text-xs tracking-[0.3em] text-white/50">{pct}%</p>
            </div>
          </div>
        )}

        <div
          ref={overlayRef}
          className="pointer-events-none absolute inset-0 z-10 flex items-end px-6 pb-16 pt-28 sm:items-center sm:pb-0"
        >
          <div className="pointer-events-auto mx-auto w-full max-w-6xl text-paper">
            <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-paper/15 bg-paper/5 px-4 py-2 backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mango opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-mango" />
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-mango">
                Indulgence mode · {level.title}
              </span>
            </div>

            <p className="font-mono text-xs uppercase tracking-[0.35em] text-mango sm:text-sm">
              Pure veg indulgence
            </p>
            <h1 className="mt-4 max-w-3xl font-display text-6xl uppercase leading-[0.88] tracking-tighter sm:text-8xl lg:text-9xl">
              Kill No
              <span className="block text-mango">Kalorie</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-paper/70 sm:text-lg">
              {staticHero
                ? "Comfort food with full flavor. Order in or start your indulgence quest."
                : "Scroll through the craft. Collect indulgence points. Unlock badges."}
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <a
                href="#cities"
                className="inline-flex min-h-11 items-center bg-paper px-8 py-3.5 font-display text-lg uppercase tracking-widest text-ink transition-colors hover:bg-mango"
              >
                Start your quest
              </a>
              <Link
                href="/thane"
                className="inline-flex min-h-11 items-center border border-paper/30 px-8 py-3.5 font-display text-lg uppercase tracking-widest text-paper transition-colors hover:border-paper hover:bg-paper/10"
              >
                View menu
              </Link>
            </div>
          </div>
        </div>

        <p
          ref={hintRef}
          className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.4em] text-paper/40 sm:block"
        >
          Scroll to animate
        </p>
      </div>
    </section>
  );
}
