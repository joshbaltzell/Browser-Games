# Customs House fairness pass — plan

Branch `customs-house-fairness`, cut from `customs-house-lesson` at 7daf0b8 (PR #26). Josh merges; never merge. When PR #26 is merged, rebase this branch onto `main` and PR into `main` (no stacked PRs).

## Status (2026-12-08)

Five Sonnet critics, one per school of economics, reviewed the lesson read-only using `REVIEW-BRIEF.md`. All five rated it **mostly fair**.

**Part 2 (model) is done** (commit "fairness pass, step 1"). Josh's decisions, made 2026-12-06/07:
- EV is a hopeful middle case: domestic cost 13% over the $30,000 import (research ~20%), learning 6%/yr (research ~4%). Harder across the grid: average stars 5.89 -> 5.60, 9-star plays 15 -> 3, no heavy tariff scores higher. Professor's advice 15% for 6 years. EV tests re-baselined with Josh's approval.
- Learning gain at full weight (half weight double counted). "Thoughtful play beats Tollbridge" margin is now 2 (it wins by 4).
- Aerolux learns nothing from protection (mature, world-competitive); full weight had made small airplane tariffs look like gains.
- One jobs rule: **not changed**. Counting blanket-case jobs fully flips it to creating jobs; shrinking the others broke EV/chips. Instead, disclose it in the assumptions panel (Part 1).
- "Who gained" line added to the results screen.
- Not done: plants that open then close (optional item 5).

**Balance pass (branch customs-house-balance, 2026-12-08)** after an economist review ("would recommend to the public, with caveats"):
- Tollbridge rewritten as a confident showman with real points; catchphrases banned by test; plan labelled "his pitch", fictional, 2024 proposal cited; professor admits splits.
- Text pass done: assumptions panel, caveats, balanced history, who-pays-most, softer EV economists line, retaliation is a choice.
- Model: lost jobs = full output year 1 then 20% (displaced-worker literature); EV smoothed, capped at ~import price, heavy tariffs worse (best 15% x 8); chip cutoff is a 30% chance (expected value).
- New tools: subsidy (A–F), buy-domestic rule (E), threaten first (A–D, F). None beats the best plain tariff play on total stars; subsidies are far more forgiving across the grid.
- Open: famUnits x households vs market units mismatch (A 130x, C 13x; see research doc) — needs its own recalibration pass. Tollbridge's drawing is still a recognisable caricature of a real politician — needs new art.


## How to resume

- Read memory `project-customs-house.md` and the standing rules there: Sonnet agents write all code, agents never run git, orchestrator runs checks and looks at screenshots, commit by exact path only, never loosen a calibrated test range (stop and tell Josh), quote cost up front.
- Checks: `node games/customs-house/dev/desk-test.js` (60 tests); `MOB=1 VW=390 VH=844 node games/customs-house/dev/cdp-drive.js games/customs-house/dev/walkthrough.js` three runs in a row; `node tools/cdp-smoke.js games/customs-house/index.html` and `index.html`.
- Model API: `Desk.run(id, rate, years, scope, lead, {taper, use})`, cases A–G (G is the blanket "tariff on everything" bonus).

## What the critics said (consolidated)

| Theme | Raised by | Gist |
|---|---|---|
| Hidden assumptions | all five | Never says: full employment, too small to move world prices, no trade deficit / currency / central bank, first-round effects only, tariffs end on schedule, full rebates possible. |
| Jobs counted one-sidedly | Chicago, Keynesian, Post-Keynesian | Cases A–F count every protected job as new while the GDP note says they mostly come from other work; lost jobs are valued at full output. Case G counts only 15% of gains (`nu`). Use one rule both ways. |
| EV case tuned to win | Chicago, Austrian | Code: domestic 7% above import, 8% learning/yr (round-3 retune). Research file: about 20% and 4%. With research values the win nearly vanishes. Player is shown the learning curve; real officials can't see it (knowledge problem). |
| Learning nearly absent elsewhere | Developmentalist | Phones, sweatpants, armor have `learn: null`; Korea/Taiwan built industries from bigger gaps. At least say why. |
| Learning gain at half weight | Developmentalist, Post-Keynesian | `LEARN_GAIN_WEIGHT = 0.5` may double count early costs already in `ineff`/`famExtra`. Full weight earlier made Tollbridge's EV 60%×8 score 7/9 and broke the "thoughtful play beats it by 3" test. |
| History one-sided | Developmentalist, Keynesian | Every note shows protection failing. Add Korea/Taiwan (protection tied to export tests), 19th-century US. Smoot-Hawley: banking failures and money were bigger causes of the collapse. |
| Revenue use | Keynesian, Austrian, MMT | Keep vs rebate give identical jobs/GDP; full rebate assumed easy; "revenue funds things" is contested (currency issuer). |
| Missing tools | Chicago, Developmentalist | Direct subsidy (first-best for both schools); tariff threat / negotiation outcome. |
| Smaller | various | Markups-on-tariff shown as fact (2025 pass-through partial) → "upper bound". Exports fall without retaliation too (Lerner symmetry, exchange rate). Eastmark EV price falls are partly subsidies. Chip cutoff (F) is invented but scores against denial. Nobody shows who got the extra profit. Plants that open then close aren't counted as waste. Results read like forecasts. |

What they agreed it gets right: shows the unseen costs (retaliation, downstream users), treats tariff revenue as a transfer not output, cites sources and marks illustrative values, narrow steel and limited EV help can win, chips framed as a judgement call.

## Plan

### Part 1 — say the assumptions, balance the history (text only, ~$5–8)
1. "What this lesson assumes" panel, linked from intro and sources screen (list above).
2. One-line caveats where they bite: EV = best case and you can see the future; tariff lift = firms often lobby to extend; rebate = governments rarely return it all, and in a slump who spends it matters; markups = upper bound; exports also fall without retaliation; Eastmark EV prices partly subsidised; chip cutoff illustrative.
3. History notes: Korea/Taiwan with export tests, 19th-century US industry (sourced, confidence marks in research doc). Reword Smoot-Hawley.
4. Professor mentions a direct subsidy is often cheaper (EV, steel).

### Part 2 — fix the model's lopsided counting (~$8–12)
1. One jobs rule for gains and losses.
2. "Who gained" line: protected makers' extra profit (a transfer, not output).
3. EV calibration — Josh decides (below).
4. Learning half weight — Josh decides (below).
5. Optional: plants that open then close count as waste.

### Part 3 — bigger, optional (~$10–20 each)
- Subsidy as a fourth tool (recommended: both Chicago and developmentalist asked).
- Slump vs boom switch (jobs and rebates behave differently).
- Threat / negotiation outcome.
- Slow learning for phones.
- Medical-supply security case.

## Josh's decisions (answered 2026-12-06; see Status)

1. EV: move to middle numbers (12–15% gap, 5–6% learning, labelled hopeful case) — recommended — or keep and label "best case"?
2. Try removing the half weight? If it breaks the calibrated "beats Tollbridge by 3" test, stop and show Josh.
3. Which of Part 3, if any? Recommended: subsidy.

Recommended now: Parts 1 + 2, about $15–20.
