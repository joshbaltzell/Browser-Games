# EcomSimulator Architecture and Design Review - 2026-05-11

This review looked at the React/Zustand UI, the TypeScript simulation engine, static era data, tests, existing feedback docs, and current verification status. The game already has a strong premise: a 1994 e-commerce startup sim where the player learns business tradeoffs through era-authentic software, emails, browser behavior, competitors, trust, VC pressure, and web weirdness.

## Executive Summary

EcomSimulator is in a better architectural position than most small browser games. The strongest decision is the clean split between `src/engine/`, `src/data/`, `src/store/`, and `src/components/`. The engine is framework-agnostic, content is mostly data-driven, and there is a meaningful automated test suite around engine and interaction behavior.

The biggest opportunity is not a rewrite. The game needs sharper player feedback loops, better separation inside the oversized Zustand store and UI panels, a more explicit simulation event log, and more ways for players to understand "why did that happen?" after each turn. The current systems are interesting, but several are partly hidden behind panels or summary text.

Verification status:

- `npm test` passed: 18 test files, 126 tests.
- `npm run build` passed.
- `npm run lint` failed with 3 errors and 2 warnings. Details are in "Immediate Issues".

## What Is Working Well

### Solid Layering

The repo follows a practical architecture:

- `src/engine/` owns simulation logic.
- `src/data/` owns static content and era data.
- `src/store/gameStore.ts` bridges engine state to React.
- `src/components/` renders the desktop, panels, overlays, and side apps.
- `src/utils/saveLoad.ts` isolates localStorage persistence.

That is exactly the right shape for a static browser game. Keeping `SimulationEngine.ts`, `EventSystem.ts`, `EmailSystem.ts`, `EmailChainSystem.ts`, and `CompetitorSystem.ts` independent of React makes the simulation testable and portable.

### Strong Theme and Product Direction

The game has a distinctive identity. The Windows 3.1/95 desktop framing, Netscape/IE browser preview, Eudora email, Usenet reader, Minesweeper, fake website bugs, and year-end flashbacks all reinforce the same fantasy: running an online store from inside a period computer.

The best design idea is the "computer as game board" model. The player is not just clicking abstract panels; they are operating a business through the tools of the era. That can become the game's defining advantage.

### The Simulation Has Good Raw Ingredients

Important systems already exist:

- Traffic, conversion, trust, satisfaction, fulfillment capacity, inventory, COGS, shipping, salary, storage, and marketing spend in `src/engine/SimulationEngine.ts`.
- Competitors with strategy, pricing stance, market share, channel adoption, and tech adoption in `src/engine/CompetitorSystem.ts`.
- Scripted/random events and typed effects in `src/engine/EventSystem.ts`.
- Mentor emails and multi-step email chains in `src/engine/EmailSystem.ts` and `src/engine/EmailChainSystem.ts`.
- VC rounds, equity, growth expectations, quarterly checks, and investor penalties in funding code.

This gives the game real design surface. The next level is mostly about exposing causality and making strategic tradeoffs feel legible.

### Prior Feedback Has Been Acted On

The older feedback file `docs/FEEDBACK-2026-03-29.md` lists issues that are now largely addressed: onboarding, marketing warnings, price realism, demand surges, volume discounts, competitor intel, product sales breakdowns, newsgroup help, Minesweeper, Windows transition, and dev year jump mode. That is a healthy sign: the codebase is evolving in response to playtesting.

## Immediate Issues

### 1. Lint Is Currently Failing

`npm run lint` fails in three places:

- `src/components/HUD/HUD.tsx:163` and `src/components/HUD/HUD.tsx:172`: `react-hooks/set-state-in-effect` flags synchronous state updates inside effects for the saved indicator and mail flash.
- `src/components/HUD/HUD.tsx:167`: missing dependency warning around `state`.
- `src/components/MainMenu/MainMenu.tsx:78`: missing dependencies for `companyName` and `newGame`.
- `tests/engine/CompetitorSystem.test.ts:3`: unused `processCompetitorTick` import.

Recommendation: fix these before adding more UI behavior. The HUD is central and already fairly large, so hook warnings there will become harder to reason about later.

### 2. `gameStore.ts` Is Carrying Too Much Responsibility

