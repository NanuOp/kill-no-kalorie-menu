# KillNoKalorie (KNK) — Website Project Context

## Brand Overview

**Brand Name:** Kill No Kalorie (KNK)  
**Tagline concept:** "A place where we value the most beautiful thing amidst us — FOOD!"  
**Founders:** Two brothers who are also food bloggers — "We don't just look similar, we love to serve with the same enthusiasm."  
**Website:** www.killnokalorie.com  
**Franchise email:** killnokalorie@gmail.com  
**Franchise phone:** 8082160869 / 8879404213  
**Online presence:** Available on Zomato and Swiggy

---

## Locations

| Branch | City | Key Contact |
|--------|------|-------------|
| Nungambakkam | Chennai | +91 73050 26217 / @killnokalorie_nungambakkam |
| Thane | Mumbai region | 8082160869 / 8879404213 |
| Gandhidham | Gujarat | 8082160869 / 8879404213 |

> **Note for LLM/developer:** The source document describes the Chennai branch as the "main" menu (Aug 2025). Thane and Gandhidham menus share a near-identical structure with different pricing.

---

## Website Vision

### Concept
A **scroll-driven, story-based journey across India** — the user travels from city to city as they scroll, with the menu and visual identity transforming at each location.

### Tech Stack
- **Frontend:** HTML, CSS, GSAP ScrollTrigger, Three.js (or React Three Fiber)
- **Media:** Google Whisk (image generation) + Google Veo (video generation) for dish visuals and cafeteria ambiance — dish photos also sourced from local PC
- **Backend:** Django + PostgreSQL
- **Dynamic data:** AJAX / Fetch API for menu filtering, reviews, branch info
- **Admin:** Add/edit menu items, prices, view orders

### Responsive & Mobile Strategy
- **Dual experience:** Full immersive 3D scroll journey on desktop; smooth, fast, touch-optimized experience on mobile — both feel premium, not one degraded from the other
- **Mobile layout:** Vertical single-column scroll; city sections stack naturally; zig-zag becomes a top-to-bottom flow with animated city cards
- **Touch gestures:** Swipe-friendly menu category tabs, tap-to-expand dish cards, pull-to-refresh on order tracking
- **Performance on mobile:** Lazy-load images, skip heavy Three.js on low-end devices (use CSS/SVG fallback animations), compress Veo videos to WebM with poster frames
- **No horizontal scroll** anywhere on mobile
- **Font sizes & tap targets:** Minimum 44px tap targets, readable typography at all viewport widths
- **Bottom nav bar on mobile** for key actions: Menu, Order, Reserve, Contact
- **PWA-ready:** Installable on home screen, offline menu browsing via service worker cache

### Page Flow
```
Hero (animated)
  ↓
India Route (animated travel path)
  ↓
Mumbai / Thane Section (zig-zag layout)
  ↓
Gandhidham Section
  ↓
Chennai / Nungambakkam Section
  ↓
Unified Cafeteria Experience
  ↓
Customer Reviews
  ↓
Contact + Interactive India Map
  ↓
Footer
```

### Scroll Animation Concept
A glowing dot travels a zig-zag India route:
```
Mumbai ●
        ↘
          ● Gandhidham
        ↙
Chennai ●
```

### Layout Per City
- 60% visual (city skyline / cafeteria render / map)
- 40% information (branch manager, special dishes, timings, ratings, reviews)
- Alternating left/right between cities

---

## Policy Rules (apply across all branches unless noted)

- **Payment:** Cash, Card, UPI only — NO Zomato Gold / Swiggy Dineout
- **GST:** 5% applicable (Chennai menu explicitly; Thane/Gandhidham marked "exclusive of GST")
- **Order cancellation:** Not allowed once placed
- **Preparation time:** Minimum 20 minutes
- **Availability:** Items subject to availability
- **Packaging:** Additional charges apply
- **Cheesecake (1kg / 500g):** 24-hour advance order required
- **Outdoor parties:** 1 week advance booking
- **Indoor private parties:** 2 days advance booking
- **Combos:** Serves one; takeaway not available

---

## Menu — Chennai / Nungambakkam (Main Menu, Aug 2025)
*(Prices include 5% GST)*

