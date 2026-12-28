---
title: Netscape → Peachtree Chrome Conversion
date: 2026-04-19
status: Approved
phase: 07-ui-chrome-redesign
requirements: [UI-01, UI-02, UI-03, UI-04, UI-05, UI-06, UI-07]
supersedes_partial: docs/superpowers/specs/2026-04-05-era-authentic-browser-os-overhaul-design.md
---

# Netscape → Peachtree Chrome Conversion

**Authoritative source of truth for Phase 7 plans 07-02, 07-03, 07-04.** Every
label, every menu-item disposition, every action wiring decision, and every
status-bar metric format below is locked. Downstream executors implement against
this spec without re-litigating the choices here. CSS pixel values (exact
padding, exact color hex values beyond the named tokens) emerge during
implementation — this document specifies the **what**, not the exact CSS
numbers.

---

## 1. Overview & Rationale

The EcomSimulator main app window currently presents itself as a Netscape
Navigator browser — complete with `File / Edit / View / Go / Bookmarks /
Options / Directory / Window / Help` menu bar, a `Netsite:` URL input, a
Back/Forward/Reload toolbar, and a `Document: Done.` browser status bar. That
chrome is anachronistic to how a dotcom-era store owner actually ran their
business. In 1994 you did not run your business inside a browser — browsers
barely sold anything yet. You ran it in a **desktop accounting application**
that arrived on floppy disks in a retail box. Peachtree Complete Accounting
3.0 (1994, Win 3.1) is the canonical visual target: chunky beveled titlebar,
7 pull-down menus with era-authentic labels (File, Edit, Maintain, Tasks,
Reports, Window, Help), a two-row toolbar with icon buttons, a sunken status
bar of metric cells along the bottom.

Phase 7 swaps the main window's chrome from Netscape to Peachtree without
touching the underlying game mechanics, panels, or data. The Netscape browser
chrome is **not deleted** — it is **demoted** to an overlay window (the same
overlay pattern already used for Eudora Mail, Usenet Newsgroups, and
Minesweeper). A single desktop icon titled "The Internet" provides the
primary launch surface. Opening Netscape loads the player's store website
(`www.{slug}.com`); typing any other URL routes to a period-authentic 404
error page.

The Phase 6 visual system is **preserved**: the Win 95 transition overlay,
the `.win95` root class that activates flatter bevels at 1995, the Minesweeper
Win 3.1 styling, the CRT scanline overlay, the Netscape "N" throbber, the
hourglass cursor during End Week processing, and the "You've Got Mail!"
notification toast all continue to work exactly as they do today. Phase 7
replaces the **main chrome** only. The inner overlays (Email, News, Website
Preview, Minesweeper) keep their own Phase-6 chrome. The Peachtree shell
itself **upgrades at 1995** — the titlebar gradient, flatter bevels, and
close-`✕` button already defined in `src/themes/win95.css` apply over the
Peachtree surface when the `.win95` root class is active.

## 2. Scope

**In scope (Phase 7):**
- **UI-01**: This design spec file.
- **UI-02**: Win 3.1 app titlebar on the main window — centered title
  `dotcom Tycoon — Business Manager`, system-menu button left, minimize
  button right. Win 95 upgrade: left-aligned title, gradient background,
  close-`✕` button.
- **UI-03**: 7-menu menu bar — File, Edit, Maintain, Tasks, Reports,
  Window, Help — with every item's wired-vs-grayed disposition locked in §4.
- **UI-04**: Two-row toolbar — Peachtree panel-icon buttons (top row) + End
  Week button, and external-app quick-launch buttons + live cash/year
  (bottom row).
- **UI-05**: Two-row status bar — era goal text with inline progress bar
  (top row) + 5 sunken metric cells (bottom row).
- **UI-06**: Removal of Netscape-era chrome from the main window — no
  `Netsite:` input, no `Document: Done.` strip, no Bookmarks/Go/Directory/
  View/Options menu items.
- **UI-07**: Netscape available only as an overlay via `toggleWebsitePreview`
  (same overlay mechanism as Email/News).
- **One** desktop icon: "The Internet" (globe emoji `🌐`, single launch
  surface for Netscape, renders in both Win 3.1 and Win 95 modes).

**Out of scope (Phase 7.1, UI-08):**
- Full desktop icon set — My Computer (with System Properties popup),
  Network Neighborhood, Inbox, Recycle Bin, Online Services. Phase 7 only
  ships "The Internet". The 6-icon block and the System Properties dialog
  currently rendered in `GameScreen.tsx` under `isWin95 === true` are
  **removed** in Phase 7 and return in Phase 7.1.

**Out of scope (Phase 7.1, UI-09):**
- Netscape URL catalog beyond the store URL and the 404 error page.
  Competitor domains, `about:mozilla`, `about:blank`, CompuServe GO-words,
  error-page navigation history, and back/forward routing are all UI-09
  scope.

**Out of scope (post-v1.1):**
- Per-icon flavor behaviors (Recycle Bin showing recently discontinued
  products, etc.).
