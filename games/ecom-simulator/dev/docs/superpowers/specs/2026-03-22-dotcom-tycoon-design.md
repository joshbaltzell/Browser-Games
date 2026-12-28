# dotcom — Ecommerce Tycoon Simulator

## Overview

A tycoon/simulation game where you build an ecommerce empire from a garage startup to a billion-dollar company, progressing through real historical eras of the internet (1994–2024+). The game's UI literally evolves alongside the internet — starting with a Netscape Navigator aesthetic and ending with modern dark-mode glassmorphism dashboards.

Built in Godot 4.x. Exports to web, desktop, and mobile.

## Core Concept

The player starts in 1994 with a tiny budget, a handful of products, and a basic website. They make decisions about what to sell, how to market, who to hire, and where to invest. Over time, the business grows from packing boxes in a garage to managing thousands of warehouse workers, multi-million-dollar ad budgets, and AI-powered logistics.

The game teaches real ecommerce concepts and internet history organically through gameplay — no tutorials or encyclopedias, just contextual flavor text and mechanics that mirror real-world strategy.

## Architecture: Unified Simulation with Era Overlays

One continuous simulation engine runs the entire game. Eras are configuration layers that unlock or modify available options, apply UI themes, and trigger historical events. Core systems (economy, warehouse, marketing, hiring) run constantly — eras change what's available within them.

### Game State

A single persistent state object tracks:

- **Finances** — cash, revenue, expenses, debt, valuation
- **Inventory** — products owned, storage capacity, fulfillment pipeline
- **Staff** — employees by role (warehouse, marketing, dev, copywriter, CS), each with cost and effectiveness
- **Infrastructure** — warehouses (count, location, capacity), website (quality, uptime, features)
- **Marketing** — active campaigns by channel, budget allocation, ROI tracking
- **Reputation** — customer satisfaction, brand awareness, market share
- **Era state** — current year, active era, unlocked channels/tech/events

### Simulation Tick

The engine advances in discrete ticks. Each tick processes: orders generated → fulfillment attempted → marketing effects applied → expenses deducted → revenue added → competitor AI updated → event checks.

### Time & Automation

Time starts turn-based and becomes real-time through player-earned automation:

- **Early game:** Player manually decides everything each turn (1 turn = 1 week). Hands-on: picking products, setting prices, choosing ads.
- **Mid game:** Hiring managers automates specific decision areas. A warehouse manager handles fulfillment. A marketing lead auto-optimizes campaigns. Each manager hired means fewer manual decisions per turn.
- **Late game:** Most operations are automated. Speed controls unlock (1x, 2x, 4x) because the player is observing dashboards and intervening on strategy, not micromanaging.

The player never loses the ability to override any automated decision. The game rewards building good systems by freeing the player to think at a higher level.

## Eras

Five historical eras, each with its own UI theme, marketing channels, tech unlocks, events, and challenges.

### Era 1: The Garage (1994–1999)

- **UI:** Netscape Navigator chrome, Times New Roman, tiled backgrounds, "Under Construction" banners, hit counters, blinking text
- **Marketing channels:** Newspaper classifieds, local radio, word of mouth, early banner ads, Yellow Pages
- **Tech:** Basic HTML site, dial-up customers, manual inventory tracking
- **Staff:** Just the player + a few hires. Player is packing boxes.
- **Key events:** Yahoo launches, eBay appears as competitor, AOL keywords
- **Campaign goal:** Reach $10K/month revenue
- **Optional objectives:** Ship 1,000th order, hire first employee, survive with no debt

### Era 2: The Boom & Bust (2000–2005)

- **UI:** Internet Explorer 6, early admin panels, Web 2.0 gradients, beige/blue color schemes
- **Marketing channels:** Google AdWords (PPC), email newsletters, SEO basics, affiliate programs
- **Tech:** Shopping cart software, credit card processing, basic analytics
- **Staff:** First managers, small warehouse team
- **Key events:** Dotcom crash (2000), Google rises, PayPal emerges
- **Campaign goal:** Survive the dotcom crash with positive cash flow
- **Optional objectives:** Reach $100K/month, acquire a failing competitor, launch email marketing with 10K subscribers

### Era 3: Social & Scale (2006–2012)

- **UI:** Web 2.0 glossy gradients, rounded corners, blue headers, social media badges
- **Marketing channels:** Facebook Ads, Twitter, YouTube, blog content marketing, early influencers
- **Tech:** Multiple warehouses, fulfillment optimization, A/B testing, mobile site
- **Staff:** Department heads, analytics team, content creators
- **Key events:** iPhone launch, Facebook opens to public, Great Recession (2008)
- **Campaign goal:** Open 3+ warehouses, reach $1M/month
- **Optional objectives:** 100K monthly visitors, launch mobile site before competitors, achieve 4x ROAS on social ads

### Era 4: Mobile & Marketplace (2013–2019)

