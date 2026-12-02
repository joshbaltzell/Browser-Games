# Customs House economy round: how to run the build

Josh plans to clear the session and run this with cheaper models. This file is everything the orchestrator needs to start.

## Kickoff prompts (paste one after clearing)

**Stage 1:**

> Build Customs House Stage 1 using subagent-driven execution. Follow `docs/superpowers/plans/2026-12-02-customs-house-economy/RUNBOOK.md` exactly. It points to `STAGE-1.md`, the spec and the calibration files. You are the orchestrator: check and commit. Sonnet subagents write all the code. Tell me the cost estimate before starting and the actual cost at the end.

**Stage 2** (after Stage 1 is committed and Josh has looked at it):

> Build Customs House Stage 2 using subagent-driven execution. Follow `docs/superpowers/plans/2026-12-02-customs-house-economy/RUNBOOK.md` exactly. It points to `STAGE-2.md`. Same rules as Stage 1.

## Read first

- `STAGE-1.md` or `STAGE-2.md` (this folder): the tasks, interfaces, exact formulas and tests.
- `docs/superpowers/specs/2026-12-02-customs-house-economy-design.md`: design v3, the why, and what good looks like.
- `calibration/README.md`: the prototype the numbers came from. `calibration/proto-sim.js` is a working version of the Stage 1 model changes.
- Earlier plans, for conventions: `docs/superpowers/plans/2026-11-29-customs-house/PLAN.md` and `docs/superpowers/plans/2026-12-02-customs-house-chapters/PLAN.md`.

## Where things stand (2026-12-02)

- **Branch:** `customs-house-economy`, cut from `customs-house`. Work here.
- **PR #25** (`customs-house` into main) holds the finished chapters game. Josh merges PRs himself.
- **Never stack PRs.** This round's PR targets **main**. If PR #25 is still open when a stage is ready, push the branch and tell Josh: "Merge #25 first, then I'll open this one into main." Do not open a PR into `customs-house`.
- **Check state:** `node games/customs-house/dev/check.js` prints `ok 59 tests` before Stage 1 starts.
- **Unrelated untracked files** are in the working tree (`docs/game-ideas/`, `docs/art-ref/`, Look Alive files, `games/look-alive/dev/spike-motility/`). **Never add them.** Always `git add` exact paths, never a folder such as `docs/superpowers`.
- **`games/customs-house/dev/mockup-charts.html`** is a throwaway mockup. Delete it in Stage 1's first commit.

## Rules

- **Subagents write all the code, including one-line fixes.** The orchestrator plans, runs checks, looks at screenshots, merges test files as the plan says, and commits. If a small fix is needed, send it to a subagent. Use SendMessage to the agent that wrote the code when you can, because it already has the context.
- **Subagents never run git.**
- **Models:** pass `model: "sonnet"` explicitly on every Agent call. Never use Fable. Use Opus only if a Sonnet task reports BLOCKED twice.
- **No per-task review agents, and no feel-tuning loops.** One Sonnet review at the end of each stage, with at most one fix round.
- **At most 2 screenshot rounds per UI task.**
- **Never loosen a calibrated test range.** If a calibrated test fails after the agent has checked its code against the plan and the prototype, stop and tell Josh which test failed, the value, and what was checked.
- **Keep updates to Josh short and plain.** Detail goes in files.

## Agents

| Stage | Step | Model | Runs |
|---|---|---|---|
| 1 | Task 0: art (orchestrator, below) | n/a | first |
| 1 | Task 1: model layers | sonnet | alone |
| 1 | Task 2: chapters and promises | sonnet | in parallel with 3 and 4, after 1 |
| 1 | Task 3: text | sonnet | in parallel |
| 1 | Task 4: pictures | sonnet | in parallel |
| 1 | Task 5: board and screens | sonnet | after 2, 3 and 4 |
| 1 | Final review | sonnet | last |
| 2 | Task 1: bets, Vote, mandates, Gazette logic | sonnet | in parallel with 2 |
| 2 | Task 2: text | sonnet | in parallel |
| 2 | Task 3: screens | sonnet | after 1 and 2 |
| 2 | Final review | sonnet | last |

**Expected cost:** Stage 1 about **$18–25**, Stage 2 about **$12–16**, art about **$1–2**. Tell Josh if a stage looks like passing $30.

**Brief each subagent with:**
- the stage and task number, and the exact files it may touch
- "Read the plan's Global Constraints, Review Focus and your task, plus the spec"
- for Stage 1 Task 1, also `calibration/proto-sim.js`
- "Do not run git. Do not change PARAMS values, verdict formulas or promise thresholds. If a calibrated test fails after you've checked your code against the plan, stop and report it."
- "Report honestly what still looks weak."
- for UI tasks: "Open your phone screenshots yourself before reporting, and tell me where they are."

