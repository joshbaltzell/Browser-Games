# Browser Games

A growing arcade of tiny, **dependency-free** browser games. No frameworks, no
build step, no `node_modules` — just plain HTML, CSS, and Canvas (plus WebGL
for the Tank Yard games). One exception: Gyms of War (games/gyms-of-war) is written in games/gyms-of-war/src and bundled with esbuild. The built game.js is committed, so it still opens by double-click. Open the landing page and play.

## Play

**Play online:** https://joshbaltzell.github.io/Browser-Games/ (desktop or
phone, nothing to install).

To run it locally, use a static server (recommended):

```bash
# from the repo root
python3 -m http.server 8000
# then open http://localhost:8000/
```

> Every game is self-contained and also runs by opening its `index.html`
> directly (`file://`) — no server required. The static server above is just
> the easy way to browse the whole collection from the hub.

The landing page (`index.html`) lists every game as a card. Click one to play.

## Games

### Arcade and action

| Game | Description |
| --- | --- |
| **[Neon Swarm](games/neon-swarm/)** | A survival auto-shooter. Move to dodge, auto-fire at the swarm, collect XP, and stack upgrades on every level-up. How long can you last? |
| **[Void Breaker](games/void-breaker/)** | A Newtonian take on Asteroids — drift, thrust, and blast procedurally generated rocks and UFOs with combo multipliers and particle explosions. |
| **[Neon Gauntlet](games/neon-gauntlet/)** | A room-by-room neon dungeon crawler. Clear rooms, fight six enemy archetypes, and build your skill tree one level at a time. |
| **[Switchback](games/switchback/)** | A one-button runner. A droplet rolls forever forward; flip gravity to arc between floor and ceiling and bank off the bulges to keep your speed. |
| **[Tank Yard Fable](games/tank-yard-fable/)** | A 3D toon-shaded tank survival game: drive a slow, sturdy tank, aim the turret, and outlast an endless stream of enemy tanks. |
| **[Gyms of War: No Pain, No Cancel](games/gyms-of-war/)** | Aliens took over your gym and won't let you cancel. Go cancel in person. A third-person cover shooter through three arenas, from the Check-in Turnstiles to the Cancellation Manager at the Cancellation Desk. Mouse and keyboard or gamepad. |

### Puzzle and word

| Game | Description |
| --- | --- |
| **[Knit One](games/knit-one/)** | You are the yarn. Lay it around the posts, tie a real knot, then drop the ball and see if it holds. |
| **[Notary of the Damned](games/notary-of-the-damned/)** | The underworld's paperwork clerk: check each ghost's dossier against a shifting rulebook and stamp APPROVED or DENIED. |
| **[Last Words](games/last-words/)** | Chain word cards into a sentence and it happens, literally. Each page deals 12 fresh random words. Careful: the last noun takes the blow. |
| **[Look Alive](games/look-alive/)** | *Prototype.* A colony of tiny aliens finds a crowd of microbes and takes it for a city. Build one disguised cell that survives the acid, grows without taking over, and passes for a local, across ten dishes. WebGL2 dish with a 2D fallback. |

### Stealth

| Game | Description |
| --- | --- |

### Board games

| Game | Description |
| --- | --- |
| **[Tic-Tac-Toe Infinity](games/crazy-tic-tac-toe/)** | Tic-tac-toe on mega grids, infinite voids, nested dimensions, or with gravity, against an AI. |
| **[Neon Four](games/neon-four/)** | A neon Connect Four. |

### Music

| Game | Description |
| --- | --- |
| **[Beat Drop](games/drop-machine/)** | *Draft.* Build a ball-drop machine that plays music: a 16-step dropper releases balls on the beat, and bars, drum skins and beat-locked springs play notes in key. Copy pits to make rounds, add floors for deeper machines. |
| **[Jam Tunnel](games/jam-tunnel/)** | *Draft.* Fly through your song in a WebGL tunnel. Pick a genre (southern rock, trap, pop, classic hip hop, country), then add drums, bass, melody and chords from three suggested parts that music theory says fit together, and turn the loop into a full song. |

### Simulation

| Game | Description |
| --- | --- |
| **[All in Favor](games/all-in-favor/street/)** | A paper pop-up town where 48 neighbors earn, spend, raise kids and sleep. Run the council through ten chapters: start, change or end programs such as childcare, rent caps and evening classes, then compare the results with other choices and with real policies. |
| **[All in Favor: Four Saturdays](games/all-in-favor/)** | *Earlier prototype.* Meet the neighbors at Dot’s Diner, vote on how to spend Alderbank’s $960 and follow one resident through October. Try another vote to compare shifts, wages and family routines. |
| **[All in Favor: Market Street](games/all-in-favor/market.html)** | *Earlier prototype.* Meet eight households and follow their money through two shops and a landlord’s accounts. Revisit the town budget after two Saturdays, then compare October with another run. |

### Idle

| Game | Description |
| --- | --- |
| **[Don't Ask Again](games/dont-ask-again/)** | A satirical idle game about vibe coding: approve everything the AI proposes without reading it, then automate the approving. Available in English, Spanish, and Portuguese. |

### Simulation

| Game | Description |
| --- | --- |
| **[EcomSimulator](games/ecom-simulator/)** | Run an online store from 1994, dial-up and all: pick what to sell, set your prices, buy ads and improve your site while real internet history happens around you. |

## Project structure

```
.
├── index.html        # Games hub / launcher (with starfield background)
├── hub.js            # Renders game cards from the GAMES array + starfield
├── styles.css        # Hub styling
├── docs/             # Design specs, plans and notes
├── tools/            # Helper scripts (pack.js builds the upload zips)
└── games/
    ├── kit/          # shared scripts some games load (kit.js, device-notice.js)
    └── <game>/       # one folder per game: index.html + game.js + style.css;
                      # some also have a dev/ folder of Node test or tuning scripts
```

## Uploading a game

Each game can be packed into one zip, with `index.html` at the top level:

```sh
node tools/pack.js                  # every game -> dist/<game>.zip
node tools/pack.js look-alive       # just one
node tools/pack.js --back https://joshbaltzell.com/games/   # point "Back to games" here
```

The zip holds only what players need. The script copies in any shared `kit/` files the
game uses and leaves out `dev/`, `test/`, `src/`, notes and other build files. By default it
hides the "Back to games" links. It checks that nothing in the zip points outside it.
Only files tracked by git are packed, so commit a new file before packing.
`dist/` is not committed.

## Adding a new game

1. Create a folder under `games/` (e.g. `games/my-game/`) with its own
   `index.html` and assets. Keep it self-contained.
2. Append one entry to the `GAMES` array in [`hub.js`](hub.js):

   ```js
   {
     title: "My Game",
     description: "A one-line pitch.",
     path: "games/my-game/index.html",
     tags: ["Puzzle"],
     accent: "#b388ff",
     art: `<svg viewBox="0 0 120 80">...</svg>`, // optional inline SVG
   }
   ```

That's it — the card grid renders itself from that list.
