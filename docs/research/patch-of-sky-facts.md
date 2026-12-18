# A Patch of Sky: fact sheet

Every number the toys show, where it comes from, and what to be careful about when writing about it.
The game is in `games/patch-of-sky/`; the numbers live near the top of `game.js` and in `labels.js`.

## The picture

| Fact | Value | Source | Caveats |
|---|---|---|---|
| What it is | NASA's Nancy Grace Roman Space Telescope image of the galaxy cluster Abell 3128, in Horologium | [NASA asset page](https://science.nasa.gov/asset/roman/abell-3128/) | Credit line: **NASA, Caltech/IPAC, STScI** |
| Size | 31,000 × 21,000 pixels | STScI's Deep Zoom manifest | Streamed as tiles from `stsci-opo.org`; never stored in the repo |
| Where on the sky | RA 52.65°, Dec −52.59° (centre) | AVM sky coordinates embedded in NASA's JPEG | |
| Scale | 0.109 arcseconds per pixel | Same AVM coordinates (3.0211e-5° per pixel, Roman's native scale) | Checked against ESA Gaia star positions: median error about 11 pixels |
| Size on the sky | about **56 × 38 arcminutes** | Pixel count × scale | **NASA's caption says 64 × 46 arcminutes.** The coordinates in NASA's own file, checked against Gaia, say 56 × 38. We use 56 × 38. Worth a footnote, not a fight. |
| Two full Moons wide | 56′ ÷ 31′ ≈ 1.8 | Full Moon taken as 31 arcminutes | The Moon's size varies (about 29.3′ to 34.1′) as its distance changes |

## How small is the patch? (toy 1)

| Fact | Value | Working |
|---|---|---|
| Whole sky | 41,253 square degrees | 4π steradians |
| Roman's patch | about 0.59 square degrees | 56′ × 38′ |
| Patches to cover the sky | **about 70,000** | 41,253 ÷ 0.59 |
| Full Moon | about 0.21 square degrees | π × (31′ ÷ 2)² |
| Full Moons to cover the sky | **about 200,000** | 41,253 ÷ 0.21 (by area; Moons packed in a honeycomb leave gaps, so a real tiling needs a few more) |
| Moons' worth of sky in the patch | about 3 (2.8) | 0.59 ÷ 0.21 |

The whole-sky map is a Mollweide projection. It's equal-area, so every patch is the same size on it, but shapes near the edges are squashed. It's a map, not what the sky looks like from the ground.

## What's in it (toy 2)

| Fact | Value | Source | Caveats |
|---|---|---|---|
| Galaxies in the picture | **300,000** | NASA: "hundreds of thousands" | Our round number. Counts for a zoomed view are 300,000 × that view's share of the picture, as if galaxies were spread evenly. They aren't: the cluster's core is denser. |
| Stars per galaxy | 10 billion | A modest average | Real galaxies range from millions of stars (dwarfs) to trillions (giant ellipticals). The Milky Way has 100 to 400 billion. |
| Stars in the picture | about 3 quadrillion | 300,000 × 10 billion | Only as good as both guesses above |
| Distance to Abell 3128 | about 800 million light-years | Redshift about 0.06 | This is light-travel time (see below) |
| Light-years per pixel at the cluster | about 420 | 800 million ly × 0.109″ in radians | Only true at the cluster's distance. Background galaxies are much farther away. |
| Milky Way width | 100,000 light-years | Round figure for the disk | |
| Milky Ways across the whole picture | about 130 | 31,000 px × 420 ly ÷ 100,000 ly | Also only at the cluster's distance |

## Old light (toy 3)

"Light left X ago" is **light-travel time** (lookback time), worked out from redshift with a flat ΛCDM model (H0 = 70 km/s/Mpc, Ωm = 0.3). It is **not** how far away the object is now. Space has stretched while the light travelled, so the quasar's light left 11.4 billion years ago, but the quasar is now far more than 11.4 billion light-years away. If the post says "X light-years away" for anything beyond the cluster, it's wrong. Say "its light left X ago" or "we see it as it was X ago".

| Stop | Object | Light left | Source |
|---|---|---|---|
| 1 | Star (Gaia DR3 4735789824296104320) | about 160 years ago, around 1870 | ESA Gaia DR3 parallax. For Milky Way stars, light-years really are the distance. |
| 2 | IC 1945, a galaxy in Abell 3128 | about 800 million years ago | NED redshift. All cluster members are shown as 0.8 billion years: their redshifts differ a little because they move inside the cluster, not because of distance. |
| 3 | SPT-CL J0330-5228, a second cluster far behind | about 4.5 billion years ago | NED redshift (about 0.44). "Around when the Sun formed" (4.6 billion years ago). |
| 4 | DES J0330-5228 gravitational lens | about 9.2 billion years ago (the lensed galaxy) | NED |
| 5 | Quasar [MMK2007] J032956.24-522625.5 | about 11.4 billion years ago | NED redshift 3.05: the farthest catalogued object we found in the frame, not necessarily the farthest thing in it |
| | Age of the universe | 13.8 billion years | Planck |

Labels: about 900 objects from NED (galaxies, clusters, quasars, supernovae, the lens) and Gaia DR3 (stars brighter than magnitude 14 with good parallaxes), queried in a 0.62° circle around the picture's centre. Built by `games/patch-of-sky/dev/build-labels.py`, which documents both queries. "In front of" and "behind" the cluster are judged by redshift.

## How rare is life? (toy 4)

Counts are of civilizations that **ever** reached space in the patch, over all of history, not how many exist right now.

| Step | Value | Source | Caveats |
|---|---|---|---|
| Stars | 3 quadrillion | From above | |
| Planets | every star | Microlensing and Kepler results: on average, at least one planet per star in our galaxy | |
| Goldilocks planets | 1 in 5 | Kepler: about 22% of Sun-like stars have an Earth-size planet in the habitable zone (Petigura, Howard & Marcy 2013) | Estimates range from about 1 in 10 to 1 in 2. We apply it to every star, not just Sun-like ones. |
| Other homes | ×1, ×3 or ×10 | Our guess | Ocean moons like Europa and Enceladus are real; life there, or in gas-giant clouds, is speculation |
| Simple life, many cells, thinking animals, minds like ours, space travel | default 1 in 10 each, the reader picks | Nobody knows | There is no consensus value for any of these. Published guesses run from "almost certain" to 1 in 10 to the power of hundreds. |

Counting one star per second would take about 95 million years (3 quadrillion seconds).

## Credits to carry into the post

- Image: NASA, Caltech/IPAC, STScI.
- "This research has made use of the NASA/IPAC Extragalactic Database (NED), which is funded by the National Aeronautics and Space Administration and operated by the California Institute of Technology."
- "This work has made use of data from the European Space Agency (ESA) mission Gaia, processed by the Gaia Data Processing and Analysis Consortium (DPAC)." Short form: ESA/Gaia/DPAC.
- Moon picture: NASA's Scientific Visualization Studio.