`src/store/gameStore.ts` is about 700 lines and currently owns:

- app/window state
- panel routing
- event queueing
- turn finalization
- email notification state
- save/load orchestration
- inventory actions
- staff actions
- campaign actions
- tech queue actions
- funding actions
- bug-report state
- year-end overlay state
- transition state

This works for now, but it is becoming the main architectural risk. The most complex flow is `finalizeTurn()` at `src/store/gameStore.ts:171`, which runs the engine tick, competitors, bankruptcy, goal checks, email systems, chain systems, era transitions, year-end payload, save, and UI overlay state in one function.

Suggested direction:

- Extract a pure-ish `advanceTurnOrchestrator` module outside Zustand that returns a structured result: `nextState`, `report`, `emails`, `overlays`, `sideEffects`.
- Split store actions by domain: inventory, staff, marketing, tech, funding, windows/overlays.
- Keep Zustand as the UI state holder, not the place where all business processes accumulate.

### 3. Engine Mutates State Directly, Which Is Fine, But Needs Guardrails

The current pattern is direct mutation followed by shallow spread into Zustand. Example: `processTick(state)` mutates `GameState`, then the store does `set({ gameState: { ...gameState } })`.

This is pragmatic and fast, but it creates two long-term risks:

- Nested references are still shared, so accidental UI mutation of nested arrays/objects can bypass intended flows.
- It is harder to produce turn diffs, undo, replay, and deterministic tests later.

Do not rewrite this immediately. Instead, add guardrails:

- Introduce explicit engine command functions for all domain mutations.
- Add invariant tests around cash, stock, revenue history, expenses, turn/year rollover, and product totals.
- Consider a debug-only `deepFreeze` of state before UI render in tests to catch accidental component mutation.

### 4. Randomness Is Not Injectable

Randomness appears in order picking, random events, competitor actions, employee names, funding facts, website bugs, and Minesweeper. Examples include `Math.random()` in `SimulationEngine.ts`, `EventSystem.ts`, `CompetitorSystem.ts`, `gameStore.ts`, and UI components.

This hurts replayability, debugging, and balancing. A player can have a strange week and there is no seed to reproduce it.

Recommendation:

- Add an `Rng` interface: `{ next(): number }`.
- Store a seed in `GameState`.
- Route engine randomness through the seedable RNG.
- Keep purely decorative randomness in UI if it has no mechanical effect.

This unlocks replay logs, "share your disaster week" links, deterministic balancing runs, and better tests.

### 5. Campaign Metrics Are Updated During Traffic Calculation

`calculateTraffic()` mutates campaign clicks at `src/engine/SimulationEngine.ts:268-276`. That makes a calculation function have side effects, and it means simply calculating traffic changes game state.

Recommendation: split the concept into two steps:

- `estimateTraffic(state)` returns traffic without mutation.
- `processCampaignReach(state, report)` mutates campaign metrics and records impressions/clicks/conversions.

This will make customer funnel displays, forecasts, and tests less surprising.

### 6. Some UI Code Is Too Inline-Style Heavy

Several major components rely heavily on inline style objects, especially `OperationsPanel.tsx`, `CustomersPanel.tsx`, `TurnSummary.tsx`, `CompetitorPanel.tsx`, and parts of `HUD.tsx`. `OperationsPanel.tsx` also contains chart components, pricing controls, discount logic, and panel layout in one file.

This is not urgent, but it will slow down UI iteration. Era-authentic UI needs consistency, and inline styling makes it harder to enforce spacing, colors, responsive behavior, hover states, and accessibility.

Recommendation:

- Move repeated chart and row styles to CSS modules.
- Extract reusable primitives: `WinDialog`, `SunkenPanel`, `MetricRow`, `ProgressBar`, `ToolbarButton`, `MiniBarChart`.
- Keep one-off historically accurate oddities inline only when they are genuinely isolated.

### 7. Company Slug Should Be Sanitized More Defensively

`WebsitePreview.tsx:29` builds a fake domain by lowercasing the company name and removing spaces. React escapes text content, so this is not an XSS issue, but the generated fake URL can contain punctuation or non-domain characters.

Recommendation: normalize to `[a-z0-9-]`, collapse repeats, and fallback to `store`. This improves polish and avoids strange browser-preview text.

