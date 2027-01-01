# EcomSimulator

Run an online store from 1994 to 1999. Plain HTML, CSS and JavaScript: no build
step and no packages. Double-click `index.html` to play.

Converted in December 2026 from the React version in the separate EcomSimulator
repo. That repo is the reference for how a screen used to work.

## Files

| File | What it holds |
| --- | --- |
| `js/ui.js` | The small helper that draws screens. Read its top comment before editing a screen. |
| `js/data.js` | Products, news events, emails, newsgroup posts, and the numbers that set the balance. |
| `js/engine.js` | The simulation. Never touches the page. |
| `js/saves.js` | Save slots and backup files. |
| `js/store.js` | The current business, everything a player can do, and autosave. |
| `js/tutorial.js` | The first-weeks tutorial and the one-line hint on each screen. |
| `js/week.js` | The week playing out before each report. Turn it off under Reports > Play Out Each Week. |
| `js/panels.js`, `apps.js`, `dialogs.js`, `desktop.js` | The screens. |
| `style.css` | Class names start with their screen, such as `hud-` or `mail-`. The era themes come last on purpose. |

The scripts share one set of names, so every function and constant needs a unique
name. `index.html` loads them in the order they depend on each other.

## Rules worth knowing

- **Stock** is paid for once, when it is bought. Use `recordPurchase` for anything bought between weeks and `recordExpense` for weekly costs, so cash always matches the ledger.
- **Prices** change how many visitors buy (`getPriceEffect`). There is no cap on prices.
- **The market** grows each year (`MARKET_SIZE` in `data.js`). Fairly priced stores should reach the $10,000 month between 1996 and 1998.
- **Out of money** opens a window of ways out (`getWaysOut`). The game ends only when none are left or the player closes the store.
- **Real events** use real dates. Quotes and people are invented unless a source backs them, and invented ones never carry a real outlet's name.

## Saves

- Three slots in the browser's local storage. Each business saves itself after every change.
- **File > Save Backup File** downloads the same record. The main menu can load it on any computer.
- To save something new, add its name to `SAVED_FIELDS` in `saves.js`.
- If the same business is open in two tabs, the last tab to change something wins.

## Checks

    node --test games/ecom-simulator/dev/test/*.test.js

Add `#dev` to the address during a game to skip weeks or add cash.
