#!/usr/bin/env bash
# Rebuilds app/fonts/caveat-700-subset.woff2 from Caveat's variable font (OFL, github.com/googlefonts/caveat).
# Needs: pip install fonttools brotli.  Usage: scripts/subset-font.sh path/to/Caveat[wght].ttf
set -euo pipefail
src="${1:?path to Caveat variable font}"
tmp="$(mktemp -d)"
fonttools varLib.instancer "$src" wght=700 -o "$tmp/caveat-700.ttf" -q
pyftsubset "$tmp/caveat-700.ttf" \
  --unicodes="U+0020-007E,U+00E1,U+00E9,U+00ED,U+00F3,U+00FA,U+00F1,U+2019,U+2191" \
  --layout-features='kern' --flavor=woff2 \
  --output-file="$(dirname "$0")/../app/fonts/caveat-700-subset.woff2"
rm -rf "$tmp"