### 8. Some Buttons Look Clickable But Are Decorative

The fake browser toolbar, browser menu text, disabled menu items, fake Add to Cart buttons, and some titlebar controls are intentionally decorative. That is period-authentic, but players may waste clicks unless the game gives a consistent rule.

Recommendation:

- Decorative browser controls should either have no hover affordance or show period-authentic status-bar text like "Not implemented in this shareware version."
- Mechanically meaningful buttons should have stronger visual response and sound/feedback.
- Consider using the bottom status bar to explain hover targets instead of modern tooltips.

## Software Architecture Recommendations

### Create a Turn Result Event Log

Right now the weekly report is useful but narrow. A richer event log would make the sim more understandable and funny.

Proposed shape:

```ts
interface TurnEvent {
  id: string
  type: 'sale' | 'expense' | 'stockout' | 'campaign' | 'trust' | 'competitor' | 'email' | 'event' | 'funding'
  severity: 'info' | 'good' | 'warning' | 'bad'
  title: string
  body: string
  metrics?: Record<string, number | string>
}
```

The Turn Summary could then show:

- "Banner Ads sent 50 visitors; 2 bought; CPC $1.50."
- "Lost 8 buyers because stock ran out."
- "Secure Checkout raised trust, improving conversion from 1.2% to 1.5%."
- "BooksOnline cut prices again. Your books are now 18% above market."

This directly answers the player's core question: "Why did my business do that?"

### Add Forecast APIs to the Engine

Panels currently display current state and past results. Add pure forecast functions:

- `forecastCampaignImpact(state, channel, budget, duration)`
- `forecastRestockRunway(state, productId, quantity)`
- `forecastHiringImpact(state, roleId)`
- `forecastUpgradeImpact(state, upgradeId)`
- `forecastPriceChange(state, productId, newPrice)`

These should not be exact. They should be era-appropriate estimates with uncertainty: "Expected 20-35 clicks/week." This makes the game more strategic without revealing all formulas.

### Separate Mechanical Effects From Presentation Effects

`EventChoice.effects` is currently `Record<string, unknown>`, interpreted by `applyEffects()`. That is flexible but loose. As more eras are added, this will become fragile.

Recommendation:

```ts
type GameEffect =
  | { type: 'cash'; amount: number }
  | { type: 'brandAwareness'; delta: number }
  | { type: 'customerSatisfaction'; delta: number }
  | { type: 'websiteOutage'; cause: string }
  | { type: 'demandSurge'; category: string; multiplier: number; weeks: number }
```

Typed effects make data files safer and enable better UI previews: each event choice can show expected consequences in a consistent way.

### Introduce Save Versioning Before Era 2

`migrateV1()` is already a good start. Before adding 2000-2010 systems, create explicit save versions:

- `SaveV1`: current Era 1 shape.
- `SaveV2`: includes seed, event log, eras, unlocked desktop apps, browser preference, etc.

Also persist UI-relevant discoveries such as found bugs if they are intended to survive reloads. Currently `foundBugIds` lives in store state but is not saved through `saveGame()`.

### Keep Era Data Modular

Era 1 data is already suffixed. Continue that pattern:

- `productsEra2.ts`, `channelsEra2.ts`, `eventsEra2.ts`, `techUpgradesEra2.ts`
- `eraDefinitions.ts` describing year range, OS shell, browser default, content packs, and goals.

Avoid hardcoding "Era 1" checks in UI as the game expands. Many current labels and constants are Era 1 specific, which is fine now but should be wrapped by an era definition before Era 2 lands.

## Game Design Recommendations

### Make the Core Loop More Explicit

The player loop should be visible at all times:

1. Pick products.
2. Set prices.
3. Bring traffic.
4. Build trust.
5. Fulfill orders.
6. Read the week's consequences.
7. React to threats and opportunities.

The game already implements most of this. The UI should make the loop feel intentional, especially for new players.

Ideas:

- Add a compact "This week I need to..." strip with 1-3 contextual recommendations.
- Use Clippy-style contextual help only when an anti-pattern is detected.
- Make the End Week summary rank the top bottleneck: traffic, trust, stock, price, fulfillment, cash, or competition.

### Improve the "Why No Sales?" Experience