### Tiny Plates
| Item | Price |
|------|-------|
| Onion Rings | ₹195 |
| Cheese Corn Balls | ₹210 |
| Nachos with Cheese Sauce | ₹215 |
| Baked Mushroom | ₹225 |
| Jalapeno Cheese Poppers | ₹210 |
| Classic Jacket Potatoes | ₹245 |
| Loaded Nachos | ₹255 |
| Mac & Cheese Balls with Gravy | ₹240 |
| Falafel with Gravy | ₹240 |

### Breads
| Item | Price |
|------|-------|
| Classic Garlic Bread | ₹130 |
| Cheesy Garlic Bread | ₹160 |
| Veggie Cheese Garlic Bread | ₹179 |
| Melting Cheese Garlic Bread | ₹215 |
| Lehsuni Paneer Garlic Bread | ₹215 |
| Classic Bruschetta | ₹199 |
| Japanese Cheese Bun | ₹155 |
| Cajun Spicy Bruschetta | ₹240 |
| Cheese Chilli Toast | ₹225 |
| Pull Apart Garlic Loaf | ₹349 |
- Add-on veggie: ₹49 | Extra cheese: ₹40 | Extra dip: ₹30

### Fries
| Item | Price |
|------|-------|
| Classic | ₹140 |
| Peri Peri | ₹159 |
| Fries with Cheese Sauce | ₹210 |
| Truffle Fries | ₹380 |
| Junkie Mod | ₹255 |
| Paneer Makhani Fries | ₹259 |
| Fiery Hot | ₹229 |
| Chilli Garlic | ₹219 |
| KNK Loaded | ₹269 |
| Spicy Wedges | ₹219 |

### Big Plates
| Item | Price |
|------|-------|
| KNK Platter | ₹299 |
| Cheese Fondue | ₹299 |
| Spicy Paprika Fondue | ₹315 |
| Chocolate Fondue | ₹289 |
- Extra fondue sauce: ₹50 | Extra cheese: ₹40 | Extra dip: ₹30

### Pizza (thin crust, handmade base)
| Item | Price |
|------|-------|
| Margherita | ₹245 |
| Julia Robert | ₹299 |
| Fantasy | ₹259 |
| Sab ka Baap 🌶️🌶️ | ₹275 |
| Spicy Mac and Cheese | ₹299 |
| Exotica Veg | ₹299 |
| Creamy Mushroom | ₹265 |
| Truffle | ₹360 |
| Sicilia | ₹260 |
| Paneer Bhut Jolokia | ₹269 |
| Spicy Hot Veg | ₹285 |
| China Valley | ₹280 |
| Burnt Garlic | ₹250 |
| Peri Peri Paneer | ₹259 |
| Paneer Barbeque | ₹260 |
| Paneer Makhani | ₹285 |
| Pesto Lime Paneer | ₹260 |
- Extra cheese: ₹40 | Add-on veggie: ₹49 | Cheese burst add-on: ₹95

### Pasta
| Item | Price |
|------|-------|
| Classic Mac and Cheese | ₹250 |
| Marinara | ₹259 |
| Alfredo | ₹259 |
| Arabiata | ₹249 |
| Mixed Sauce | ₹259 |
| Chilli Lime Pesto | ₹265 |
| Paneer Makhani | ₹265 |
| Baked Mac and Cheese | ₹275 |
| Baked Alfredo | ₹285 |
| Spicy Baked Mac & Cheese | ₹299 |
| Baked Truffle Pesto | ₹390 |
| Paneer Makhani Mac & Cheese | ₹279 |

### Burgers
| Item | Price |
|------|-------|
| Classic Veg | ₹175 |
| Classic American Blast | ₹215 |
| Barbeque Paneer | ₹215 |
| Mushroom | ₹185 |
| Spicy Paneer | ₹215 |
| Veg Schezwan | ₹215 |
| Peri Peri Paneer | ₹215 |
| Cheese Paneer | ₹275 |
| Falafel | ₹215 |

### Grilled Sandwiches
| Item | Price |
|------|-------|
| Paneer Tikka | ₹215 |
| Cheese Pull | ₹185 |
| Nutella Marshmallow | ₹195 |
| Paneer Schezwan | ₹215 |
| Melting Cheese (3 layers) | ₹349 |
| Caprese | ₹219 |

### Au Gratin
| Item | Price |
|------|-------|
| Classic | ₹315 |
| Bhut Jolokia | ₹329 |

### Enchilada
| Item | Price |
|------|-------|
| Desi Paneer Makhani | ₹310 |
| Desi Exotica | ₹329 |

