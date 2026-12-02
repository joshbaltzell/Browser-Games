# Customs House: how to run the build

Josh chose **subagent-driven** execution (2026-11-29). The orchestrator plans, checks and commits. Sonnet subagents write the code.

## Read first
- `PLAN.md` (this folder): the tasks, interfaces, exact formulas and tests.
- `docs/superpowers/specs/2026-11-29-customs-house-design.md`: the why, and what success looks like.
- `docs/research/2026-11-29-tariff-economics.md`: the facts the game text must match.
- `calibration/`: the throwaway prototype that tuned PARAMS. For reference only.

## Already done
- Art: 18 images in `games/customs-house/assets/` (web JPEGs plus `hub-card.jpg`). The sources are in the git-ignored `art-src/`. Do not regenerate them.
- The spec, plan, research and calibration are written but **not committed** yet.

## Branch and git
- Create the branch `customs-house` from `main`. Target `main` with the PR; never stack PRs.
- First commit, by the orchestrator: the spec, the research file, this plan folder and `games/customs-house/assets/`. Do **not** add unrelated untracked files that are already in the working tree (`docs/game-ideas/`, `docs/art-ref/`, Look Alive files).
- Subagents never run git. The orchestrator reviews each task, then commits it.
- Push the branch and open a PR at the end. Josh merges it.

## Agents and cost (keep it cheap)
| Step | Agent | Model | Notes |
|---|---|---|---|
| Task 1: model | general-purpose | **sonnet** | in parallel with Task 3 |
| Task 3: game text | general-purpose | **sonnet** | in parallel with Task 1; writes `dev/content-check.js` if `dev/check.js` doesn't exist yet. The orchestrator merges it |
| Task 2: flow + verdict | general-purpose | **sonnet** | after Task 1 |
| Task 4: screens + hub | general-purpose | **sonnet** | after Tasks 2 and 3; at most 2 screenshot rounds |
| Final review | general-purpose | **sonnet** | one review of the whole branch, at most one fix round |

- Always pass `model: "sonnet"` explicitly. Never use Fable. Escalate to Opus only if a Sonnet task reports BLOCKED twice.
- No per-task review agents. The orchestrator checks each task itself by running `node games/customs-house/dev/check.js` and reading the diff.
- No feel-tuning loops. Josh playtests and tunes afterwards.
- Expected cost is about **$12–20**. Tell Josh if it looks like it will go over $25.

## Brief each subagent with
- The task number and the exact files it may touch (from PLAN.md). Tell it to read `PLAN.md` (Global Constraints, Review Focus, its own task) and the spec.
- "Do not run git. Do not retune PARAMS or the verdict formulas. If a calibrated test fails after you've checked your code against the plan, stop and report it."
- "Report honestly what still looks weak."
- Task 4 additionally: "Open your phone screenshots yourself before reporting."

## Orchestrator checks before each commit
- `node games/customs-house/dev/check.js` passes, with the expected test count from PLAN.md.
- Task 4 and the end of the build:
  - the walkthrough passes at desktop and phone size (the commands are in PLAN.md, Task 4 Step 5)
  - `node tools/pages-check.js games/customs-house` reports no problems
  - `node tools/cdp-smoke.js games/customs-house/index.html` passes
  - look at the screenshots yourself
- Grep the game files for "Trump". It must not appear anywhere.

## Done when
All tests pass, the walkthrough passes on phone and desktop, the hub card shows, the PR is open, and Josh has a short summary with screenshots and the actual cost.