This will be the most common player confusion. If weekly sales are low, diagnose it explicitly:

- No products: "Your store has nothing to sell."
- No traffic: "Nobody found your site. Start a campaign or directory listing."
- Low trust: "Visitors arrived but did not buy. Product pages/SSL/customer service would help."
- Too expensive: "Your price is above the market."
- Out of stock: "Buyers wanted it, but inventory ran out."
- Fulfillment cap: "Orders arrived, but you could not ship them."

Put this in `TurnSummary` and maybe a small "Business Advisor" section in the HUD.

### Make Competitors Feel Like Characters

Competitors are present mechanically, but they can become much more memorable:

- Give each rival a face, quote, and predictable vice.
- BooksOnline: price-cut addict.
- NetShop: marketing spender who overpays for every channel.
- WebMart: over-engineers tech before the market is ready.
- Add "rival memos" in the newsreader or email client.
- Let competitors occasionally make mistakes the player can exploit.

The competitor panel already has enough state to support this.

### Add More Meaningful Tradeoffs Around Website Quality

Right now tech upgrades improve quality/trust/conversion, which is good. To make decisions more interesting:

- Some upgrades should increase complexity/support cost.
- Search improves discovery but can reveal empty inventory.
- Shopping cart improves conversion but makes bugs more damaging.
- SSL improves trust but has recurring certificate or setup costs.
- Fancy design improves conversion but hurts load time for dial-up users.

This gives tech a downside and makes era authenticity mechanical, not just visual.

### Make Funding More Tempting and Dangerous

The funding panel is already one of the more interesting systems. To deepen it:

- Add investor personalities with different expectations.
- Add board emails after funding: "Why are we not in pet supplies yet?"
- Let VC money unlock risky blitz strategies, not just cash buffer.
- Add term-sheet clauses as flavorful modifiers: liquidation preference, board seat, "strategic introductions."
- Add a founder-control meter separate from equity.

The player should feel the dotcom trap: funding solves cash but creates pressure to do irrational growth.

### Give the Player a Reason to Care About Brand

Brand awareness currently affects traffic, but it could become more visible:

- Add brand recall in customer quotes.
- Add "direct visitors" that grow with brand.
- Add a PR panel/event type: local newspaper write-up, Yahoo feature, Slashdot mention, bad Usenet flamewar.
- Make brand decay unless maintained.

This makes advertising more than raw clicks.

## Web Design and UX Recommendations

### Preserve the Retro Aesthetic, But Improve Information Hierarchy

The retro UI works, but dense panels can become flat. Use era-authentic hierarchy:

- Group boxes with real labels.
- Sunken tables for ledgers.
- Status-bar explanations on hover.
- Modal dialogs for important interruptions.
- Tiny chart widgets for trends.

Avoid modern card-heavy SaaS patterns. The game should feel like business software from the 90s, but the player's eye still needs a clear path.

### Desktop Apps Should Become Distinct Work Modes

The most compelling UI pieces are the apps: Eudora, Netscape/IE, Usenet, Minesweeper, Windows transition, Bob/Rover. Lean into that:

- Email = decisions, warnings, social flavor.
- Browser = your public storefront, bugs, competitor browsing, search engine quirks.
- Usenet = strategy hints, rumors, cultural context.
- Finance app = ledger, runway, funding.
- Operations app = inventory and fulfillment.

Long-term, consider moving some panels out of the central "Business Manager" window and into desktop apps. That would make the desktop metaphor more than decoration.

### Use the Fake Browser as a Feedback Surface

`WebsitePreview.tsx` is a great feature. Make it matter more:

- Show the player's actual store improving visually with each upgrade.
- Add "view as customer" reactions: a visitor quote bubble appears over weak areas.
- Make bugs more varied: broken image, mispriced item, bad table layout, SSL warning, form submit error.
- Add View Source as a delightful education feature.
- Let players type competitor domains and see simple rival pages.

### Reduce Duplicate or Ambiguous Launch Points

HUD quick launch has both "Web" and "My Site" pointing to `toggleWebsitePreview()`. That may be intentional, but it reads as two different actions. Consider:

- "Browser" opens a start page/search/directory.
- "My Site" opens the player's storefront.