## Stage 1, Task 0: art (orchestrator, before any agent)

Josh has approved new images. The prompts are in `art-requests.json` in this folder: 23 images, in the same style as the existing art.

1. **Dry run:** `node tools/gen-refs.js docs/superpowers/plans/2026-12-02-customs-house-economy/art-requests.json --dry-run`. Check that it lists 23 requests. The reference images it needs (`title-harbour.png`, `president-pitch.png`, `deed-electronics.png`) are already in `games/customs-house/art-src/`, which is git-ignored and exists on Josh's machine.
2. **Generate:** run the same command without `--dry-run`. Some requests use an earlier output as a reference (`house-diner.png`, `factory-young.png`, `factory-grown.png`). The tool runs in file order, so one pass works. If a run stops partway, run it again; it skips files that already exist.
3. **Look at every image yourself** (Read each PNG). Check each of these:
   - It matches the existing style.
   - It has no text or letters.
   - Tollbridge looks like the same character as in `assets/president-pitch.jpg`.
   - The Diner Owner is the same person in all three of his images.
   
   Regenerate a bad one **once** with `--only <ID> --force`. If it is still wrong, keep it and tell Josh.
4. **Convert to web JPEGs** in `games/customs-house/assets/`, at the sizes the existing art uses:
   - Portraits and factories (`president-bet`, `president-caught`, `house-diner`, `factory-young|grown|lazy`): `sips -s format jpeg -s formatOptions 82 -Z 480 games/customs-house/art-src/<name>.png --out games/customs-house/assets/<name>.jpg`
   - Items (`item-shirt|radio|car|steel`): the same, with `-Z 320`.
   - Chapter vignettes and Gazette engravings (`chap-*`, `gaz-*`): the same, with `-Z 640`.
5. **Commit** the 23 JPEGs, this plan folder, and the removal of `dev/mockup-charts.html`, by exact path. Note the cost from `games/customs-house/art-src/_usage.json`.

If `tools/gen-refs.js` can't find an API key, stop and tell Josh. Do not look for the key elsewhere.

## Orchestrator checks before each commit

- `node games/customs-house/dev/check.js` passes, with the count the plan gives for that point.
- After a UI task and at the end of each stage:
  - `node games/customs-house/dev/cdp-drive.js games/customs-house/dev/walkthrough.js`
  - `MOB=1 VW=390 VH=844 node games/customs-house/dev/cdp-drive.js games/customs-house/dev/walkthrough.js`, **three runs in a row.** An earlier round had a test that failed one run in three.
  - `node tools/pages-check.js games/customs-house` prints `pages ok`.
  - `node tools/cdp-smoke.js games/customs-house/index.html` prints `smoke ok`.
  - Look at the phone screenshots yourself. One-shot headless screenshots can freeze animation, so use the walkthrough's shots.
- `grep -rl "Trump" games/customs-house --exclude-dir=art-src --exclude-dir=assets` prints nothing.
- `git status --short` shows only Customs House files staged.

**Commit messages** end with the attribution lines the session gives you.

## Merging test files

Tasks that run in parallel write their tests to a standalone file (`dev/content3-check.js`, `dev/pic-check.js`, `dev/content4-check.js`). After checking the task, the orchestrator pastes those `test(...)` lines into `dev/check.js` above the `// ---- run ----` marker, under a comment naming the task. It skips any `require` or helper lines that `check.js` already has, deletes the standalone file, and runs `check.js`. This mechanical merge is the one edit the orchestrator makes itself.

Stage 1 Task 3 also needs one older test updated (`content2: chapters` names `takingAway`). The Task 3 agent will say exactly what to change. Have that agent, or a short follow-up to it, make the edit after the merge.

## Done when (each stage)

- All tests pass.
- Both walkthroughs pass, and the phone one passes three runs in a row.
- The screenshots look right to you.
- The branch is pushed.
- Josh has:
  - a short summary
  - the screenshot paths
  - what still looks weak
  - the PR link, or the "merge #25 first" note
  - the actual cost

## Things Josh has already decided (do not re-ask)

- **Fictional countries only.** KITE (kite-model.org) was inspiration only. None of its code (GPL-3) or data is used.
- **Line charts over time are cut** in favor of the three pictures. If Josh asks for a view over time, the planned answer is a row of small year-by-year pictures in the full report.
- **Five chapters plus Your Plan.** The ripple lives in chapters 1 and 2, and the home-factory trade-off lives in chapter 3.
- **The treasury choice is Rebate or Keep.**
- **Outcomes the model fixes are disclosed** in "How we checked".
- **The whole-economy number is shown as "counted directly" plus "assumed slowdown".** The slowdown factor (`DRAG`) is the planner's own assumption, tuned to published ranges, and the game says so. Do not present it as measured.
- **New or replaced images are fine.**