- New CRT overlay work — existing overlay stays as-is.
- Netscape "N" meteor-shower throbber animation enrichment.

See `07-CONTEXT.md` §Deferred Ideas for the full deferred list.

## 3. Titlebar (UI-02)

### 3.1 Title string (locked)

```
dotcom Tycoon — Business Manager
```

The separator is an **em dash (`—`, U+2014)**, not a hyphen-minus (`-`) and
not an en dash (`–`). No variation. No suffix for the company name. No save-
slot name. No window number.

### 3.2 Button set (locked)

| Position | Button | Glyph | Behavior |
|----------|--------|-------|----------|
| Left     | System menu | `–` (U+2013, en dash) | Decorative — no click action |
| Right    | Minimize    | `▼` (U+25BC) | Decorative — no click action |
| Right    | Close       | `✕` (U+2715) — Win 95 mode only | Wired: opens `showExitConfirm` dialog |

Pre-1995 (Win 3.1 mode): only the left system-menu button (`–`) and the
right minimize button (`▼`) are rendered. There is **no close button** in
Win 3.1 mode — exit is via `File → Exit to Menu`. This matches the Win 3.1
titlebar pattern already implemented at `.win31-titlebar` in
`src/themes/base.css` and reused in the current `HUD.tsx` render.

Post-1995 (Win 95 mode, `.win95` root class active): the close button
`✕` appears on the right after the minimize button. Clicking it opens
the `showExitConfirm` confirmation dialog (already implemented in HUD.tsx
— same state variable). The system-menu button on the left remains
decorative.

### 3.3 Visual styling (reuse)

- **Pre-1995:** class `.win31-titlebar`. Flat solid `#000080` background,
  white centered title, chunky 4-layer bevels on buttons. Already defined
  in `src/themes/base.css`. **Reuse as-is.**
- **Post-1995:** the `.win95` root class override (already in
  `src/themes/win95.css`) changes the titlebar gradient to
  `linear-gradient(to right, #000080, #1084d0)`, left-aligns the title,
  and flattens bevels to the 2-layer pattern `inset 1px 1px 0 #fff,
  inset -1px -1px 0 #808080`. **Reuse as-is.**

No new CSS class names are introduced in Phase 7 for the titlebar.

### 3.4 Title rendering location

The titlebar remains rendered by `HUD.tsx` at the top of the HUD region
(currently lines 243–248). Downstream plan 07-02 does not move this
element; it only updates the title string (already correct — no change
needed) and ensures the close-`✕` button wires to `setShowExitConfirm(true)`
when `.win95` mode is active.

## 4. Menu Bar (UI-03)

The menu bar contains **exactly 7 menus** in this order:

1. File
2. Edit
3. Maintain
4. Tasks
5. Reports
6. Window
7. Help

### 4.1 Menu items — complete table

Every menu item from every menu. The disposition column is locked.
"Wired" items have a real action; "grayed" items are rendered disabled
(not clickable, no popup, no action). There are **no "joke popup"
items** — per D-03 the `jokeMessage` state and popup machinery are
removed in Phase 7.

| Menu         | Item                          | Disposition | Wired Action |
|--------------|-------------------------------|-------------|--------------|
| **File**     | New Startup Idea              | grayed      | — |
| **File**     | Save Business                 | wired       | `saveCurrentGame()` |
| **File**     | Print on Dot Matrix           | grayed      | — |
| **File**     | (separator)                   | —           | — |
| **File**     | Exit to Menu                  | wired       | `setShowExitConfirm(true)` |
| **Edit**     | Undo Last Business Decision   | grayed      | — |
| **Edit**     | Cut Costs                     | grayed      | — |
| **Edit**     | Copy Competitor's Strategy    | grayed      | — |
| **Edit**     | Find Customers                | grayed      | — |
| **Maintain** | Products & Inventory          | wired       | `setPanel('operations')` |
| **Maintain** | Staff & Payroll               | wired       | `setPanel('staff')` |
| **Maintain** | Technology Upgrades           | wired       | `setPanel('technology')` |
| **Maintain** | Customer Records              | wired       | `setPanel('customers')` |
| **Tasks**    | Start Marketing Campaign      | wired       | `setPanel('marketing')` |
| **Tasks**    | Restock Inventory             | wired       | `setPanel('operations')` |
| **Tasks**    | Hire Employee                 | wired       | `setPanel('staff')` |
| **Tasks**    | Accept Funding                | wired       | `setPanel('funding')` |
| **Reports**  | Weekly Sales Report           | wired       | `setPanel('operations')` |
| **Reports**  | P&L                           | wired       | `setPanel('finance')` |
| **Reports**  | Customer Insights             | wired       | `setPanel('customers')` |
| **Reports**  | Competitor Analysis           | wired       | `setPanel('competitors')` |
| **Window**   | Eudora Mail                   | wired       | `toggleEmailClient()` |
| **Window**   | Netscape Navigator            | wired       | `toggleWebsitePreview()` |
| **Window**   | Usenet Newsgroups             | wired       | `toggleNewsReader()` |
| **Window**   | Website Preview               | wired       | `toggleWebsitePreview()` (unified with Netscape — see D-01) |
| **Window**   | Minesweeper                   | wired       | `toggleMinesweeper()` |
| **Help**     | Help Topics                   | grayed      | — |
| **Help**     | About dotcom Tycoon           | wired       | open `showAbout` dialog |
| **Help**     | Report a Bug                  | grayed      | — |