That sets up future competitor browsing and search/directory mechanics.

### Give Disabled Menu Items Better Payoff

Disabled menu items are funny and authentic, but they can also be a missed opportunity. A click or hover could show a deadpan status-bar message:

- "Undo Last Business Decision: Not available in capitalism."
- "Copy Competitor's Strategy: Legal department says no."
- "Print on Dot Matrix: Printer not responding."

That keeps the joke and teaches players what is real.

### Accessibility Notes

The retro design uses small text and icon-heavy buttons. This is authentic, but keep usability in mind:

- Ensure key actions have text labels, not only icons.
- Add keyboard support for toast/action areas that currently use `role="button"`.
- Avoid very low contrast disabled text if it carries meaningful information.
- Respect reduced motion for dial-up animation, transitions, blinking badges, and marquee effects.

## Code Quality Recommendations

### Extract UI Components From Large Panels

Good extraction candidates:

- `ProductChart`
- `SalesSparkline`
- `ProductPricingRow`
- `TrustBreakdown`
- `SatisfactionMeter`
- `ConversionFunnel`
- `FundingRoundCard`
- `CompetitorCard`
- `WinDialog`
- `BrowserChrome`

This would reduce file size and make each component easier to test and polish.

### Move Derived UI Calculations Into Selectors

Several components compute derived values directly from game state. That is okay, but repeated calculations will grow. Create selector/helper modules:

- `selectFinancialSummary(state)`
- `selectCustomerSummary(state, lastReport)`
- `selectOperationsSummary(state, lastReport)`
- `selectAvailableTech(state)`
- `selectEraUi(state)`

This keeps components primarily presentational and makes calculations testable.

### Avoid Hidden Store Access From Components

`GameScreen.tsx` uses `useGameStore.getState()` directly for desktop icon clicks. `HUD.tsx` uses `useGameStore.setState()` directly for exit. These are small, but the pattern bypasses typed actions and makes later refactors harder.

Recommendation: expose explicit store actions such as `exitToMenu({ save: boolean })`, `openWebsitePreview()`, and `showRover()`.

### Add Engine Invariant Tests

Useful invariants:

- Cash changes equal recorded revenue minus recorded expenses plus funding/effects.
- Product stock never goes negative.
- Product `totalSold` equals sum of product sales history plus older sales, if history is windowed.
- Every expense source is from an allowed set.
- Turn number and year/week never drift.
- Campaign `weeksRemaining` never becomes meaningfully negative.
- Bankruptcy condition matches UI warning copy.

### Add Component Tests Around Critical Player Confusion

Test the UI messages for:

- no product/no marketing/no traffic
- low trust
- stockout
- fulfillment capacity exceeded
- campaign cap reached
- funding requirements not met
- price below cost
- website outage

These are cheap tests and protect the player-learning layer.

## Balance and Simulation Notes

### Traffic, Conversion, and Trust Need More Visibility

`processTick()` calculates traffic, conversion, and trust at the start of the tick. Those values are returned in `TickReport`, but most player-facing panels still focus on revenue/orders/cash.

Recommendation: make these first-class in the weekly summary:

- Visitors
- Effective conversion rate
- Trust score
- Buyers lost to trust
- Buyers lost to stock
- Buyers lost to fulfillment

This turns formulas into understandable gameplay.

### Marketing Spend Should Show Marginal ROI

Active campaigns show CPC, but players need to know whether they made money.

Add:

- attributed orders
- attributed revenue
- attributed gross margin
- cost per order
- "keep/stop" recommendation after each campaign ends

Even if attribution is approximate, it will teach the player how to think.

### Staff Should Have Clear Break-Even Hints

The staff guidance is helpful. Go further:

- Warehouse worker: "Break-even if you are losing about X profitable orders/week."
- Marketer: "Worth it if active ad spend is at least Y/week."
- Developer: "This upgrade completes Z weeks faster."
- Customer service: "Raises trust by N, estimated +M orders/week."

This makes hiring a strategic choice instead of a guess.

### Competitor Market Share Should Be Smoothed

Market share is recalculated from the player's current weekly revenue plus competitor weekly revenue. A single weird player week can swing visible share sharply.

Consider using rolling 4-week revenue for player and competitors. That better matches business intuition and reduces noise.

