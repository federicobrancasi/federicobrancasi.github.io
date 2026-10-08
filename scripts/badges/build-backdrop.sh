#!/usr/bin/env bash
# Builds the big logos behind the badges on the /badges page, one per organization: the page shows the newest
# badge's logo, big, in a room of its brand color (see backdrop in src/content/badges.ts).
#
# Usage:
#   scripts/badges/build-backdrop.sh
#
# Needs potrace (brew install potrace), which traces the CERN and ETH logos into vector paths. They come from the
# processed card textures, so build-badges.sh runs this at the end, like build-lanyards.sh.
#
# Writes to public/badges/:
#   backdrop-microsoft.svg   the four squares, in their colors
#   backdrop-cern.svg        the line-art logo, in black; the page colors it per room with a CSS mask
#   backdrop-eth.svg         the "ETH zürich" wordmark, in black, likewise
set -euo pipefail

if [[ $# -ne 0 ]]; then
	sed -n '2,15p' "$0" >&2
	exit 1
fi
if ! command -v potrace > /dev/null; then
	echo 'build-backdrop.sh needs potrace (brew install potrace)' >&2
	exit 1
fi

root=$(cd "$(dirname "$0")/../.." && pwd)
out="$root/public/badges"

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# shellcheck source=scripts/badges/logos.sh
source "$root/scripts/badges/logos.sh"

# A white-on-black logo mask as a bitmap for potrace (black on white), enlarged for smooth curves.
to_bitmap() {
	local mask=$1 bitmap=$2
	shift 2
	magick "$mask" -filter Lanczos -resize 400% "$@" -threshold 50% -negate -bordercolor white -border 8 "$bitmap"
}

# Traces a bitmap into an SVG holding the logo as a single black path: trace <bitmap> <output.svg> [potrace options].
trace() {
	local bitmap=$1 output=$2 svg width height
	shift 2
	potrace "$bitmap" --svg --flat --unit 1 "$@" -o "$tmp/trace.svg"
	svg=$(tr -s '\n ' '  ' < "$tmp/trace.svg")
	read -r width height <<< "$(sed -E 's/.*viewBox="0 0 ([0-9.]+) ([0-9.]+)".*/\1 \2/' <<< "$svg")"
	printf '<svg xmlns="http://www.w3.org/2000/svg" width="%g" height="%g" viewBox="0 0 %g %g"><path transform="translate(0 %g) scale(1 -1)" d="%s"/></svg>\n' \
		"$width" "$height" "$width" "$height" "$height" "$(sed -E 's/.*<path d="([^"]+)".*/\1/' <<< "$svg" | sed -E 's/ $//')" > "$output"
	echo "Wrote $output ($(printf '%gx%g' "$width" "$height"), $(wc -c < "$output" | tr -d ' ') bytes)"
}

# Microsoft: the four squares on a 21-unit grid, as in the official logo.
cat > "$out/backdrop-microsoft.svg" << 'SVG'
<svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 21 21"><rect width="10" height="10" fill="#F25022"/><rect x="11" width="10" height="10" fill="#7FBA00"/><rect y="11" width="10" height="10" fill="#00A4EF"/><rect x="11" y="11" width="10" height="10" fill="#FFB900"/></svg>
SVG
echo "Wrote $out/backdrop-microsoft.svg"

# CERN: the line-art logo, smoothed a little, since the card's print is slightly rough, and its lines thickened a
# touch so they hold up when drawn faintly.
cern_logo_mask "$out" "$tmp/cern.png"
to_bitmap "$tmp/cern.png" "$tmp/cern.pbm" -blur 0x3 -morphology Dilate Disk:3
trace "$tmp/cern.pbm" "$out/backdrop-cern.svg" --turdsize 900 --alphamax 1.25 --opttolerance 1

# ETH: the "ETH zürich" wordmark, with its sharp corners.
eth_logo_mask "$out" "$tmp/eth.png"
to_bitmap "$tmp/eth.png" "$tmp/eth.pbm"
trace "$tmp/eth.pbm" "$out/backdrop-eth.svg" --turdsize 600 --opttolerance 0.4