**Total:** 29 menu items (28 selectable labels + 1 separator).

### 4.2 Removed from menu bar (forward prohibition)

The following Netscape menu labels must not appear anywhere in the main
chrome after Phase 7 ships:

- **View**
- **Go**
- **Bookmarks**
- **Options**
- **Directory**

None are currently rendered in `HUD.tsx`'s menu list, so this is a
forward prohibition against future regressions. The `WebsitePreview.tsx`
overlay still renders a `View / Go / Bookmarks` menu bar inside its own
Netscape chrome — that is the only place these labels are allowed to
appear after Phase 7.

### 4.3 Item I1 — Window > "Netscape Navigator" label conditional

The current HUD code conditionally relabels this item as "Internet
Explorer" when `currentYear >= 1995`. **Phase 7 removes the conditional.**
The label stays `Netscape Navigator` in both Win 3.1 and Win 95 modes.
Rationale: the overlay itself still renders IE chrome post-1995 (per
§9 below), but the menu item name is a stable launcher label. Downstream
plan 07-02 collapses the ternary to a plain string.

### 4.4 Grayed item behavior (locked)

Disabled items are rendered with:

- `color: var(--border-mid)` — the same muted gray used elsewhere
- `text-shadow: 1px 1px 0 var(--border-light)` — the classic Win 3.1
  embossed disabled-text effect