## Fun, Funny, Realistic, or Interesting Ideas

### High-Value Small Ideas

1. "Why no sales?" diagnostic in Turn Summary.
2. Browser status-bar hover jokes for disabled/decorative controls.
3. View Source in Website Preview with awful era-authentic HTML.
4. Competitor domains in the fake browser address bar.
5. "Ask Dave" button that opens a mentor email tailored to the current bottleneck.
6. Founder stress meter that rises with cash pressure, VC pressure, and outages.
7. Dot-matrix print preview for weekly reports.
8. "Best viewed in Netscape/IE" badge toggle with small audience tradeoff.
9. A fake shareware nag screen after too many weeks: "Register dotcom Tycoon Pro."
10. Period-authentic error sounds for major warnings.

### Medium Ideas

1. Seeded replay system with a "business postmortem" export.
2. Competitor browsing and market research as an unlockable mechanic.
3. PR/news system where press coverage boosts brand but can backfire.
4. Staff personalities with occasional emails, raises, mistakes, and quirks.
5. Supplier reliability: cheap suppliers have lower cost but more stockout/delay risk.
6. Shipping carriers with tradeoffs: USPS, UPS, FedEx, local courier.
7. Customer segments: hobbyists, office buyers, parents, students, collectors.
8. Era-specific regulatory/trust issues: sales tax, privacy policies, COPPA, spam laws.
9. Post-2000 downturn mode: funding dries up, ad prices fall, customers become more practical.
10. "Server room" tech layer: hosting plan, bandwidth, outages, logs, CGI scripts.

### Big Ideas

1. Full 1994-2010 era progression with OS/browser transformations and different business goals per era.
2. A scenario system: bookseller, electronics shop, collectibles, pet supplies, software downloads.
3. Campaign creative builder: write banner/email copy and get performance modifiers.
4. Acquisition/IPO/endgame paths: profitable lifestyle business, VC rocket, acquisition, crash survivor.
5. Deterministic sim telemetry dashboard for balancing thousands of automated games.

### Specific Era Flavor Ideas

1. Yahoo directory submission chain can become a real listing boost if handled patiently.
2. 1996 Java applet loading delay in website preview.
3. 1997 Clippy advisor for anti-patterns.
4. 1998 Hotmail footer viral-marketing lesson.
5. 1999 Y2K consultant pressure, already started, can escalate visually on desktop.
6. 2000 NASDAQ ticker turns red after the crash.
7. 2001 broken banner-ad market and cheap inventory.
8. 2003 Friendster testimonial spam in email.
9. 2004 Gmail invite scarcity gag.
10. 2005 "Web 2.0 compliance" visual inspector.

## Suggested Priority Roadmap

### Priority 0: Hygiene

- Fix current lint failures.
- Remove unused imports and hook dependency warnings.
- Add a short real README that explains the game, not the Vite template.

### Priority 1: Player Understanding

- Add Turn Summary bottleneck diagnostics.
- Expose visitors, trust, conversion, stockout, and fulfillment losses.
- Add forecast helpers for campaign, price, restock, hire, and tech decisions.

### Priority 2: Architecture Stabilization

- Extract turn orchestration out of `gameStore.ts`.
- Introduce typed game effects.
- Introduce seedable RNG for mechanical randomness.
- Add save versioning before adding Era 2.

### Priority 3: UI Polish

- Extract reusable Windows UI primitives.
- Reduce inline styles in major panels.
- Make decorative controls clearly decorative or funny.
- Improve desktop app roles and reduce duplicate quick-launch behavior.

### Priority 4: More Game

- Deepen competitors as characters.
- Add richer website-preview mechanics.
- Add staff/supplier/customer personalities.
- Expand from Era 1 into crash/recovery eras only after the Era 1 loop is highly legible.

## Final Take

The game should not become a generic management dashboard. Its best version is a business sim trapped inside a 90s computer, where every useful mechanic arrives as an email, browser quirk, desktop app, Usenet rumor, or ugly little dialog box.

Architecturally, the foundation is sound. The next engineering work should focus on extracting orchestration and making randomness/effects more explicit. Design-wise, the next product work should focus on causality: after every week, the player should know what happened, why it happened, and which lever is most likely to help next.
