# Four Saturdays Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Play one Alderbank vote, follow five people for four Saturdays and compare the next vote.

**Architecture:** A deterministic model assigns two shifts and commits care only for a successful hire. The browser renders one week at a time from the model and keeps only the previous completed result for comparison.

**Tech Stack:** Local HTML, CSS, classic JavaScript, WebP, Node test runner and a browser smoke test.

**Spec:** [Four Saturdays MVP](../specs/2026-12-15-common-hours-mvp.md)

## Global Constraints

Run offline from the file system with no runtime dependencies. Use the existing neighborhood as a still and the chosen miniature style. One vote for four Saturdays, $960 to start, $240 per service day, two four-hour shifts at $18/hour. No persistent saves.

## Review Focus

- A hotel job cannot go to two people when both can get there.
- Unused care still costs the city money. A worker who lost the job needs no babysitter.
- Reviewing a week cannot trigger another payment.
- Replaying clears Len's previous commitment and retains the last result.
- At phone width all three map controls and every resident stay reachable.

---

### Task 1: Saturday model

**Files:** Create `games/common-hours/sim.js` and `games/common-hours/dev/sim.test.js`.

**Interfaces:** `Hours.run(vote, options = {})` takes care, bus or save and returns weeks, wage and care totals, spending and funds. The optional notification order lets tests change who hears first.

- [x] Write tests for the three answer rows, alternating care, reversed order, charges and repeatability. Check that `node --test games/common-hours/dev/sim.test.js` fails before the model exists.
- [x] Implement eligibility from shift times, travel, available care and alert order. Sum the committed assignments. Run the same tests to green.

### Task 2: Neighborhood and ballot

**Files:** Create `games/common-hours/index.html`, `style.css`, `game.js`, `assets/` and `dev/play.test.js` in the same game folder.

**Interfaces:** Consume `Hours.run`. Keep the selection, pinned resident, revealed week, and last receipt in memory.

- [x] Exercise a missing game page in the browser test. Cover the three landmarks, Mika's work, an undecided ballot, resident explanations, four weeks, a receipt and replay.
- [x] Build one responsive scene with local art, a resident strip, a council sheet and keyboard-operable details. Derive all weekly reasons and comparison numbers from the model.
- [x] Play all votes, review a week, repeat a choice, and verify a replay at 390×844 and 1280×720. Check focus, image loading and console errors.

### Task 3: Arcade integration

**Files:** Update `hub.js` and `README.md`. Use the existing packer.

- [x] Confirm the hub has no link to this game yet. Append a phone-compatible card and document how to play.
- [x] Check the hub link, pack with `node tools/pack.js common-hours`, and repeat the walkthrough from the standalone build. Keep unrelated files out of the change.
