# A Patch of Sky: blog post kit

Four small toys, one per idea, embedded the way the pricing post's lemonade toys are (`figure.game`, a 720px-tall iframe, a poster and a keys caption). Facts and caveats for the writing are in [patch-of-sky-facts.md](patch-of-sky-facts.md).

## Build

```sh
node tools/pack.js patch-of-sky                 # needs the game committed: pack.js copies tracked files only
games/patch-of-sky/dev/make-posters.sh          # needs a connection: shoots each toy at 1280x720
```

The commands produce:

- `dist/patch-of-sky.zip` (everything)
- one zip per toy (below)
- `dist/posters/poster-<toy>-dark.jpg` and `-light.jpg`

The sky is dark in both colour schemes, so each pair holds the same picture.

Each toy's copy has its mode baked in (`<html data-mode="...">`), so the iframe needs no URL parameters. Inside an iframe the "Back to games" link is hidden anyway.

## The toys

| # | Section | Toy (zip / upload folder) | What it shows | Caption keys |
|---|---|---|---|---|
| 1 | A tiny piece of sky | `patch-of-sky-1-how-small` | The night sky, Roman's box and the Moon to scale. Then full Moons fill the sky around the patch (about 200,000 to cover it all). Then the whole sky as a map cut into about 70,000 patches, with Roman's lit gold under a magnifier | `Enter` next · tap the map to look closer |
| 2 | What's in it | `patch-of-sky-2-zoom-in` | Roman's full picture to zoom into. Readouts in plain words: galaxies in view, stars in them, the width in full Moons, and Milky Ways side by side | `+` `−` zoom · arrows move · scroll or pinch |
| 3 | Old light | `patch-of-sky-3-old-light` | A five-stop tour: a star whose light left around 1870, a cluster galaxy (800 million years), a cluster far behind (4.5 billion), a gravitational lens (9.2 billion), a quasar (11.4 billion). A timeline runs back to the Big Bang; each stop is a dot on it that flies there when tapped. Between stops the camera swoops out to the whole picture and dives in, deeper the older the light, while the age readout ticks. Then about 900 labelled objects to tap | `Enter` next stop · tap a ring |
| 4 | Is anyone out there? | `patch-of-sky-4-anyone-out-there` | The odds chain: measured steps, then your guesses, ending in civilizations that ever reached space, in this patch and across the sky | `←` `→` change the odds · `Enter` next |

Upload paths, matching the pricing post: `/wp-content/uploads/toys/<toy>/v1/index.html`.

The full version (`patch-of-sky`) runs everything in one flow, with a "Show me around" button and deep links: `#star`, `#galaxy`, `#far-cluster`, `#lens`, `#quasar`. It's good for an "Open the whole thing ↗" link at the end.

## Credit line for the post

Image: NASA, Caltech/IPAC, STScI. Labels from the NASA/IPAC Extragalactic Database (NED) and ESA/Gaia/DPAC. Each toy also has an "About & sources" panel with the full acknowledgements and how each number was estimated.

## Things to know

- The picture streams from STScI's image server. If it's down, the toys say so, link to NASA's page and offer a retry.
- Toy 1 hardly needs the image (it's mostly the sky and Moons), so it's the safest one to put first.