- **UI:** Material Design flat, metric cards, dark nav bars, mobile-first layouts
- **Marketing channels:** Instagram, influencer marketing, programmatic ads, Amazon marketplace
- **Tech:** Mobile app, AI recommendations, same-day shipping, warehouse automation
- **Staff:** Large org, C-suite, automation replacing some roles
- **Key events:** Amazon as competitor/platform, soaring ad costs, GDPR
- **Campaign goal:** Reach $10M/month, automate 3+ departments
- **Optional objectives:** Launch mobile app, achieve <2 day avg shipping, navigate GDPR compliance

### Era 5: AI & Beyond (2020+)

- **UI:** Dark mode, glassmorphism, gradient accents, AI chat interfaces
- **Marketing channels:** TikTok, AI-generated content, micro-targeting, podcast ads, creator economy
- **Tech:** AI-powered pricing, inventory prediction, customer service bots
- **Staff:** Lean but highly skilled, heavy automation
- **Key events:** COVID ecommerce boom, supply chain crisis, AI disruption, cookie deprecation
- **Campaign goal:** IPO or acquisition at $500M+ valuation
- **Optional objectives:** Survive COVID with positive growth, deploy AI in 3+ areas, reach #1 market share

## Five Core Player Systems

### 1. Operations

- **Products** — Choose what to sell. Each product has margin, demand curve, storage cost. Cheap bulk items (books, CDs) early, expanding over time.
- **Warehouses** — Buy/lease locations. More warehouses = faster regional shipping. Limited premium spots (competed for by AI rivals).
- **Shipping** — Early: manual post office trips. Later: carrier contracts, free shipping (costs margin, boosts conversion).
- **Inventory** — Stock management. Overstock = storage costs. Understock = lost sales. Seasonal demand spikes.

### 2. Marketing

- **Channel selection** — Each era unlocks new channels. Old ones decline but persist. Budget allocated per channel.
- **Campaign creation** — Set budget, duration, target audience. Results depend on channel effectiveness, brand strength, and creative quality.
- **Real metrics** — CPC, conversion rate, ROAS, CAC, LTV. Displayed in era-appropriate formats (newspaper clippings → analytics dashboards).
- **Copywriters & Creatives** — Hire to improve ad quality. Better copy = better conversion. Bad copy = wasted spend.

### 3. Technology

- **Website quality** — Hire devs to improve. Affects conversion rate, load time, mobile friendliness. Visual upgrade mirrors era UI theme.
- **Features** — Unlock search, reviews, recommendations, wish lists, one-click checkout. Each costs dev time, boosts metrics.
- **Analytics** — Start with simple sales counter. Unlock traffic analytics, funnel tracking, A/B testing. More data = better decisions.
- **Uptime** — Invest in servers or suffer outages during traffic spikes (Black Friday).

### 4. People

- **Roles** — Warehouse workers, developers, marketers, copywriters, customer service, managers, analysts.
- **Managers** — The automation unlock. Each manager automates a decision area. Quality varies — cheap managers make bad decisions.
- **Scaling pain** — More staff = more overhead (HR, office space, culture). Hire too fast and quality drops.
- **Specialists** — Unlock in later eras: data scientists, UX designers, supply chain experts. Expensive but powerful.

### 5. Finance

- **Pricing** — Set margins per product. Undercut for volume or go premium.
- **Funding** — Bootstrap (slow, safe) or take VC (fast, lose equity/control). VC comes with growth expectations — miss them and the board forces cost-cutting decisions or replaces you (game over if valuation drops too far below investment).
- **Reinvestment** — Core tension: marketing for growth vs infrastructure for stability.
- **Debt & cash flow** — Go negative and you're on a timer. Crashes punish the over-leveraged.

## Competitor AI

3-5 AI competitors per game, randomly selected as a subset of the archetypes below (no duplicates). They actively compete for finite resources.

### Competitor Archetypes

- **The VC Darling** — Burns cash for growth. Undercuts prices, buys premium ad space. Dangerous early, fragile in crashes.
- **The Niche Player** — Dominates one category. Tough to beat in their lane, doesn't compete everywhere.
- **The Copycat** — Watches what works and imitates. Follows trends and follows the player if they're winning.
- **The Operator** — Focuses on logistics/efficiency. Low prices through better margins. Slow but relentless.
- **The Innovator** — First to adopt new tech/channels. Often ahead of the curve, sometimes bets wrong.

### Competitive Dimensions

- **Warehouse locations** — Limited premium spots per region. Competitors can take them.
- **Products & suppliers** — Exclusive deals exist. Competitors can lock up best suppliers.
- **Ad space & channels** — More competitors bidding drives costs up for everyone.
- **Customers & market share** — Finite customer pool. Competitor pricing/shipping/brand affects your conversion.
- **Talent** — Competing for the same hire pool. In-demand roles cost more when competitors are hiring aggressively.

### Visibility

- Player sees competitor effects (rising costs, disappearing warehouse spots, market share reports), not internal numbers.
- Competitive intelligence upgrades (hire analyst, buy market research) reveal more: revenue estimates, top channels, growth rate.
- Presented in era-appropriate formats: newspaper clippings (Era 1) → industry blog posts (Era 4).
- Competitors are affected by the same events as the player — the dotcom crash can bankrupt the VC Darling.

