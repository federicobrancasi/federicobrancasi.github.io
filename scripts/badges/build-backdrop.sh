#!/usr/bin/env bash
# Builds the big logos behind the badges on the /badges page, one per organization: the page shows one at a time,
# big, in a room of its brand color (see backdrop in src/content/badges.ts).
#
# Usage:
#   scripts/badges/build-backdrop.sh
#
# The logos are the organizations' official SVG files, downloaded from their websites (download_logo in
# logos.sh), with their shapes as they are: only the XML prolog, comments and editor attributes go, and each is
# cropped to its drawing, so it fills the size it's given on the page.
#
# Writes to public/badges/:
#   logo-microsoft.svg   the four squares, in their colors (the logo without its wordmark)
#   logo-cern.svg        the CERN logo, in CERN blue
#   logo-eth.svg         the "ETH zürich" logo, in black
# The page shows a logo in its own colors, or colors it per room with a CSS mask.
set -euo pipefail

if [[ $# -ne 0 ]]; then
	sed -n '2,16p' "$0" >&2
	exit 1
fi

root=$(cd "$(dirname "$0")/../.." && pwd)
out="$root/public/badges"

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# shellcheck source=scripts/badges/logos.sh
source "$root/scripts/badges/logos.sh"

# A downloaded SVG on one line, without comments (line breaks and tabs only separate numbers in path data).
flatten() {
	tr -s '\r\n\t' '   ' < "$1" | sed -E 's/<!--([^-]|-[^-])*-->//g; s/> *</></g; s/ +/ /g'
}

# Writes an SVG with the given viewBox and shapes, sized like its viewBox: write_svg <output> <viewBox> <shapes>.
write_svg() {
	local output=$1 view_box=$2 shapes=$3 width height
	read -r _ _ width height <<< "$view_box"
	printf '<svg xmlns="http://www.w3.org/2000/svg" width="%s" height="%s" viewBox="%s">%s</svg>\n' \
		"$width" "$height" "$view_box" "$shapes" > "$output"
	echo "Wrote $output (viewBox $view_box, $(wc -c < "$output" | tr -d ' ') bytes)"
}

# Everything inside a downloaded logo's svg element.
shapes() {
	flatten "$1" | sed -E 's/^.*<svg[^>]*>//; s/<\/svg>.*$//; s/^ +//; s/ +$//'
}

# Each logo is cropped to its drawing's exact bounding box (getBBox in a browser), rounded out to 0.001 units.

# Microsoft: the four squares of the logo, which fill the first 23 units of the 108x24 lockup.
download_logo microsoft "$tmp/microsoft.svg"
write_svg "$out/logo-microsoft.svg" '0 0 23 23' "$(flatten "$tmp/microsoft.svg" | grep -oE '<rect [^>]*/>' | tr -d '\n')"

# CERN: the logo, inside a 283.465-unit square with a margin.
download_logo cern "$tmp/cern.svg"
write_svg "$out/logo-cern.svg" '1.417 2.995 280.628 277.474' "$(shapes "$tmp/cern.svg")"

# ETH: the logo, which fills its 120x20 viewBox.
download_logo eth "$tmp/eth.svg"
write_svg "$out/logo-eth.svg" '0 0 120 20' "$(shapes "$tmp/eth.svg")"