### Cold Coffee
| Item | Price |
|------|-------|
| Classic Cold Coffee | ₹150 |
| Hazelnut | ₹185 |
| Cheesecake | ₹185 |
| Iced Americano | ₹140 |
| Vietnamese | ₹180 |
| Irish Coffee | ₹199 |
| Caramel | ₹165 |

### Hot Chocolate
| Item | Price |
|------|-------|
| Classic | ₹170 |
| Salted Caramel | ₹189 |
| KitKat | ₹199 |
| Mexican | ₹199 |
| 70% Dark | ₹299 |
| Hazelnut Therapy Crunch | ₹249 |
| Biscoff | ₹299 |
- Add-on whipping cream: ₹30 | Add-on marshmallow: ₹30

### Mocktails
Cranapple, Berry Blast, Cucumber Blast, Kiwi Refresher, Pink Guava, Malt — all ₹189

### Shakes
| Item | Price |
|------|-------|
| Paan Mint Blast | ₹229 |
| Lotus Biscoff | ₹249 |
| Berry Oreo Cheesecake | ₹229 |
| Nutella | ₹219 |
| Rose Lychee | ₹229 |
| Belgian Chocolate | ₹219 |
| Strawberry Banana | ₹229 |
| Brownie Blast | ₹219 |

### Iced Tea
Lemon, Peach — ₹150 | Elderflower, Cucumber Mint Masala — ₹160

### Slushies
Lychee with a Twist, Kiwi Elderflower, Spicy Guava — all ₹109

### Baked Egg-Free Cheesecake
| Item | Price |
|------|-------|
| Classic | ₹269 |
| Nutella | ₹319 |
| Milk & White Chocolate | ₹319 |
| Hot Chocolate Shot | ₹329 |
| Lotus Biscoff | ₹319 |
| Lotus Biscoff Cinnamon | ₹329 |
| Blueberry | ₹319 |
| Red Cherry | ₹319 |
| Nutella Ferrero Rocher | ₹369 |
| KitKat | ₹309 |
| Mango | ₹319 |
> 1kg/500g orders: 24 hours advance notice required

### Eggless Waffles (2 pieces with vanilla ice cream)
KitKat ₹239 | Triple Chocolate ₹249 | Mango Cherry ₹275 | Nutella Ferrero Rocher ₹295 | Blueberry ₹275 | Nutella ₹249 | Lotus Biscoff ₹265 | Milk Chocolate with Crunchy Hazelnut ₹265

### Desserts
Sizzling Black Magic ₹249 | Deep Fried Oreo with Ice Cream ₹199

### Freakshakes
Boy Shake ₹309 | KNK Special ₹309

### KNK Combos
| Combo | Price |
|-------|-------|
| Cheese Chilli Toast + Cucumber Blast | ₹239 |
| Peri Peri Fries + Hazelnut Cold Coffee | ₹239 |
| Maggi + Fries + Lemon Ice Tea | ₹269 |
| Nachos + Peach Ice Tea | ₹259 |
| Alfredo Pasta + Cold Coffee | ₹299 |
| Veg Burger + Nutella Shake | ₹299 |
> Serves one. No takeaway on combos.

---

## Menu — Thane Branch
*(Prices exclusive of GST — slightly lower than Chennai)*

**Key differences / exclusive items:**
- Garlic Podi Fries ₹179 (South Indian twist — malgapodi)
- Creamy Mushroom Fries ₹232
- Chatpata Peri Peri Fries ₹165
- Cheesy Chipotle Fries ₹175
- Mac and Cheese Fries ₹259
- Barbeque Fries ₹165 | Tandoori Mayo Fries ₹165
- Garlic Fries ₹187
- Double Decker Burger ₹235
- Maggi Pizza ₹240
- 3 Cheese Pizza | All in 1 Pizza
- Smokey Peri Peri Garlic Bread ₹250 | Makhani Melting Cheese Garlic Bread ₹250
- Catalan Bread with Mushroom/Jalapenos ₹170
- Paneer Makhani Pasta ₹265 | Paneer Makhani Mac & Cheese ₹270
- Baked Truffle Parmesan Mac & Cheese ₹390 | Baked Truffle Pesto ₹390
- Desi Paneer Mushroom Enchilada ₹275
- Mac & Cheese Sandwich ₹215 | Cheese Chilly Corn Sandwich ₹210
- Tomato Basil Sandwich ₹230 | Smokey Peri Peri Paneer Sandwich ₹215
- Melting Cheese Sandwich ₹325 (3-layer)
- Classic Au Gratin ₹295 | Bhut Jolokia Au Gratin
- Large shake menu: Bourbon, Parle G, Sneaker, Salted Caramel, Bournvita, Zubaan Keshari, Coke Float, Chococoffee, Banana Caramel, Chocomint, Vanilla Creme Brulee
- Mocktails: Mint Mojito, Green Apple Mojito, Watermelon Mojito, Blue Lagoon, Kala Khatta, Kaffir Lime, Passion Energizer, Punjabi Power, Bubble Gum, Ginger Jalwa, Paan Pasand, Berry Peach, Brazilian Lemonade, Berry Apricot
- Large cheesecake range: NY Style, Maltesers, Reese's, Quadratini, White Chocolate Cinnamon + more waffles: Reese's, Oreo's with Milk Choc, Milk Choc Peppermint, Peanut Butter Classic