## Event System

### Scripted Historical Events

Occur every game at approximately the correct year (timing varies slightly):

- **1995** — Amazon launches (major new competitor enters)
- **1998** — Google founded (SEO becomes relevant)
- **2000** — Dotcom crash (funding dries up, VC-backed companies may fold, valuations tank)
- **2001** — 9/11 aftermath (consumer spending dip, shipping disruptions)
- **2005** — YouTube launches (video marketing preview)
- **2007** — iPhone launches (mobile traffic begins)
- **2008** — Great Recession (spending drops, bargain-hunting increases)
- **2010** — Instagram launches (visual commerce begins)
- **2012** — Facebook IPO (Facebook Ads mature, costs rise)
- **2014** — Amazon Prime critical mass (free 2-day shipping becomes expectation)
- **2018** — GDPR (data privacy regulation, retargeting harder, compliance costs)
- **2020** — COVID (ecommerce explodes, supply chains break, warehouse workers scarce)
- **2023** — AI wave (AI tools unlock: automated copy, chatbots, predictive analytics)

### Random Events

Drawn from a per-era pool, different each game:

- Viral product moment (demand spike — can you fulfill it?)
- Supplier goes bankrupt (scramble for alternatives)
- Server outage during peak traffic
- Negative press / PR crisis
- Surprise competitor acquisition (two rivals merge)
- New regulation (sales tax, shipping restrictions)
- Celebrity endorsement opportunity (expensive but high visibility)
- Warehouse fire / natural disaster
- Employee poaching (competitor targets your best people)

Each event presents a meaningful choice with trade-offs, not just a passive notification.

## Campaign Mode

### Structure

Five eras, each with a primary goal (required) and optional objectives (bonus). Era grades (A-F) based on performance. Final score combines all era grades.

### Sandbox Unlock

Completing the campaign (any grade) unlocks sandbox mode:

- Start in any era
- Adjust difficulty
- No required goals
- "What if" scenarios (e.g., "What if the dotcom crash never happened?")

### Difficulty Settings

- **Bootstrapper (Easy)** — Forgiving margins, slower competitors, gentler crashes
- **Entrepreneur (Normal)** — Balanced as designed
- **Disruptor (Hard)** — Razor-thin margins, aggressive competitors, harsher events

## UI & Theming System

The game's signature feature: the UI evolves with the internet.

- Each era has a CSS theme (class on the root element) defining fonts, colors, panel styles, button styles
- Era transitions use CSS transitions/animations to blend between themes
- Game UI is real HTML/CSS — the evolving browser-chrome aesthetic uses actual web technology
- Era-specific decorations (Netscape chrome, browser bars, hit counters) are React components swapped at era transitions

## Technical Architecture (React + TypeScript + Vite)

### Application Structure

- **Simulation Engine** (pure TypeScript, no React dependency) — game state, tick loop, all game logic
  - `GameState` — central state object
  - `SimulationEngine` — tick processing: orders, fulfillment, marketing, finance
  - `CompetitorSystem` — per-competitor decision-making each tick
  - `EventSystem` — scripted + random event scheduling
- **React UI Layer** — components for each panel, themed per era
  - State managed via React Context or Zustand
  - Components subscribe to game state changes
- **Era Theme System** — CSS custom properties + class switching on root element

### Data-Driven Content

Products, marketing channels, events, competitors, and era configs stored in JSON/TypeScript data files. Campaign goals defined in data. Balance tweaks without changing logic.

### Save System

- Full state serialized to JSON via localStorage
- Multiple save slots
- Autosave per turn (turn-based) or per in-game month (real-time)

### Deployment

1. Web (primary) — deploy to Vercel/Netlify, share a URL, anyone can play
2. PWA — installable on mobile home screens
3. Desktop — wrap with Electron/Tauri if needed for Steam

## Build Phases

1. **Phase 1: Core loop + Era 1** — Garage-to-small-business sim. Turn-based, one era, 1-2 simplified competitors (no archetype differentiation yet — just basic AI that competes for resources). Playable vertical slice.
2. **Phase 2: Era 2 + events + dotcom crash** — Era transition system, event system, first major narrative moment.
3. **Phase 3: Eras 3–5** — Remaining eras, expanding channels, automation system, UI themes.
4. **Phase 4: Campaign mode + sandbox** — Goals, scoring, sandbox unlock, difficulty settings.
5. **Phase 5: Polish + export** — Balance, juice, sound, multi-platform builds.

## Educational Approach

The game teaches through mechanics, not lectures:

- Unlocking Google AdWords teaches PPC naturally — the player sets bids, sees CPC, measures ROAS
- The dotcom crash teaches burn rate and sustainable growth through consequences
- Evolving marketing channels teach media landscape history by living through it
- Contextual flavor text (e.g., "New channel unlocked: Pay-per-click advertising — pioneered by Overture in 1998") adds historical context without breaking flow

No encyclopedias, no tutorial pop-ups. The game is the teacher.
