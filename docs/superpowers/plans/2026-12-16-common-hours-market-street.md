# Market Street Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make one family's work, a neighbor's care, local shopping, owner hiring and property cash legible in a playable four-week experiment.

**Architecture:** A separate entry point in the existing game folder shares the original hotel rules, portrait tiles and no mutable state. A pure month runner returns snapshots with cash transfers and obligations. The viewer reveals only settled weeks.

**Tech Stack:** Local HTML, CSS, JavaScript, Node tests and optional Playwright.

**Spec:** [From one family to two cities](../specs/2026-12-16-common-hours-two-zooms.md), section 1 only.

## Global Constraints

Keep Four Saturdays independently playable with its original answers. $960 total, two two-week votes and a maximum of $240 each Saturday. Eight households and seven leases. No runtime dependencies or durable saves.

## Review Focus

- Changing services at midpoint cannot reset Len's last Saturday.
- Rent relief must reduce old residential debt without creating a second receipt.
- Limited grocery stock, staffing and repairs must affect actual purchases.
- Viewing an old week must reveal neither future cash nor another charge.
- At a narrow phone width all three places, both ballots and the month comparison must work.

---

### Task 1: Settlement and decisions

**Files:** Create `games/common-hours/market-model.js` and `games/common-hours/dev/market-model.test.js`. Extract a single-Saturday resolver in `sim.js` while retaining the original interface and outputs.

**Interfaces:** `Market.run(first, second, options = {})` returns opening balances, weeks and totals. A one-vote call settles just two weeks. Each week exposes cash, debt, people, sales and unique transfers.

- [ ] Test repeated policies against Hours.run, 12 policy paths, rent relief, directed help, scarce cash, delayed repair and identical first halves. Run `node --test games/common-hours/dev/market-model.test.js` and observe the missing model.
- [ ] Implement the four time blocks and settlement rules using the schedule and amounts in the spec. Assert every account's cash and every liability equation after each week.
- [ ] Check `node --test games/common-hours/dev/*model.test.js games/common-hours/dev/sim.test.js`. Require all passing.

### Task 2: Playable street

**Files:** Add `market.html`, `market.css`, `market.js`, `assets/market-street.webp`, `assets/market-people.webp` and `dev/market-play.test.js` to the game.

**Interfaces:** Show one revealed snapshot at a time from Market.run. Recompute from the opening snapshot on the second vote. Compare against reserve or the last completed run.

- [ ] Walk a missing market page with Playwright. Check map, residents, first vote, a prior week, second vote, a transaction, replay deltas and narrow-screen navigation.
- [ ] Build the street, household and owner books, meeting and comparison. Keep the second decision behind week two. Verify keyboard escape and focus.
- [ ] Run the browser test against both Chromium and WebKit. Check reduced motion, touch and desktop.

### Task 3: Delivery

**Files:** Add a secondary README link, `dev/market-art.md` and a standalone packaging script `dev/pack-market.js` in the game.

**Interfaces:** The original game remains the default entry. Package only the new entry as index.html and its runtime assets in `dist/common-hours-market.zip`.

- [ ] Check that the separate package does not yet exist. Document the new entry and generated art. Build the package with `node games/common-hours/dev/pack-market.js`.
- [ ] Unzip and repeat the walkthrough with `MARKET_PAGE` set to the extracted entry. Recheck the original browser suite. Check staged changes for scope.
