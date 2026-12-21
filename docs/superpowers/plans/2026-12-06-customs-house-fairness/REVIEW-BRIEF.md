# Critique brief: Customs House tariff lesson

You are reviewing an interactive tariff LESSON for a general audience (browser game, about 10 minutes). Repo: /Users/joshbaltzell/Documents/GitHub/Browser-Games. READ ONLY: do not edit any repo file, never run git. You may write scratch scripts only in your own folder under /private/tmp/claude-501/-Users-joshbaltzell-Documents-GitHub-Browser-Games/8d9cddad-575f-4fca-9705-631d11309d6b/scratchpad/critique/<your-school>/ .

## What to read
- games/customs-house/desk-model.js — the whole simulation and most of the text the player sees (case clues, professor advice, President Tollbridge lines, notes during the years, "what happened", treasury text, GDP text and breakdown, takeaways, economists' one-liners, history notes). Seven cases: A sweatpants, B smartphones, C electric cars, D passenger airplanes, E armor steel (narrow/broad scope), F computer chips, G bonus "a tariff on everything".
- games/customs-house/desk-ui.js — screen text (intro, labels, result rows, professor reactions, sources screen).
- docs/research/2026-12-04-tariff-desk-cases.md — the sources and confidence marks behind the numbers.
- Screenshots of a phone playthrough (PNG, use the Read tool): /var/folders/qx/3ym2hdzx7lv8z0yh3069qttc0000gn/T/customs-house-shots/

## How to see outcomes
`const D = require('/Users/joshbaltzell/Documents/GitHub/Browser-Games/games/customs-house/desk-model.js');`
`D.run(id, rate, years, scope, lead, {taper:bool, use:'keep'|'rebate'|'taxcut'|'buyers'})` → `{stars, sum, yearsAll, years10}`. Rates 0–2 (200%), years 2/4/6/8, scope 'narrow'|'broad' for E else null, lead 0/1/2 (announced start). `D.compare(...)` adds the President's plan (60% for 8 years). `sum` has famAvg (extra cost per family/yr), jobsAvg, econAvg (GDP loss $M/yr; negative = gain), econPct, treasuryPerFamAvg, etc. Write sweeps to see what outcomes are possible: what wins, what loses, what is never rewarded.

## Your job
Review it strictly from the point of view of your school of economics (below). The goal is NOT to make the game agree with you. The goal is FAIRNESS: a thoughtful economist of your school, even if they disagree with a specific outcome, should agree the simulation is not rigged, does not caricature their view, states its assumptions honestly, and lets the outcomes your school expects actually be reachable when its conditions hold.

Report (under 700 words), in this shape:
1. **Verdict**: fair / mostly fair / unfair, from your school's view, one paragraph.
2. **Where it is unfair or one-sided** (most important first, max 6). For each: what the game says or does (quote text or give the run numbers), why your school objects, and a concrete minimal fix (change of wording, an added caveat or note, a parameter, or a missing mechanism). Say if the fix is small (text) or large (model).
3. **What is missing** that your school would consider essential (max 3).
4. **What it gets right** (max 3, short).
Do not pad. Ground claims in quotes or numbers you actually saw.
