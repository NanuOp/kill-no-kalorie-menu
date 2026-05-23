import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import heroShake from "@/assets/hero-freakshake.jpg";
import mangoCheesecake from "@/assets/mango-cheesecake.jpg";
import strawberryShake from "@/assets/strawberry-shake.jpg";
import doubleDecker from "@/assets/double-decker.jpg";
import chinaPizza from "@/assets/china-pizza.jpg";
import biscoffCheesecake from "@/assets/biscoff-cheesecake.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kill No Kalorie — Thane's Indulgence Cafe" },
      {
        name: "description",
        content:
          "Pure-veg cafe in Naupada, Thane West. Freakshakes, loaded pizzas, seasonal mango & strawberry menus. Quality is our recipe.",
      },
      { property: "og:title", content: "Kill No Kalorie — Thane's Indulgence Cafe" },
      {
        property: "og:description",
        content:
          "Freakshakes, cheese-burst pizzas & seasonal mango/strawberry desserts in Thane West.",
      },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap",
      },
    ],
  }),
  component: Index,
});

type Season = "mango" | "strawberry";

const seasonalItems: Record<Season, { name: string; price: string; tag: string; img: string }[]> = {
  mango: [
    { name: "Mango Freakshake", price: "₹380", tag: "Seasonal Only", img: heroShake },
    { name: "Alphonso Cheesecake", price: "₹320", tag: "Limited", img: mangoCheesecake },
    { name: "Mango Ying Cake", price: "₹290", tag: "Fan Favorite", img: mangoCheesecake },
  ],
  strawberry: [
    { name: "Strawberry Freakshake", price: "₹360", tag: "Seasonal Only", img: strawberryShake },
    { name: "Strawberry Ying", price: "₹280", tag: "Soft & Refreshing", img: strawberryShake },
    { name: "Strawberry Cheesecake", price: "₹310", tag: "Bestseller", img: biscoffCheesecake },
  ],
};

const signatures = [
  { name: "Nutella Freakshake", price: "₹390", desc: "Overflowing whipped cream, candy, drama.", img: heroShake },
  { name: "China Valley Pizza", price: "₹340", desc: "Indo-Chinese fusion loaded with extra mozzarella.", img: chinaPizza },
  { name: "Double Decker Burger", price: "₹280", desc: "Two pure-veg patties, melted cheese, secret sauce.", img: doubleDecker },
  { name: "Lotus Biscoff Cheesecake", price: "₹280", desc: "Rich, creamy, generous Speculoos crunch.", img: biscoffCheesecake },
];

const reviews = [
  { quote: "The Strawberry menu was a highlight — the flavors were delicious and creative.", author: "Pooja Singh", role: "Local Guide · 30 reviews", tone: "berry" as const },
  { quote: "Must try their chipotle fries and strawberry cheesecake. Tiny yet cozy place.", author: "Prajakta Yadav", role: "Local Guide · 9 reviews", tone: "mango" as const },
  { quote: "One of my top favourites now. Kill No Kalorie is tiny yet cozy and fuss-free.", author: "Ramsha Tausalkar", role: "Local Guide · 303 reviews", tone: "berry" as const },
  { quote: "Strawberry shake was refreshing and the strawberry ying was delicious.", author: "Anuj Kadam", role: "Local Guide · 61 reviews", tone: "mango" as const },
];

