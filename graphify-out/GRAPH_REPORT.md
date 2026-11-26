# Graph Report - .  (2026-06-23)

## Corpus Check
- Corpus is ~28,736 words - fits in a single context window. You may not need a graph.

## Summary
- 206 nodes · 277 edges · 24 communities (14 shown, 10 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_App Router Pages|App Router Pages]]
- [[_COMMUNITY_Dependencies & Config|Dependencies & Config]]
- [[_COMMUNITY_Indulgence Quest System|Indulgence Quest System]]
- [[_COMMUNITY_Menu List UI|Menu List UI]]
- [[_COMMUNITY_Brand & Product Vision|Brand & Product Vision]]
- [[_COMMUNITY_TypeScript Config|TypeScript Config]]
- [[_COMMUNITY_Home Page Sections|Home Page Sections]]
- [[_COMMUNITY_Menu Data & Pricing|Menu Data & Pricing]]
- [[_COMMUNITY_Root Layout & SEO|Root Layout & SEO]]
- [[_COMMUNITY_Scroll Sequence Engine|Scroll Sequence Engine]]
- [[_COMMUNITY_Loading Skeletons|Loading Skeletons]]
- [[_COMMUNITY_Quest Motion Layer|Quest Motion Layer]]
- [[_COMMUNITY_City Hero & Contact|City Hero & Contact]]
- [[_COMMUNITY_Navigation|Navigation]]
- [[_COMMUNITY_Reviews & Social Proof|Reviews & Social Proof]]
- [[_COMMUNITY_Reveal Animations|Reveal Animations]]
- [[_COMMUNITY_Frame Manifest Script|Frame Manifest Script]]
- [[_COMMUNITY_Menu Type Definitions|Menu Type Definitions]]
- [[_COMMUNITY_Tilt Card Interaction|Tilt Card Interaction]]
- [[_COMMUNITY_Footer|Footer]]
- [[_COMMUNITY_Animated Counters|Animated Counters]]

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 15 edges
2. `useQuest()` - 9 edges
3. `scripts` - 8 edges
4. `CitySlug` - 7 edges
5. `CityMenu` - 6 edges
6. `cityList` - 4 edges
7. `City` - 4 edges
8. `levelFromXp()` - 4 edges
9. `applyAction()` - 4 edges
10. `Scroll-Driven India Journey Vision` - 4 edges

## Surprising Connections (you probably didn't know these)
- `Production Marketing Site Goal` --conceptually_related_to--> `Kill No Kalorie Brand`  [INFERRED]
  docs/BUILD_LOG.md → context_KNK_website.md
- `City Pages /thane /gandhidham /chennai` --conceptually_related_to--> `Three Branch Locations`  [INFERRED]
  docs/BUILD_LOG.md → context_KNK_website.md
- `Framer Motion` --conceptually_related_to--> `Indulgence Quest Gamification`  [INFERRED]
  README.md → docs/BUILD_LOG.md
- `GSAP ScrollTrigger` --conceptually_related_to--> `Scroll-Driven India Journey Vision`  [INFERRED]
  docs/BUILD_LOG.md → context_KNK_website.md
- `No Backend Marketing Architecture` --conceptually_related_to--> `Django PostgreSQL Backend Vision`  [INFERRED]
  docs/BUILD_LOG.md → context_KNK_website.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Three Branch Menu Sources** — main_menu_knk_aug2025_chennai_nungambakkam, menu_knk_thane_2024_1_thane_branch_menu, menu_knk_ganhdidham_gandhidham_branch_menu [EXTRACTED 1.00]
- **Client-Requested UI Removals** — docs_build_log_maps_scroll_removed, docs_build_log_hero_emojis_removed, docs_build_log_quest_badge_emojis_removed, docs_build_log_menu_prices_stripped [EXTRACTED 1.00]
- **Implemented Marketing Site Stack** — readme_nextjs_14_app_router, docs_build_log_tailwind_css, docs_build_log_gsap_scrolltrigger, readme_framer_motion, docs_build_log_typescript_data_modules, docs_build_log_no_backend_architecture [EXTRACTED 1.00]

## Communities (24 total, 10 thin omitted)

### Community 0 - "App Router Pages"
Cohesion: 0.12
Nodes (12): CityPage(), generateMetadata(), isCitySlug(), openingHours24, CityContact(), Footer(), cities, cityList (+4 more)

### Community 1 - "Dependencies & Config"
Cohesion: 0.08
Nodes (25): dependencies, framer-motion, gsap, next, react, react-dom, devDependencies, autoprefixer (+17 more)

### Community 2 - "Indulgence Quest System"
Cohesion: 0.14
Nodes (17): QuestContext, QuestContextValue, Toast, applyAction(), AwardResult, BadgeId, BADGES, EMPTY (+9 more)

### Community 3 - "Menu List UI"
Cohesion: 0.18
Nodes (11): CategoryModal(), stripPrices(), CityMenu, CitySlug, MenuCategory, MenuFlags, MenuItem, chennaiMenu (+3 more)

### Community 4 - "Brand & Product Vision"
Cohesion: 0.13
Nodes (19): Kill No Kalorie Brand, Per-City Visual Identity, KNK Website Project Context, Scroll-Driven India Journey Vision, Three Branch Locations, Kill No Kalorie Build Log, City Pages /thane /gandhidham /chennai, GSAP ScrollTrigger (+11 more)

### Community 5 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "Home Page Sections"
Cohesion: 0.14
Nodes (12): HomeSections(), Season, seasonalItems, signatures, MenuList(), BASE, Manifest, PizzaScroll() (+4 more)

### Community 7 - "Menu Data & Pricing"
Cohesion: 0.31
Nodes (10): Branch-Specific Menu Pricing, Menu Prices Stripped from UI, Structured Menu System, TypeScript Data Modules, Chennai Nungambakkam Main Menu Aug 2025, Chennai Nungambakkam Menu, Gandhidham Branch Menu, Gandhidham Branch Menu (+2 more)

### Community 8 - "Root Layout & SEO"
Cohesion: 0.29
Nodes (5): anton, inter, jetbrains, metadata, ScrollProgress()

### Community 9 - "Scroll Sequence Engine"
Cohesion: 0.33
Nodes (3): Manifest, Props, RenderProps

### Community 11 - "Quest Motion Layer"
Cohesion: 0.50
Nodes (4): Indulgence Quest Gamification, Quest Badge Emojis Replaced, Quest localStorage State, Framer Motion

## Knowledge Gaps
- **73 isolated node(s):** `openingHours24`, `inter`, `anton`, `jetbrains`, `metadata` (+68 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useQuest()` connect `Home Page Sections` to `Indulgence Quest System`, `Menu List UI`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Why does `CitySlug` connect `Menu List UI` to `App Router Pages`, `Home Page Sections`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **What connects `openingHours24`, `inter`, `anton` to the rest of the system?**
  _77 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `App Router Pages` be split into smaller, more focused modules?**
  _Cohesion score 0.11576354679802955 - nodes in this community are weakly interconnected._
- **Should `Dependencies & Config` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Should `Indulgence Quest System` be split into smaller, more focused modules?**
  _Cohesion score 0.1383399209486166 - nodes in this community are weakly interconnected._
- **Should `Brand & Product Vision` be split into smaller, more focused modules?**
  _Cohesion score 0.1286549707602339 - nodes in this community are weakly interconnected._