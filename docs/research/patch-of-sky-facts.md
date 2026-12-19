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
| A little over one Moon tall | 38′ ÷ 31′ ≈ 1.2 (1.23) | Same | Two Moons side by side (62′) are a little wider than the picture (56′); the hero still shows them overlapping its edges slightly |
| Printed at 300 pixels per inch | about **2.6 m (8½ ft) wide** | 31,000 px ÷ 300 = 103 in = 2.62 m = 8.6 ft (21,000 px tall: 70 in, 1.78 m, about 5 ft 10 in) | |
| How far north you can see it | it never rises for anyone north of about **37°N** | A star at declination δ (here −52.6°) clears the horizon only south of latitude 90° − 52.6° = 37.4°N | That is the geometric limit, where it just grazes the southern horizon. In practice you need to be well south of that to see it clear of haze and trees: southern US and Europe barely; the southern hemisphere easily. |

## How small is the patch? (toy 1)

| Fact | Value | Working |
|---|---|---|
| Whole sky | 41,253 square degrees | 4π steradians |
| Roman's patch | about 0.59 square degrees | 56′ × 38′ |
| Patches to cover the sky | **about 70,000** | 41,253 ÷ 0.59 |
| Full Moon | about 0.21 square degrees | π × (31′ ÷ 2)² |
| Full Moons to cover the sky | **about 200,000** | 41,253 ÷ 0.21 (by area; Moons packed in a honeycomb leave gaps, so a real tiling needs a few more) |
| Moons' worth of sky in the patch | about 3 (2.8) | 0.59 ÷ 0.21 |
| Galaxies in the whole sky, at this depth | **about 20 billion** (21 billion) | 300,000 per patch × 70,000 patches | Assumes every patch is as full as this one. The Milky Way's own dust and stars hide galaxies behind its band (the "zone of avoidance"), so treat it as an upper-end round figure for a picture this deep. |
| Moons in the pulled-back view (toy 1) | about 30,000 in a 972×720 embed (25,000 at 1280×720; 17,000 on a phone) | The sky in view, from the horizon up to the top edge (altitude h) and about 120° across (a): a × sin h square radians ÷ 0.21 square degrees, less the patch's own 3 | Changes with the frame's shape; the toy works it out live |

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

More about the quasar (redshift 3.05), worked out in the same flat ΛCDM model (H0 = 70 km/s/Mpc, Ωm = 0.3, ΩΛ = 0.7, radiation ignored), by numerical integration (scipy `quad`):

| Fact | Value | Working | Caveats |
|---|---|---|---|
| Light-travel time | 11.39 billion years | t_H ∫₀^z dz′ / ((1+z′) E(z′)), t_H = 977.8 / H0 Gyr = 13.97 Gyr, E(z) = √(Ωm(1+z)³ + ΩΛ) | Matches the 11.4 the toy shows |
| Where the quasar is **now** (comoving distance) | **about 21 billion light-years** (6,403 Mpc = 20.9 billion ly) | D_C = (c / H0) ∫₀^z dz′ / E(z′), c / H0 = 4,282.7 Mpc; 1 Mpc = 3.2616 million ly | "Now" means today's distance if you could lay rulers out across space at this moment. Nothing can travel it: space keeps stretching. |
| Its light had been travelling when the Sun formed | nearly **7 billion years** | 11.4 − 4.6 = 6.8 | The Sun's age (4.6 billion years) is from meteorite dating |
| The universe's age when the light left | **about 2 billion years**, less than a fifth of its present age | In the same model the universe is 13.47 billion years old, so 13.47 − 11.39 = 2.07 billion years (15% of its age) | Don't subtract from Planck's 13.8 (13.8 − 11.4 = 2.4): that mixes two cosmologies. "About 2 billion" is what the toy's quasar note says. "Less than a fifth" holds either way (15% or 17%). |

Checking the cluster and the far cluster in the same model: redshift 0.06 gives 0.80 billion years, and 0.44 gives 4.60 billion years (the toy says 4.5, from NED's catalogued redshift for that cluster).

**Cosmic calendar.** Squeeze 13.8 billion years into one 365-day year, Big Bang at midnight on 1 January, now at midnight at the end of 31 December. One day is 37.8 million years; one second is about 438 years.

| When the light left (or the event) | Billion years ago | Calendar date | Working |
|---|---|---|---|
| Quasar (stop 5) | 11.4 | **5 March**, late morning | 11.4 ÷ 13.8 × 365 = 301.5 days before the end of the year |
| Lens (stop 4) | 9.2 | **2 May**, afternoon | 243.3 days before |
| The Sun forms | 4.6 | **1 September**, morning | 121.7 days before |
| Far cluster (stop 3) | 4.5 | **3 September**, late evening | 119.0 days before |
| Cluster galaxy IC 1945 (stop 2) | 0.8 | **10 December**, evening | 21.2 days before |
| The star (stop 1) | 160 years | **0.37 seconds before midnight** on 31 December | 160 ÷ 13.8 billion × 365 × 86,400 s = 0.366 s |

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

Counting one star per second would take about 95 million years (3 quadrillion seconds ÷ 31.56 million seconds a year = 95.1 million years). Start counting then, and dinosaurs were alive: the non-avian dinosaurs died out about 66 million years ago, so a count that started 95 million years ago would have begun in the Cretaceous, with nearly 30 million years of dinosaurs still to come.

## Credits to carry into the post

- Image: NASA, Caltech/IPAC, STScI.
- "This research has made use of the NASA/IPAC Extragalactic Database (NED), which is funded by the National Aeronautics and Space Administration and operated by the California Institute of Technology."
- "This work has made use of data from the European Space Agency (ESA) mission Gaia, processed by the Gaia Data Processing and Analysis Consortium (DPAC)." Short form: ESA/Gaia/DPAC.
- Moon picture: NASA's Scientific Visualization Studio.