- `cursor: default` (not `pointer`)
- No hover highlight
- No click handler fires — the `onClick` is a no-op (or the menu item
  renders as `<span>` rather than `<button>`, executor's call)
- **No popup dialog opens.** Per D-03 the `jokeMessage` state and its
  error-dialog rendering are **removed** in Phase 7. Joke copy lives
  **only** as the gray label text itself. The executor deletes:
  - `const [jokeMessage, setJokeMessage] = useState<string | null>(null)`
  - `const showJoke = useCallback(...)` defined at HUD.tsx:81
  - The `{jokeMessage && (...)}` dialog block at HUD.tsx:528–543
  - All `joke` properties on `MenuItem` objects in the menus array
  - The `MenuItem.joke` field on the interface itself

The existing `button:disabled` rule in `src/themes/base.css` already
implements the muted + text-shadow combination. Downstream plan 07-02
should add a dedicated CSS class only if `button:disabled` styling
does not carry over to `<span>`-based grayed items.

### 4.5 Tip of the Day (removed)

The prior HUD.tsx included a `Help → Tip of the Day` menu item that
selected a random entry from a `TIPS_OF_THE_DAY` array of 8 strings
and opened a dialog with a 💡 icon. **Phase 7 removes this menu item.**
It does not appear in the §4.1 table.

Downstream plan 07-02 must delete:

- The `TIPS_OF_THE_DAY` constant array (HUD.tsx:26–35)
- The `const [tipMessage, setTipMessage] = useState<string | null>(null)`
- The `{tipMessage && (...)}` dialog block (HUD.tsx:545–561)
- The menu item `{ label: 'Tip of the Day', action: ... }` in the Help
  menu items array

Rationale: the grayed Help → Help Topics / Help → Report a Bug items
carry the gag. Tip of the Day adds clutter to a menu that should read
as three items, one of which (About) is actually useful.

### 4.6 Keyboard accelerators

Menu items do not require underlined accelerator keys in Phase 7. The
existing HUD does not render them, and adding them is out of scope.
Keyboard shortcuts 1–8 for panel navigation remain unchanged (they
live in the toolbar, not the menu bar).

## 5. Top Toolbar — Panel Icons (UI-04, top row)

A single horizontal row of 8 panel-navigation buttons + a spacer + the
End Week button at the far right. Order and labels match the current
`NAV_ITEMS` constant in `HUD.tsx` — **preserved unchanged**.

### 5.1 Button table (locked)

| Order | Panel ID      | Icon | Label       | Shortcut |
|-------|---------------|------|-------------|----------|
| 1     | `operations`  | `📦` | Inventory   | `1`      |
| 2     | `marketing`   | `📢` | Marketing   | `2`      |
| 3     | `staff`       | `👥` | Payroll     | `3`      |
| 4     | `finance`     | `📒` | Ledger      | `4`      |
| 5     | `technology`  | `💻` | Tech        | `5`      |
| 6     | `customers`   | `👤` | Customers   | `6`      |
| 7     | `funding`     | `💰` | Funding     | `7`      |
| 8     | `competitors` | `🏪` | Rivals      | `8`      |

### 5.2 Icon format (locked decision)

**Keep the current emoji set.** Downstream executors must **not** swap
to pixel-art CSS or inline SVG in this phase. Rationale: Phase 6's
quick task `260405-vqw` already normalized these labels to the Peachtree
wording (Inventory / Payroll / Ledger / Rivals); the emoji have been in
production through Phase 6 UAT without complaints, and re-rendering them
as pixel art is a separate visual project worth its own phase. Emoji
render reasonably in both Win 3.1 and Win 95 modes. Icon swap is
explicitly deferred post-v1.1.

### 5.3 Active state

The button corresponding to the currently active panel
(`state.currentPanel === id`) renders with the `toolbarBtnActive` CSS
class. The existing implementation applies an inset/pressed-look bevel —
keep that.

### 5.4 End Week button

- Position: far right of the top toolbar row, separated from the panel
  buttons by a flex spacer (existing `.spacer` class).
- Icon + label: `⏭ End Week`
- Background: `#000080` (deep blue), matching the Win 3.1 primary-
  action color scheme.
- Text color: `#ffffff`.
- Click action: `requestEndTurn()` (unchanged).
- The `showNoMarketingWarning` modal behavior (confirm / cancel dialog
  when no campaigns are active) is **unchanged** in Phase 7.

### 5.5 Tooltips

Each panel button's `title` attribute reads `{Label} [{Shortcut}]` —
e.g. `Inventory [1]`, `Rivals [8]`. The End Week button's `title` is
`End Week (advance one turn)`.

## 6. Bottom Toolbar — Quick-Launch (UI-04, bottom row)

A row of 5 external-app launcher buttons on the left, a flex spacer,
and live cash + year display on the right. The existing `💾 Save`
quick-launch button is **removed** — File → Save Business covers this
now, and two save surfaces on one screen is clutter.

### 6.1 Quick-launch button table (locked)

| Order | Icon + Label                     | Action                  | Title tooltip              | Conditional behavior |
|-------|----------------------------------|-------------------------|----------------------------|----------------------|
| 1     | `📧 Mail` or `📧 Mail (N)`       | `toggleEmailClient()`   | `Open Eudora Mail`         | `(N)` suffix shows when `unreadCount > 0`; button flashes via `mailFlash` state when new mail arrives (existing behavior — unchanged) |
| 2     | `🌐 Web`                         | `toggleWebsitePreview()`| `Open Netscape Navigator`  | Primary Netscape launcher per D-06 |
| 3     | `📰 News` or `📰 News (N)`       | `toggleNewsReader()`    | `Open Newsgroups`          | `(N)` suffix shows when `unreadNewsCount > 0`; highlights via `newsUnread` class (existing behavior — unchanged) |
| 4     | `🏠 My Site`                     | `toggleWebsitePreview()`| `View your store website`  | Same target as Web — differentiated only by flavor label |
| 5     | `🎮 Games`                       | `toggleMinesweeper()`   | `Play Minesweeper`         | — |

### 6.2 Removed quick-launch button

- `💾 Save` — deleted. The `handleSave` callback and `showSaved` toast
  machinery tied to it remain (the toast is still used by the post-
  endTurn autosave effect — see HUD.tsx:188–196), but the button itself
  and its explicit `handleSave` onClick go.

### 6.3 Live cash + year display

Right side of the row, rendered via the existing `.quickLaunchInfo`
span. Contents:

- **Cash:** `{formatMoney(state.cash)}`, class `statPositive` (green)
  if `state.cash >= 0`, class `statNegative` (red) if `state.cash < 0`.
  The existing `formatMoney` helper in `HUD.tsx:9–13` handles abbreviations
  (`$3.5K` / `$1.2M`). **Unchanged.**
- **Year:** `{state.currentYear}` — 4-digit (e.g. `1997`), no
  abbreviation. Rendered with class `quickLaunchYear`.

Order (left to right): cash, then year.

## 7. Status Bar — Top Row (UI-05, goal progress)

A single horizontal row at the bottom of the HUD containing:

1. **Goal label** (left, fixed text): `Era 1 Goal: Revenue Growth`
2. **Progress track + fill** (center, flexes): an inline progress bar.
3. **Goal value** (right of bar): `{formatMoney(monthlyRev)} / {formatMoney(ERA1_REVENUE_TARGET)}` — e.g. `$3.5K / $10K`.
4. **Active surge badges** (far right, optional): existing
   `state.activeSurges` rendering — one badge per active category, each
   showing `{category} {multiplier}x ({weeksLeft}w)`.

### 7.1 Progress bar math (locked)

```
monthlyRev    = getMonthlyRevenue(state)
eraGoalPct    = clamp(0, 100, (monthlyRev / ERA1_REVENUE_TARGET) * 100)
fillWidth     = `${eraGoalPct}%`
fillBackground = eraGoalPct >= 100 ? '#007700' : '#000080'
```

- Below 100%: fill color `#000080` (Win 3.1 primary blue).
- At or above 100%: fill color `#007700` (accent green — "goal reached").

### 7.2 Implementation (unchanged — keep as-is)

The existing `.goalBar` region in `HUD.module.css` (lines corresponding
to `styles.goalBar`, `styles.goalLabel`, `styles.goalTrack`, `styles.goalFill`,
`styles.goalValue`, `styles.surges`, `styles.surgeBadge`) already renders
this exactly. Downstream plan 07-03 does **not** modify the goal-bar
styling; it only ensures the element stays positioned as the top row of
the two-row status bar after the bottom Netscape status strip is removed
(see §9).

### 7.3 Surge badge formatting

`{category} {multiplier}x ({weeksLeft}w)` — e.g. `consumer_electronics 2x (3w)`.
The `Object.entries(state.activeSurges).map(...)` pattern in current
HUD.tsx is preserved. Phase 7 does **not** change surge badge behavior.

## 8. Status Bar — Bottom Row (UI-05, sunken metric cells)

A single horizontal row immediately below the goal bar, containing
**5 metric cells**. Each cell uses the existing class
`.win31-statusbar-cell` (defined in `src/themes/base.css`, overridden
in `src/themes/win95.css` for Win 95 mode's flatter sunken bevel). The
row itself uses the existing class `.win31-statusbar`.

### 8.1 Cell contents (locked)

| # | Contents                                         | Source                         |
|---|--------------------------------------------------|--------------------------------|
| 1 | `💰 {formatMoney(state.cash)}`                    | `state.cash`                   |
| 2 | `📈 {formatMoney(state.weeklyRevenue)}/wk`        | `state.weeklyRevenue`          |
| 3 | `📦 {state.totalOrdersFulfilled} orders`          | `state.totalOrdersFulfilled`   |
| 4 | `😊 {(state.customerSatisfaction * 100).toFixed(0)}%` | `state.customerSatisfaction`   |
| 5 | `Wk {state.turnNumber}`                           | `state.turnNumber`             |

### 8.2 Cell 4 — Satisfaction decision (locked)

**Use `state.customerSatisfaction`**, not `state.marketShare`.

Current code renders `😊 {(state.marketShare * 100).toFixed(1)}%` —
this is a pre-existing mismatch between the smiley-face icon (which
reads as "customer satisfaction") and the underlying metric (market
share). Switch to `customerSatisfaction`.

Rationale:

1. ECON-12 (shipped Phase 3) wired `customerSatisfaction` to a live
   per-tick update based on fulfillment rate. The value is now a real
   signal, not a dead metric. `getMonthlyRevenue` math, satisfaction
   thresholds, and the decay constants are in place.
2. The `:satisfaction` smiley icon and the Phase 6 roadmap success
   criteria both describe this cell as "Satisfaction". The cell label
   and the metric should match.
3. `marketShare` has no other display surface in the HUD — moving it
   off Cell 4 does not hide it. If future plans want to surface market
   share, they can add a dedicated cell.

Format: `{(state.customerSatisfaction * 100).toFixed(0)}%` — 0 decimal
places (not 1). Satisfaction is a 0.0–1.0 fraction; an integer percent
(`73%`) reads cleaner than `73.4%` for a slow-moving status metric.

### 8.3 Cell 5 — Wk N decision (locked)

The Phase 7 ROADMAP success criteria string refers to the 5th metric
cell as "Date". The current code renders `Wk {state.turnNumber}`. Lock
the **`Wk N` format** — in-game time is measured in weeks, not calendar
dates, and `Wk 47` is immediately legible where a synthesized date
string (e.g. `Nov 1996`) would require additional derivation logic and
add no player value.

Semantic mismatch (ROADMAP says "Date", cell shows "Wk N") is
acknowledged and locked. The ROADMAP entry may be updated informally
in a future phase transition; Phase 7 does not touch ROADMAP semantics
for this single-word discrepancy.

### 8.4 Cell styling

All 5 cells use `.win31-statusbar-cell` and render with:

- Chunky inset (sunken) bevel in Win 3.1 mode (`inset 1px 1px 0 #000,
  inset -1px -1px 0 #fff` — already defined in `base.css`).
- Flatter 2-layer sunken bevel in Win 95 mode (`inset 1px 1px 0 #808080,
  inset -1px -1px 0 #fff` — already defined in `win95.css`).
- Equal flex-grow distribution across the row (the existing row uses
  `display: flex` on `.win31-statusbar`).

No new cell-specific styling is introduced in Phase 7.

## 9. Netscape Demotion (UI-06, UI-07)

### 9.1 Elements removed from main chrome

Plan 07-04 deletes the following from `src/components/GameScreen/GameScreen.tsx`:

1. The `<div className="netscape-statusbar">` element (currently lines
   142–145 in GameScreen.tsx) — the `🔓` security icon + cycling status
   message strip. The two-row status bar defined in §7 and §8 replaces
   its screen real estate.
2. The `const [statusMsg, setStatusMsg] = useState('Document: Done.')`
   state declaration.
3. The entire `useEffect` block that cycles `statusMsg` through
   `Looking up host ...` / `Contacting ...` / `Transferring data ...` /
   `Document: Done.` (currently lines 55–74 in GameScreen.tsx). The
   hostname derivation, the 500ms interval, and the cleanup return
   function — all gone.
4. The `import { useState, useEffect } from 'react'` becomes
   `import { useState } from 'react'` (or the entire react-hooks import
   line is removed if no other hooks are used — executor verifies).

The string `Document: Done.` must not appear in the main GameScreen
render after Phase 7.

### 9.2 Elements that stay inside the Netscape overlay

The `WebsitePreview.tsx` component continues to render Netscape chrome
inside its overlay window. The year-branched render (Netscape chrome
pre-1995, Internet Explorer chrome post-1995 — currently implemented
via `const isIE = state.currentYear >= 1995`) is **preserved** — Phase 7
only demotes the browser chrome out of the **main window**, not out of
the overlay.

The following stay **inside** `WebsitePreview.tsx`, untouched by Phase 7:

- Netscape titlebar, menu bar (File / Edit / View / Go / Bookmarks /
  Options / Directory / Window / Help — this is the **only** place
  these labels are allowed to appear post-Phase 7)
- Netscape toolbar (Back / Forward / Home / Reload / Images / Open /
  Print / Find / Stop)
- Netscape `Netsite:` URL input
- Netscape "N" throbber
- Netscape `Document: Done` status bar at bottom of the overlay
- IE chrome (post-1995) — titlebar, File/Edit/View/Go/Favorites/Help
  menu, Back/Forward/Stop/Refresh/Home toolbar, `Address:` bar, IE "e"
  throbber, IE status bar

### 9.3 Overlay mount (unchanged)

`GameScreen.tsx` continues to mount `<WebsitePreview />` unconditionally;
the component renders `null` when `showWebsitePreview === false`. The
`toggleWebsitePreview()` store action is the single toggle. Phase 7
does not rename this flag to `showNetscape` or split Netscape/IE into
separate flags — the overlay is a single component that picks its
chrome based on `currentYear`.

### 9.4 URL bar affordance (deferred behavior)

Per D-07, the Netscape overlay's URL input **should** accept two
destinations: the store (`www.{slug}.com`) and a period-authentic 404
page. **Phase 7 spec defines the 404 page content (§10 below) and the
routing behavior**, but implementation of the editable URL bar is
deferred — the current `readOnly` attribute on the `<input>` element
stays in Phase 7. Plan 07-04 may choose to flip the `readOnly` and wire
the Enter handler if time allows; otherwise it ships as read-only and
UI-09 (Phase 7.1) completes the URL catalog including this routing.

If plan 07-04 does wire the URL handler in Phase 7, the logic is:

```
onEnter(value):
  normalized = value.toLowerCase().trim().replace(/^https?:\/\//, '').replace(/\/$/, '')
  storeUrl = `www.${slug}.com`
  if (normalized === storeUrl) → show store content (current behavior)
  else → show 404 content (see §10)
```

No network call. All routing is client-side string comparison.

## 10. 404 / Server Not Responding Page

When the Netscape URL routes to an unknown destination (per §9.4), the
overlay replaces the store content with a period-authentic 404 page.
The exact rendered structure:

```html
<div class="netscape-error-page">
  <h2>404 Not Found</h2>
  <p>The requested URL was not found on this server.</p>
  <hr />
  <p><i>Netscape Navigator — Connection refused by host</i></p>
  <p><a href="#" onclick="goHome()">Return to home page</a></p>
</div>
```

The executor converts this to JSX: the `onclick` becomes an `onClick`
handler that resets the URL bar's state to `www.{slug}.com` and re-
renders the store content. No network call. The `<hr />` element uses
the existing `.hr90s` class from `WebsitePreview.module.css` if it
carries into the error-page context; otherwise a plain `<hr>` is fine
— the error page is gag copy, not a design showcase.

Content flavor rules:

- Use the exact strings shown above.
- No modern error verbiage ("Page not found — we're sorry for the
  inconvenience"). The 1996 flavor is terse and technical.
- `Connection refused by host` is the period-correct Netscape 1.x /
  2.x error. Do not replace with a generic HTTP 404 message.

## 11. 'The Internet' Desktop Icon (UI-06/UI-07 support, partial UI-08)

### 11.1 Scope — exactly one icon

Phase 7 ships **one** desktop icon: `The Internet`. All other desktop
icons (My Computer, Network Neighborhood, Inbox, Recycle Bin, Online
Services) are Phase 7.1 / UI-08 scope.

### 11.2 Icon definition

- **Label:** `The Internet`
- **Visual:** `🌐` (globe emoji) in both Win 3.1 mode and Win 95 mode.
  Do not year-switch the icon in Phase 7 — icon variation is UI-08
  polish. Lock `🌐`.
- **Click action:** `toggleWebsitePreview()`
- **Render condition:** always (pre- and post-1995). No `currentYear`
  gate.

### 11.3 Position

- `position: absolute`, `top: 12px`, `left: 8px` relative to the
  `.desktop` root element. Use the same container currently hosting
  the 6-icon block in `GameScreen.tsx` (the `styles.desktopIcons`
  wrapper) — but with only the single Internet icon inside it.
- `z-index`: above the desktop background but below any overlays.
  The existing z-index of `.desktopIcons` is already correct.

### 11.4 Elements removed in Phase 7

Plan 07-04 (or 07-03 — executor negotiates which plan owns the desktop
region) deletes from `GameScreen.tsx`:

1. The 6-icon `<div className={styles.desktopIcons}>` block currently
   wrapped in `{isWin95 && (...)}` (lines 82–109 in GameScreen.tsx).
2. The entire System Properties overlay block (lines 110–135 in
   GameScreen.tsx) — both the `systemPropsOverlay` and the
   `systemPropsWindow` JSX.
3. The `const [showSystemProps, setShowSystemProps] = useState(false)`
   declaration.

The remaining single-icon render uses the existing `styles.desktopIcons`
wrapper + `styles.desktopIcon` + `styles.desktopIconImg` +
`styles.desktopIconLabel` classes, but with only the Internet icon
inside the wrapper, and with the `{isWin95 && ...}` gate removed (so
it renders in both modes).

All of the removed state, JSX, and System Properties dialog content
return in Phase 7.1 / UI-08.

### 11.5 Icon styling

No new styles. The existing `.desktopIcons` / `.desktopIcon` /
`.desktopIconImg` / `.desktopIconLabel` classes render a
transparent-background button with a stacked emoji + label layout.
In Win 3.1 mode the button picks up the base theme's subtle styling;
in Win 95 mode the flatter bevel applies. Both render legibly against
the `#008080` teal desktop. No Phase 7 change.

## 12. Win 95 Chrome Upgrade (D-04)

When `currentYear >= 1995` and `.win95` root class is active on the
`.desktop` container, the Peachtree chrome automatically upgrades:

- **Titlebar:** background becomes `linear-gradient(to right, #000080,
  #1084d0)`; title aligns left; close button `✕` appears on the right.
- **Bevels:** chunky 4-layer (`inset 1px 1px 0 #fff, inset -1px -1px 0
  #000, inset 2px 2px 0 #dfdfdf, inset -2px -2px 0 #808080`) collapses
  to flatter 2-layer (`inset 1px 1px 0 #fff, inset -1px -1px 0 #808080`).
- **Status-bar cells:** sunken bevel flattens to the 2-layer inset.
- **Buttons:** panel buttons, quick-launch buttons, End Week button all
  pick up the flatter 2-layer bevel.

All of this is already defined in `src/themes/win95.css` as overrides
on the existing `.win31-*` class names. **No new state and no new CSS
classes are introduced in Phase 7 for the Win 95 upgrade.** Phase 7 is
a skin over the existing `.win95` class toggle that Phase 6 already
wired.

The Win 95 transition overlay (`WindowsTransition.tsx`) component
itself is **not modified by Phase 7** — only its copy is (see §13).

## 13. Transition Message Rewrite (D-05)

The `src/components/WindowsTransition/WindowsTransition.tsx` component
currently renders (lines 107–109):

```jsx
<h2>Welcome to 1995!</h2>
<p>Let's upgrade your computers.</p>
```

Phase 7 replaces this with a two-line install-flavor message:

### 13.1 Line 1 (always visible)

```jsx
<h2>Installing Windows 95...</h2>
```

Visible for the entire duration of the 6-second transition (0–100%
`progress`). This is the primary status message.

### 13.2 Line 2 (fades in at 50%)

```jsx
<p className={styles.line2}>Installing Peachtree Complete Accounting 4.0...</p>
```

Hidden at `progress < 50`, visible at `progress >= 50`. Implementation:
conditional render (`{progress >= 50 && <p>...</p>}`) is simplest; an
opacity fade via CSS transition on a `.line2` class with opacity 0 →
opacity 1 is also acceptable — executor's call. The component already
tracks `progress` as a 0–100 number in state, so the gate is trivial.

### 13.3 Preserved behavior

- Left panel (Windows logo + brand text + setup steps list) —
  **unchanged**.
- Progress bar styling and non-linear progress animation — **unchanged**
  (the `0-50% crawl / 50-60% stall / 65-90% painful crawl / 90-100%
  instant finish` timing stays).
- Setup file list (`SETUP_FILES` array cycling `COPYING SETUP.EXE ...`
  etc.) — **unchanged**.
- Setup steps indicator (`Collecting information / Copying Windows
  files / Finishing Setup`) — **unchanged**.
- `Estimated time remaining: N second(s)` countdown — **unchanged**.
- `Do not turn off your computer.` warning block — **unchanged**.
- The Peachtree label in the brand text (`label` prop) stays whatever
  `pendingTransitionLabel` resolves to (currently `Windows 95` from
  `ERA_TRANSITIONS[0].label`) — **unchanged**.
- `onComplete` callback timing (6 seconds) — **unchanged**.

### 13.4 Scope of this change

Only the `<h2>` and the following `<p>` inside `.rightPanel` are
edited. No other JSX, no CSS changes, no state changes. Plan 07-04
(or whichever parallel plan picks up WindowsTransition per D-10)
makes this edit alone.

## 14. CSS File Organization (Claude's Discretion per D-10)

**Locked choice:** extend `src/themes/era1-netscape.css` with a new
section header:

```css
/* --- Peachtree chrome --- */
```

Rationale:

1. The Peachtree chrome and the Netscape overlay chrome both live in
   Era 1. They share bevel tokens (`--border-light`, `--border-mid`,
   `--border-dark` if defined, or literal `#c0c0c0` / `#000080` values)
   and color variables. Splitting them into separate files risks
   double-definition drift if those tokens are ever updated.
2. `win95.css` already owns the `.win95` overrides and stays the
   single source of truth for Win 95-mode flattening. Peachtree-specific
   styling goes in `era1-netscape.css`; Win 95 overrides stay in
   `win95.css`.
3. Three parallel plans (07-02, 07-03, 07-04) all writing to the same
   CSS file appends (titlebar section, toolbar section, status bar
   section) — merge conflict surface is bounded by section headers,
   not by file identity.

**Do not create:** `src/themes/peachtree.css`, `src/themes/era1-peachtree.css`,
or any sibling file.

**Do not rename:** `era1-netscape.css` — downstream plan text references
its current filename, and renaming adds a merge conflict across all
three parallel plans.

## 15. Open Questions & Deferred

Everything Phase 7 does not do. Cross-references `07-CONTEXT.md`
§Deferred Ideas; see that file for full rationale.

**Deferred to Phase 7.1 (UI-08):**
- Full desktop icon set — My Computer (with System Properties popup
  showing Pentium 133MHz / 16MB RAM / 1.2GB HDD), Network Neighborhood
  (decorative), Inbox (opens EmailClient), Recycle Bin (shows recently
  discontinued products or "empty"), Online Services (decorative). Pixel-
  art 32x32 CSS icons with text labels, stacked vertically in the left
  margin. Must render in both Win 3.1 and Win 95 modes.

**Deferred to Phase 7.1 (UI-09):**
- Netscape URL catalog beyond the store + 404 page: competitor domains
  returning period one-line "Coming soon" / mock competitor homepages,
  `about:mozilla` (Book of Mozilla verse — ties to the FEATURE-IDEAS.md
  easter egg), `about:blank`, CompuServe GO-word pattern (Ctrl+G prompt
  — overlaps with QOL-05 from the v1.2 proposal; ownership decided at
  planning time), navigable back/forward history, URL bar becomes fully
  editable.

**Deferred post-v1.1:**
- Per-icon flavor behaviors (Recycle Bin showing engine-side
  `discontinuedProducts` array contents; requires engine hook).
- CRT scanline overlay — can ship in a separate quick task; not chrome.
- Netscape "N" meteor-shower throbber animation enrichment during
  End Week processing — v1.2 flavor / audio bundle.

**Action required before planning Phase 7.1:** amend
`.planning/REQUIREMENTS.md` to add UI-08 and UI-09 under the "v1.1 —
UI Chrome Redesign" section; run `/gsd-insert-phase` to slot Phase 7.1
between Phase 7 and Phase 8 in `.planning/ROADMAP.md`. Phase 7 depends
on nothing; Phase 7.1 depends on Phase 7; Phase 8 depends on Phase 7
(not Phase 7.1).

## Acceptance Criteria

One line per UI-0N requirement. Downstream plans can grep this section
for verification.

- **UI-02** — Main window titlebar reads `dotcom Tycoon — Business Manager`
  (em dash) with system-menu/minimize buttons in Win 3.1 mode and
  close-`✕` button added in Win 95 mode (wires to `showExitConfirm`).
- **UI-03** — Menu bar renders exactly 7 menus (File, Edit, Maintain,
  Tasks, Reports, Window, Help), each item's wire-vs-grayed disposition
  matches §4.1; no View/Go/Bookmarks/Options/Directory items, no
  jokeMessage dialog, no Tip of the Day item.
- **UI-04** — Top toolbar row has 8 panel buttons (📦/📢/👥/📒/💻/👤/💰/🏪,
  keyboard shortcuts 1–8) + End Week; bottom quick-launch row has
  Mail/Web/News/My Site/Games buttons + live cash + year (no Save
  button).
- **UI-05** — Two-row status bar: top row is goal label + inline progress
  bar + goal value (+ surge badges); bottom row is 5 sunken cells
  showing Cash / Revenue/wk / Orders / Satisfaction% / Wk N.
- **UI-06** — `.netscape-statusbar` element and `statusMsg` state/effect
  are gone from `GameScreen.tsx`; no View/Go/Bookmarks/Options/Directory
  menu items anywhere in main chrome.
- **UI-07** — Netscape browser mounts only inside `WebsitePreview.tsx`;
  reachable via the quick-launch Web button, the Internet desktop icon,
  and the Window → Netscape Navigator menu item; all three call
  `toggleWebsitePreview()`.

---

*Spec authored: 2026-04-19 — by plan 07-01. Implemented by plans 07-02
(titlebar + menu), 07-03 (toolbar + status bar + desktop icon), 07-04
(Netscape demotion + transition copy rewrite).*
