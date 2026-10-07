#!/usr/bin/env bash
# Rebuilds the badge textures used by the /badges page.
#
# Usage:
#   scripts/badges/build-badges.sh <cern-and-microsoft-photo.heic> <eth-legi-scan.jpg>
#
# Fronts are the real cards: flattened, color-corrected and stripped of all metadata (including GPS).
# Identifiers are covered: the Microsoft employee number, the CERN card number and barcode, and the
# ETH date of birth and student number (plus the scanner app's watermark and a glare spot).
#
# The Microsoft back is recreated because the photo of it is blurry; its card serial and HID markings are
# intentionally left out. CERN and ETH backs are generated at runtime from src/content/badges.ts.
#
# The back uses Open Sans (SIL OFL), a close match for Segoe UI by the same designer. It is downloaded
# from Google Fonts unless FONT_REGULAR and FONT_SEMIBOLD point to local TTF files.
set -euo pipefail

if [[ $# -ne 2 ]]; then
	sed -n '2,15p' "$0" >&2
	exit 1
fi

root=$(cd "$(dirname "$0")/../.." && pwd)
process="$root/scripts/badges/process-badge-photo.sh"
out="$root/public/badges"
mkdir -p "$out"

# Both cards are in one 3024x4032 photo (CERN left, Microsoft right). Corners were fitted to the card
# edges and inset 3px; redactions are in texture pixels. CERN: card number, barcode, a pen mark.
WHITE=300x60+20+800 "$process" "$1" "$out/cern-front.webp" \
	"220.1,910.3 1473.5,928.8 1454.4,2914.8 193.4,2908.4" \
	"310x62+20+500" \
	"410x278+50+1320" \
	"110x30+178+1594"

WHITE=300x60+100+1540 "$process" "$1" "$out/microsoft-front.webp" \
	"1627.0,939.4 2874.3,937.7 2883.1,2937.7 1616.7,2926.5" \
	"66x250+940+290"

# The Legi scan is already cropped to the card. Patches: date of birth, glare, then the study program,
# student number and scanner watermark (which overlap, so they are cleared together).
WHITE=600x14+60+846 "$process" "$2" "$out/eth-front.webp" full \
	"355x85+470+595@105,595" \
	"260x200+805+345@540,345" \
	"855x130+50+865"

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