---

## Menu — Gandhidham Branch
*(Prices exclusive of GST — slightly higher than Thane on many items)*

**Key differences / exclusive items:**
- All Thane items +
- Jamun Kala Khatta ₹175 | Clear Mint Lime ₹175 | Lychee Rose ₹175
- Guava Chilli ₹175 | Mango Passion ₹175 | Lychee Lemon Lemongrass ₹175
- Dal Makhani Fondue ₹374 (unique to Gandhidham)
- Smokey Peri Peri Pizza ₹265 (exclusive)
- Truffle Parmesan Fries ₹395 (vs ₹380 Chennai)

---

## Dietary / Accessibility Flags
- **J** = Jain available
- 🌶️ = Spicy
- 🌶️🌶️ = Extreme Spicy
- ⭐ = Must Try
- **All cheesecakes and waffles are egg-free**
- Entire menu appears to be **vegetarian** (no meat items found across all three branches)

---

## Media & Visual Generation Notes (for Whisk/Veo)

### Dishes to prioritize for AI image generation (Whisk)
High-visual-impact items for hero cards:
- Pull Apart Garlic Loaf
- Cheese Fondue / Chocolate Fondue
- KNK Loaded Fries
- Truffle Fries
- Nutella Ferrero Rocher Cheesecake
- Lotus Biscoff Waffle
- Freakshakes (Boy Shake, KNK Special)
- Sizzling Black Magic (dessert)
- Bhut Jolokia Au Gratin
- Enchiladas

### Videos to generate (Veo)
- Cheese pull from sandwich / pizza
- Fondue dip sequence
- Freakshake pour
- Waffle steam rising
- Barista making cold coffee

### Per-city visual identity suggestions
| City | Vibe | Visual Reference |
|------|------|-----------------|
| Chennai / Nungambakkam | Urban café, South Indian energy | Filter coffee steam, auto-rickshaw, rain |
| Thane / Mumbai | Fast-paced, cosmopolitan | Night skyline, sea link, monsoon |
| Gandhidham | Desert warmth, Gujarati roots | Salt flats, earthy tones, local textiles |

---

## AJAX Endpoints (suggested)
```
GET  /api/branch/{city}          → rating, timings, specials
GET  /api/menu?category={cat}    → filtered menu items
GET  /api/menu?branch={city}     → branch-specific menu
POST /api/reviews                → submit review
GET  /api/search?q={query}       → search dishes
POST /api/reserve                → table reservation
POST /api/order                  → place order (server-side validated)
```

---

## Admin Panel Requirements
- Add / edit / delete menu items
- Update prices per branch
- Toggle item availability
- View and manage orders
- Upload dish images

---

## Notes for LLM Working on This Project
1. **Three separate menus with different pricing** — never mix prices across branches without specifying which branch
2. **Chennai menu has GST included; Thane and Gandhidham are exclusive of GST**
3. Source menus were OCR'd from images — some items may have minor formatting artifacts; treat prices and descriptions as approximate and flag anything unclear
4. **Dish photos exist on client's PC** — Whisk/Veo is supplemental for items without photos
5. The website is a **production SaaS product** — built for real operations across three live branches with Django backend, AJAX-driven UI, and admin panel
6. All menu items across all branches appear to be **fully vegetarian**
7. Jain options are marked J — these are already vegetarian/no-root-vegetable variants
