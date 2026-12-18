#!/usr/bin/env bash
# Poster images for the blog embeds: 1280x720 JPGs, one per toy, shot from the packed copies.
#
#   node tools/pack.js patch-of-sky
#   games/patch-of-sky/dev/make-posters.sh            -> dist/posters/poster-<toy>-{dark,light}.jpg
#
# The blog picks -dark or -light by the reader's colour scheme. The sky is dark either way, so
# both are the same picture. Needs `omarchy agent look page` (headless Chrome) and ImageMagick,
# and a network connection: the picture streams from STScI. Posters aren't committed: upload them.
set -euo pipefail
cd "$(dirname "$0")/../../.."
DIST=dist
OUT=$DIST/posters
mkdir -p "$OUT"
LIFE_KEYS="+3000$(printf ' Enter +400%.0s' {1..9}) +3500"

shoot() { # toy, keys
  local dir=$DIST/$1
  [ -f "$dir/index.html" ] || { echo "missing $dir: run node tools/pack.js patch-of-sky first" >&2; exit 1; }
  local png
  png=$(mktemp --suffix .png)
  omarchy agent look page "file://$PWD/$dir/index.html" --keys "$2" --size 1280x720 --out "$png" | tail -1
  magick "$png" -strip -quality 82 "$OUT/poster-$1-dark.jpg"
  cp "$OUT/poster-$1-dark.jpg" "$OUT/poster-$1-light.jpg"
  rm -f "$png"
  echo "  $OUT/poster-$1-{dark,light}.jpg  $(du -k "$OUT/poster-$1-dark.jpg" | cut -f1) KB"
}

shoot patch-of-sky                    "+1500 Enter +2500"
shoot patch-of-sky-1-how-small        "+1500 Enter +900 Enter +6000"
shoot patch-of-sky-2-zoom-in          "+2500 Enter +900 = +900 = +4500"
shoot patch-of-sky-3-old-light        "+2000 Enter +3800 Enter +3800 Enter +5500"
shoot patch-of-sky-4-anyone-out-there "$LIFE_KEYS"
