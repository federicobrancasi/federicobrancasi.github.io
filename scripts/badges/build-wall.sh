#!/usr/bin/env bash
# Builds the logo wall behind the badges on the /badges page: a step-and-repeat pattern of the Microsoft, CERN
# and ETH logos, like the backdrop at an event.
#
# Usage:
#   scripts/badges/build-wall.sh
#
# Needs potrace (brew install potrace), which traces the logos into vector paths. The CERN and ETH logos come
# from the processed card textures, so build-badges.sh runs this at the end, like build-lanyards.sh.
#
# Writes public/badges/wall-{microsoft,cern,eth}.svg: one tile of the pattern per organization, holding only its
# logos, in black. The page repeats them as masks, one layer per badge, so each organization's logos join the
# wall when its badge drops in. The tiles are the same size, and their logos interleave on a staggered grid
# where neighboring logos are always from different organizations.
#
# The Microsoft wordmark uses Open Sans SemiBold (SIL OFL), downloaded from Google Fonts unless FONT_SEMIBOLD
# points to a local TTF file.
set -euo pipefail

if [[ $# -ne 0 ]]; then
	sed -n '2,17p' "$0" >&2
	exit 1
fi
if ! command -v potrace > /dev/null; then
	echo 'build-wall.sh needs potrace (brew install potrace)' >&2
	exit 1
fi

root=$(cd "$(dirname "$0")/../.." && pwd)
out="$root/public/badges"

# Rows of logos `row` apart, `cell` apart along each row, every other row shifted by half a cell. A tile holds
# 3 cells by 2 rows; it is the size the page shows it at, in CSS pixels.
readonly cell=250 row=140
readonly tile_width=$((3 * cell)) tile_height=$((2 * row))
# Logo heights, in organization order, chosen so the three look about equally heavy; the thin-lined CERN
# logo needs to be much larger than the solid wordmarks.
readonly heights=(30 92 27)
readonly organizations=(microsoft cern eth)

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# shellcheck source=scripts/badges/logos.sh
source "$root/scripts/badges/logos.sh"

font_semibold=${FONT_SEMIBOLD:-}
if [[ -z $font_semibold ]]; then
	font_semibold="$tmp/semibold.ttf"
	download_font 'Open+Sans:wght@600' "$font_semibold"
fi

# A white-on-black logo mask as a bitmap for potrace (black on white), enlarged for smooth curves.
to_bitmap() {
	local mask=$1 bitmap=$2
	shift 2
	magick "$mask" -filter Lanczos -resize 400% "$@" -threshold 50% -negate -bordercolor white -border 8 "$bitmap"
}

# Traces a bitmap into "<aspect ratio> <symbol>", the symbol holding the logo as a single path:
# trace <bitmap> [potrace options].
trace() {
	local bitmap=$1 svg
	shift
	potrace "$bitmap" --svg --flat --unit 1 "$@" -o "$tmp/trace.svg"
	svg=$(tr -s '\n ' '  ' < "$tmp/trace.svg")
	read -r width height <<< "$(sed -E 's/.*viewBox="0 0 ([0-9.]+) ([0-9.]+)".*/\1 \2/' <<< "$svg")"
	awk -v w="$width" -v h="$height" 'BEGIN { printf "%.5f ", w / h }'
	printf '<symbol id="logo" viewBox="0 0 %g %g"><path transform="translate(0 %g) scale(1 -1)" d="%s"/></symbol>\n' \
		"$width" "$height" "$height" "$(sed -E 's/.*<path d="([^"]+)".*/\1/' <<< "$svg" | sed -E 's/ $//')"
}

# Microsoft: the four squares and the wordmark, spaced as in the official lockup (as on the lanyard).
magick -background white -fill black -font "$font_semibold" -pointsize 400 label:Microsoft -trim +repage "$tmp/text.png"
read -r text_width text_height <<< "$(magick identify -format '%w %h' "$tmp/text.png")"
unit=$(((text_height * 14 / 10 + 10) / 21)) gap=$((text_height * 45 / 100)) border=8
size=$((21 * unit))
magick -size $((size + gap + text_width + 2 * border))x$((size + 2 * border)) xc:white -fill black \
	-draw "rectangle $border,$border $((border + 10 * unit - 1)),$((border + 10 * unit - 1))" \
	-draw "rectangle $((border + 11 * unit)),$border $((border + size - 1)),$((border + 10 * unit - 1))" \
	-draw "rectangle $border,$((border + 11 * unit)) $((border + 10 * unit - 1)),$((border + size - 1))" \
	-draw "rectangle $((border + 11 * unit)),$((border + 11 * unit)) $((border + size - 1)),$((border + size - 1))" \
	"$tmp/text.png" -geometry "+$((border + size + gap))+$((border + (size - text_height) / 2))" -compose Over -composite \
	-threshold 50% "$tmp/microsoft.pbm"
trace "$tmp/microsoft.pbm" --opttolerance 0.3 > "$tmp/microsoft.symbol"

# CERN: the line-art logo, smoothed a little, since the card's print is slightly rough. Its lines are thickened
# a touch so they hold up small and faint.
cern_logo_mask "$out" "$tmp/cern.png"
to_bitmap "$tmp/cern.png" "$tmp/cern.pbm" -blur 0x3 -morphology Dilate Disk:3
trace "$tmp/cern.pbm" --turdsize 900 --alphamax 1.25 --opttolerance 1 > "$tmp/cern.symbol"

# ETH: the "ETH zürich" wordmark, with its sharp corners.
eth_logo_mask "$out" "$tmp/eth.png"
to_bitmap "$tmp/eth.png" "$tmp/eth.pbm"
trace "$tmp/eth.pbm" --turdsize 600 --opttolerance 0.4 > "$tmp/eth.symbol"

# Each organization's logos at their grid positions. Organization (column - row) mod 3 keeps every logo's six
# neighbors different, and repeats every 3 cells and 2 rows. Logos crossing the tile's side are drawn on both
# sides, so they join up where tiles meet.
for index in "${!organizations[@]}"; do
	name=${organizations[$index]}
	read -r aspect symbol < "$tmp/$name.symbol"
	output="$out/wall-$name.svg"
	{
		printf '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d"><defs>%s</defs>' \
			$tile_width $tile_height $tile_width $tile_height "$symbol"
		awk -v index_="$index" -v aspect="$aspect" -v height="${heights[$index]}" -v cell=$cell -v row=$row \
			-v tile=$tile_width 'BEGIN {
				width = height * aspect
				for (r = 0; r < 2; r++) {
					for (c = 0; c < 3; c++) {
						if ((c - r + 3) % 3 != index_) {
							continue
						}
						x = (c + 0.5 + 0.5 * r) * cell - width / 2
						y = (r + 0.5) * row - height / 2
						for (shift = -tile; shift <= tile; shift += tile) {
							if (x + shift < tile && x + shift + width > 0) {
								printf "<use href=\"#logo\" x=\"%.1f\" y=\"%.1f\" width=\"%.1f\" height=\"%d\"/>", x + shift, y, width, height
							}
						}
					}
				}
			}'
		printf '</svg>\n'
	} > "$output"
	echo "Wrote $output (${tile_width}x${tile_height}, $(wc -c < "$output" | tr -d ' ') bytes)"
done
