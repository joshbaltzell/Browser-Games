# Customs House as a lesson (Tariff Desk) — plan

Josh's decision (2026-12-04): ship the Tariff Desk prototype as an **interactive lesson**, not a game. It replaces the earlier Customs House chapters game on the site. The old game stays in git history (PR #25, branches `customs-house`, `customs-house-economy`).

Branch: `customs-house-lesson`, cut from `main`. PR into main.

## What it is

Six petition cases. For each one the player reads the clues, chooses a tariff rate and how many years, stamps it, watches the years run on a street scene, and sees the result next to President Tollbridge's plan (always 60% for 8 years). A final screen sums up where tariffs helped and where they hurt. About 8–10 minutes in all.

## The six cases (in order)

| # | Case | What it teaches |
|---|---|---|
| 1 | Fashionable sweatpants | Almost no domestic production. A tariff is mostly a tax on shoppers, and percentage markups multiply it ($2 at the dock → $8 on the shelf). |
| 2 | Smartphones | No domestic production at all, and every family and many businesses buy them. A blanket tariff raises costs everywhere and invites retaliation. |
| 3 | Electric cars | A domestic industry close to competitive that can learn. A modest tariff for a limited time can let it grow up. Leave it on too long and it goes lazy. |
| 4 | Passenger airplanes | Tollandia already exports planes. Protection is not needed, and retaliation lands on your own exporter. |
| 5 | Armor steel for the navy | A security case. A narrow tariff on the specific product protects capacity cheaply; a broad steel tariff would hurt every steel-using industry (car plants, builders). |
| 6 | Computer chips | A real judgement call: security against higher costs for every industry that uses chips. No single right answer. |

## Rules for every agent

- Runs from `file://` by double-click. Classic `<script>` tags only. No modules, no fetch, no libraries.
- The model (`desk-model.js`) is pure: no DOM, no `Date`, no `Math.random`.
- Phone portrait at 390×844 first: no horizontal scroll, tap targets at least 44px, touch wording ("Press", "Drag", never "Click").
- Look: 1930s board-game lithograph. Palette `--paper #F3E9D2`, `--paper-dark #E6D6B0`, `--ink #1D1A16`, `--oxblood #8E2A22`, `--green #2F5D46`, `--mustard #D9A436`, `--slate #3B4652`. Fonts Rye and Courier Prime with fallbacks.
- **Wording:** never "home-made", "home factory", "home jobs", "home share". Say "domestic" or "produced domestically", or name the country ("Sewing jobs in Tollandia").
- Fictional country Tollandia, partner Eastmark (and others if needed). President Duke Tollbridge. "Trump" never appears.
- Numbers are illustrative but grounded: each case's constants cite `docs/research/2026-12-04-tariff-desk-cases.md`. The lesson says plainly that the numbers are rounded examples.
- It is a **lesson**: framing, intro and hub card say so. No "prototype".
- Subagents never run git. The orchestrator checks and commits.
