# Calibration prototype (reference only)

These files tuned the numbers in `STAGE-1.md` and `STAGE-2.md` on 2026-12-02. They are not game code.

- `proto-sim.js`: the real `games/customs-house/sim.js` with the Stage 1 model changes patched in:
  - `norm` (base and extra rates)
  - `exemptParts`
  - electronics learning
  - the economy layer
  - `pricePerJob`
  
  Its new constants sit in a local `E` object. In the game they belong in `params.js`, each with a source comment. With this file in place of `sim.js`, the 59 existing tests still pass unchanged.
- `proto-run.js` and `proto-run-output.txt`: the chapter scenarios (broad tariffs, clothing, steel, electronics unlock paths, Letting Go).
- `proto-votes.js` and `proto-votes-output.txt`: the inputs for the Vote and the ledger, for six sample 8-year plans.

The scripts use absolute paths from the day they were written, so they will not run as they are. Treat them as a record of what was measured, and use `proto-sim.js` as the reference to port from.