function Index() {
  const [season, setSeason] = useState<Season>("mango");

  return (
    <div className="bg-paper text-ink min-h-screen">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-berry text-paper px-6 py-4 flex justify-between items-center border-b border-ink/10">
        <a href="#top" className="font-display text-2xl tracking-tighter uppercase">
          Kill No Kalorie
        </a>
        <div className="hidden md:flex gap-8 text-xs font-mono uppercase tracking-widest">
          <a href="#seasonals" className="hover:line-through">Seasonals</a>
          <a href="#menu" className="hover:line-through">Menu</a>
          <a href="#reviews" className="hover:line-through">Reviews</a>
          <a href="#visit" className="hover:line-through">Visit</a>
        </div>
        <a
          href="https://www.swiggy.com"
          target="_blank"
          rel="noreferrer"
          className="md:hidden text-xs font-mono uppercase tracking-widest underline"
        >
          Order
        </a>
      </nav>

      <main id="top">
        {/* Hero */}
        <section className="relative pt-20 pb-16 px-6 overflow-hidden">
          <div className="absolute -top-10 -right-10 font-display text-[25vw] text-berry/5 leading-none select-none uppercase pointer-events-none">
            Indulge
          </div>

          <div className="max-w-6xl mx-auto relative">
            <div className="grid lg:grid-cols-12 gap-12 items-end">
              <div className="lg:col-span-7">
                <p className="font-mono text-sm text-berry mb-4 uppercase tracking-[0.2em]">
                  (01) Pure Veg Indulgence — Thane West
                </p>
                <h1 className="font-display text-6xl md:text-8xl lg:text-9xl uppercase leading-[0.85] tracking-tighter mb-8 animate-slide-up">
                  Quality is <br />
                  <span className="text-mango">Our Recipe.</span>
                </h1>
                <p className="max-w-md text-lg text-pretty leading-relaxed mb-8 text-ink/70">
                  A cozy haven in Naupada for unapologetically decadent comfort food. From
                  freakshakes that defy gravity to pizzas loaded beyond reason. Eat, play, chill.
                </p>
                <div className="flex flex-wrap gap-4">
                  <a
                    href="https://www.swiggy.com"
                    target="_blank"
                    rel="noreferrer"
                    className="bg-ink text-paper px-8 py-4 font-display uppercase tracking-widest text-lg hover:bg-berry transition-colors duration-300"
                  >
                    Order Online
                  </a>
                  <a
                    href="tel:08082160869"
                    className="border-2 border-ink px-8 py-4 font-display uppercase tracking-widest text-lg hover:bg-ink hover:text-paper transition-all"
                  >
                    Reserve Table
                  </a>
                </div>
              </div>
              <div className="lg:col-span-5 animate-pop-in [animation-delay:200ms]">
                <div className="w-full aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl rotate-2 ring-1 ring-ink/5">
                  <img
                    src={heroShake}
                    alt="Signature Nutella freakshake overflowing with whipped cream and donut"
                    width={1080}
                    height={1350}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Seasonals */}
        <section id="seasonals" className="py-24 bg-mango/10 border-y border-ink/5">
          <div className="max-w-6xl mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-baseline mb-16 gap-8">
              <h2 className="font-display text-5xl md:text-6xl uppercase tracking-tighter">
                The Seasonals
              </h2>
              <div className="flex bg-ink/5 p-1 rounded-full">
                <button
                  onClick={() => setSeason("mango")}
                  className={`px-6 py-2 rounded-full font-mono text-xs uppercase tracking-widest transition-all ${
                    season === "mango" ? "bg-paper shadow-sm text-ink" : "text-ink/40"
                  }`}
                >
                  Mango Rush
                </button>
                <button
                  onClick={() => setSeason("strawberry")}
                  className={`px-6 py-2 rounded-full font-mono text-xs uppercase tracking-widest transition-all ${
                    season === "strawberry" ? "bg-paper shadow-sm text-ink" : "text-ink/40"
                  }`}
                >
                  Strawberry Love
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-10">
              {seasonalItems[season].map((item) => (
                <div key={item.name} className="group cursor-pointer animate-pop-in">
                  <div className="w-full aspect-square rounded-lg mb-6 overflow-hidden bg-white">
                    <img
                      src={item.img}
                      alt={item.name}
                      loading="lazy"
                      width={800}
                      height={800}
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                    />
                  </div>
                  <h3 className="font-display text-2xl uppercase">{item.name}</h3>
                  <p className="font-mono text-xs text-ink/60 uppercase mt-2">
                    {item.price} — {item.tag}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Signature Menu */}
        <section id="menu" className="py-24 px-6">
          <div className="max-w-6xl mx-auto">
            <p className="font-mono text-sm text-berry mb-4 uppercase tracking-[0.2em]">
              (02) Hall of Fame
            </p>
            <h2 className="font-display text-5xl md:text-6xl uppercase tracking-tighter mb-16">
              Crowd Pleasers
            </h2>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {signatures.map((s) => (
                <article key={s.name} className="group">
                  <div className="w-full aspect-square overflow-hidden rounded-lg mb-5 bg-white ring-1 ring-ink/5">
                    <img
                      src={s.img}
                      alt={s.name}
                      loading="lazy"
                      width={800}
                      height={800}
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                    />
                  </div>
                  <div className="flex justify-between items-baseline mb-2">
                    <h3 className="font-display text-xl uppercase tracking-tight">{s.name}</h3>
                    <span className="font-mono text-sm text-berry">{s.price}</span>
                  </div>
                  <p className="text-sm text-ink/60 text-pretty">{s.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Reviews */}
        <section id="reviews" className="py-24 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <span className="font-display text-4xl">4.0</span>
              <div className="flex text-mango text-xl">★★★★☆</div>
            </div>
            <h2 className="font-display text-5xl uppercase tracking-tighter mb-10">
              1,976 People <br className="hidden md:block" />
              Can't Be Wrong
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {reviews.map((r, i) => (
                <div
                  key={r.author}
                  className={`bg-paper p-6 border-l-4 shadow-sm ${
                    r.tone === "berry" ? "border-berry" : "border-mango"
                  } ${i % 2 === 0 ? "rotate-[0.6deg]" : "-rotate-[0.6deg]"}`}
                >
                  <p className="italic text-lg text-pretty font-medium mb-4">
                    “{r.quote}”
                  </p>
                  <p className="font-mono text-xs uppercase tracking-widest text-ink/60">
                    — {r.author} · {r.role}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Locations */}
        <section id="visit" className="py-24 px-6 bg-ink text-paper">
          <div className="max-w-6xl mx-auto">
            <h2 className="font-display text-5xl md:text-6xl uppercase tracking-tighter mb-16">
              Find Us
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {/* Thane */}
              <div className="bg-paper/5 border border-paper/10 p-8 rounded-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-berry/20 blur-3xl" />
                <div className="relative">
                  <h3 className="font-display text-2xl uppercase mb-2">Thane</h3>
                  <p className="font-mono text-xs text-paper/40 uppercase tracking-widest mb-6">Flagship · 4.0 ★ · 1,976 reviews</p>
                  <div className="space-y-6 font-mono text-sm">
                    <div>
                      <p className="text-paper/40 uppercase mb-2">Address</p>
                      <p className="text-base font-body not-italic">
                        Kulkarni CHS, Ghantali Devi Rd,
                        <br />
                        Near Sai Baba Mandir, Naupada,
                        <br />
                        Thane West, MH 400602
                      </p>
                    </div>
                    <div>
                      <p className="text-paper/40 uppercase mb-2">Hours</p>
                      <p>12:30 PM – 10:00 PM</p>
                    </div>
                    <div className="flex justify-between">
                      <div>
                        <p className="text-paper/40 uppercase mb-2">Phone</p>
                        <a href="tel:08082160869" className="hover:text-mango transition-colors">080821 60869</a>
                      </div>
                      <div>
                        <p className="text-paper/40 uppercase mb-2">Price</p>
                        <p>₹200 – ₹400</p>
                      </div>
                    </div>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=Kill+No+Kalorie+Thane"
                      target="_blank"
                      rel="noreferrer"
                      className="block w-full text-center border border-paper/20 py-3 uppercase tracking-widest text-xs hover:bg-paper hover:text-ink transition-colors"
                    >
                      Get Directions
                    </a>
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <a href="https://www.swiggy.com/city/mumbai/kill-no-kalorie-thane-west-rest34423" target="_blank" rel="noreferrer" className="text-center border border-paper/10 py-2 text-[10px] uppercase tracking-widest hover:bg-paper/10 transition-colors">Swiggy</a>
                      <a href="https://www.zomato.com/mumbai/kill-no-kalorie-naupada-thane-west" target="_blank" rel="noreferrer" className="text-center border border-paper/10 py-2 text-[10px] uppercase tracking-widest hover:bg-paper/10 transition-colors">Zomato</a>
                      <a href="https://www.instagram.com/killnokalorie/?hl=en" target="_blank" rel="noreferrer" className="text-center border border-paper/10 py-2 text-[10px] uppercase tracking-widest hover:bg-paper/10 transition-colors">Instagram</a>
                      <a href="https://www.district.in/dining/mumbai/kill-no-kalorie-naupada-thane-west" target="_blank" rel="noreferrer" className="text-center border border-paper/10 py-2 text-[10px] uppercase tracking-widest hover:bg-paper/10 transition-colors">District.in</a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Gandhidham */}
              <div className="bg-paper/5 border border-paper/10 p-8 rounded-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-mango/20 blur-3xl" />
                <div className="relative">
                  <h3 className="font-display text-2xl uppercase mb-2">Gandhidham</h3>
                  <p className="font-mono text-xs text-paper/40 uppercase tracking-widest mb-6">Gujarat · 3.7 ★ · 798 reviews</p>
                  <div className="space-y-6 font-mono text-sm">
                    <div>
                      <p className="text-paper/40 uppercase mb-2">Address</p>
                      <p className="text-base font-body not-italic">
                        Shop no 154, Ward no 6, Plot no 2,
                        <br />
                        Next to HDFC Bank, Ward 7,
                        <br />
                        Gandhidham, Gujarat 370205
                      </p>
                    </div>
                    <div>
                      <p className="text-paper/40 uppercase mb-2">Hours</p>
                      <p>11:30 AM – 11:30 PM</p>
                    </div>
                    <div className="flex justify-between">
                      <div>
                        <p className="text-paper/40 uppercase mb-2">Phone</p>
                        <p>—</p>
                      </div>
                      <div>
                        <p className="text-paper/40 uppercase mb-2">Price</p>
                        <p>₹200 – ₹400</p>
                      </div>
                    </div>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=Kill+No+Kalorie+Gandhidham"
                      target="_blank"
                      rel="noreferrer"
                      className="block w-full text-center border border-paper/20 py-3 uppercase tracking-widest text-xs hover:bg-paper hover:text-ink transition-colors"
                    >
                      Get Directions
                    </a>
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <a href="https://www.swiggy.com/city/gandhidham/kill-no-kalorie-gopalpuri-rest1025021" target="_blank" rel="noreferrer" className="text-center border border-paper/10 py-2 text-[10px] uppercase tracking-widest hover:bg-paper/10 transition-colors">Swiggy</a>
                      <a href="https://www.zomato.com/gandhidham/kill-no-kalorie-gandhidham-locality/order" target="_blank" rel="noreferrer" className="text-center border border-paper/10 py-2 text-[10px] uppercase tracking-widest hover:bg-paper/10 transition-colors">Zomato</a>
                      <a href="https://www.instagram.com/killnokalorie_gandhidham/" target="_blank" rel="noreferrer" className="text-center border border-paper/10 py-2 text-[10px] uppercase tracking-widest hover:bg-paper/10 transition-colors">Instagram</a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Chennai */}
              <div className="bg-paper/5 border border-paper/10 p-8 rounded-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-berry/20 blur-3xl" />
                <div className="relative">
                  <h3 className="font-display text-2xl uppercase mb-2">Chennai</h3>
                  <p className="font-mono text-xs text-paper/40 uppercase tracking-widest mb-6">Nungambakkam · 3.6 ★ · 334 reviews</p>
                  <div className="space-y-6 font-mono text-sm">
                    <div>
                      <p className="text-paper/40 uppercase mb-2">Address</p>
                      <p className="text-base font-body not-italic">
                        First Floor, RNJ Enclave, No: 11,
                        <br />
                        Mahalingapuram Main Rd,
                        <br />
                        Nungambakkam, Chennai, TN 600034
                      </p>
                    </div>
                    <div>
                      <p className="text-paper/40 uppercase mb-2">Hours</p>
                      <p>12:30 PM – 10:30 PM</p>
                    </div>
                    <div className="flex justify-between">
                      <div>
                        <p className="text-paper/40 uppercase mb-2">Phone</p>
                        <p>—</p>
                      </div>
                      <div>
                        <p className="text-paper/40 uppercase mb-2">Price</p>
                        <p>₹200 – ₹600</p>
                      </div>
                    </div>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=Kill+No+Kalorie+Chennai"
                      target="_blank"
                      rel="noreferrer"
                      className="block w-full text-center border border-paper/20 py-3 uppercase tracking-widest text-xs hover:bg-paper hover:text-ink transition-colors"
                    >
                      Get Directions
                    </a>
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <a href="https://www.swiggy.com/city/chennai/kill-no-kalorie-mahalingapuram-main-road-nungambakkam-rest794154" target="_blank" rel="noreferrer" className="text-center border border-paper/10 py-2 text-[10px] uppercase tracking-widest hover:bg-paper/10 transition-colors">Swiggy</a>
                      <a href="https://www.zomato.com/chennai/kill-no-kalorie-1-nungambakkam" target="_blank" rel="noreferrer" className="text-center border border-paper/10 py-2 text-[10px] uppercase tracking-widest hover:bg-paper/10 transition-colors">Zomato</a>
                      <a href="https://www.instagram.com/killnokalorie_nungambakkam/" target="_blank" rel="noreferrer" className="text-center border border-paper/10 py-2 text-[10px] uppercase tracking-widest hover:bg-paper/10 transition-colors">Instagram</a>
                      <a href="https://www.district.in/dining/chennai/kill-no-kalorie-1-nungambakkam" target="_blank" rel="noreferrer" className="text-center border border-paper/10 py-2 text-[10px] uppercase tracking-widest hover:bg-paper/10 transition-colors">District.in</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-ink text-paper py-12 px-6 border-t border-paper/10">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="font-display text-3xl md:text-4xl tracking-tighter uppercase">
              Kill No Kalorie
            </div>
            <div className="flex gap-6 font-mono text-xs uppercase tracking-widest text-paper/60">
              <a href="https://www.instagram.com/killnokalorie/?hl=en" target="_blank" rel="noreferrer" className="hover:text-mango">Instagram</a>
              <a href="https://www.swiggy.com/city/mumbai/kill-no-kalorie-thane-west-rest34423" target="_blank" rel="noreferrer" className="hover:text-mango">Swiggy</a>
              <a href="https://www.zomato.com/mumbai/kill-no-kalorie-naupada-thane-west" target="_blank" rel="noreferrer" className="hover:text-mango">Zomato</a>
            </div>
            <p className="font-mono text-[10px] text-paper/40 uppercase tracking-[0.3em]">
              © 2026 · Thane's Original Indulgence Bar
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
