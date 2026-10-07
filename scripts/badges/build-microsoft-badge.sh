#!/usr/bin/env bash
# Rebuilds the Microsoft badge textures used by the /badges page.
#
# Usage:
#   scripts/badges/build-microsoft-badge.sh <front-photo.heic>
#
# The front is the real photo: perspective-corrected, color-graded, the employee number covered,
# and all metadata (including GPS) stripped. The back is recreated from scratch because the photo of
# it is blurry; its card serial and HID markings are intentionally left out.
#
# The back uses Open Sans (SIL OFL), a close match for Segoe UI by the same designer. It is downloaded
# from Google Fonts unless FONT_REGULAR and FONT_SEMIBOLD point to local TTF files.
set -euo pipefail

if [[ $# -ne 1 ]]; then
	sed -n '2,13p' "$0" >&2
	exit 1
fi

root=$(cd "$(dirname "$0")/../.." && pwd)
out="$root/public/badges"
mkdir -p "$out"

# Corners measured on IMG_0941 (3024x4032 after auto-orient), inset ~5px. The patch copies clean
# blue from the left of the vertical "Brancasi 6598838" label over the number, keeping the surname.
"$root/scripts/badges/process-badge-photo.sh" "$1" "$out/microsoft-front.webp" \
	"536.5,474.7 2501.5,491.3 2494.9,3609.4 528.8,3613.2" \
	"80x260+856+294@936,294"

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

font_regular=${FONT_REGULAR:-}
font_semibold=${FONT_SEMIBOLD:-}
if [[ -z $font_regular || -z $font_semibold ]]; then
	# Google Fonts serves static TrueType files to non-browser user agents.
	css=$(curl -fsSL "https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600")
	urls=($(grep -o 'https://fonts.gstatic.com[^)]*\.ttf' <<< "$css"))
	curl -fsSL -o "$tmp/regular.ttf" "${urls[0]}"
	curl -fsSL -o "$tmp/semibold.ttf" "${urls[1]}"
	font_regular="$tmp/regular.ttf"
	font_semibold="$tmp/semibold.ttf"
fi

# Layout measured on the real card: 10.8% left margin, baselines at 20.6% / 29.7% / +5.3% per line.
magick -size 1024x1624 xc:'#EFF1EE' -seed 7 -attenuate 0.12 +noise Gaussian -blur 0x0.6 \
	\( -size 1024x1624 radial-gradient:'#FFFFFF'-'#E6E7E4' \) -compose Multiply -composite -compose Over \
	-density 72 -font "$font_regular" -pointsize 66 -fill '#3B3B3B' -annotate +111+334 'Our mission' \
	-font "$font_semibold" -fill '#161616' \
	-annotate +111+482 'Empower every person' \
	-annotate +111+567 'and every organization' \
	-annotate +111+653 'on the planet to' \
	-annotate +111+738 'achieve more.' \
	-strip -quality 90 -define webp:method=6 "$out/microsoft-back.webp"

echo "Wrote $out/microsoft-back.webp"
