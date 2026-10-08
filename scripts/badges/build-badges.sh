#!/usr/bin/env bash
# Rebuilds the badge textures used by the /badges page.
#
# Usage:
#   scripts/badges/build-badges.sh --microsoft <photo> --cern-front <photo> --cern-back <photo> \
#     --eth-front <scan> --eth-back <photo>
#
#   --microsoft    photo with the Microsoft badge on the right (IMG_1717.HEIC, CERN badge on the left)
#   --cern-front   close-up of the CERN badge (IMG_0952.HEIC)
#   --cern-back    back of the CERN badge, with the student sticker (IMG_0950.HEIC)
#   --eth-front    scan of the ETH Legi, already cropped to the card (IMG_1235.JPG)
#   --eth-back     back of the ETH Legi (IMG_0958.HEIC)
#
# Textures are the real cards: flattened, color-corrected and stripped of all metadata (including GPS).
# Identifiers are covered: the Microsoft employee number; the CERN card number, barcodes, login and
# emergency phone number; the ETH date of birth, student and library numbers and barcode (plus the
# scanner app's watermark and some glare and dirt). The signature on the ETH back stays.
#
# The Microsoft back is recreated because the photo of it is blurry; its card serial and HID markings are
# intentionally left out. It uses Open Sans (SIL OFL), a close match for Segoe UI by the same designer,
# downloaded from Google Fonts unless FONT_REGULAR and FONT_SEMIBOLD point to local TTF files.
# Finally the lanyard prints and the big logos behind the badges are built with scripts/badges/build-lanyards.sh
# and build-backdrop.sh (which needs potrace).
set -euo pipefail

usage() {
	sed -n '2,23p' "$0" >&2
	exit 1
}

microsoft="" cern_front="" cern_back="" eth_front="" eth_back=""
while (($# > 0)); do
	(($# >= 2)) || usage
	case $1 in
		--microsoft) microsoft=$2 ;;
		--cern-front) cern_front=$2 ;;
		--cern-back) cern_back=$2 ;;
		--eth-front) eth_front=$2 ;;
		--eth-back) eth_back=$2 ;;
		*) usage ;;
	esac
	shift 2
done
for photo in "$microsoft" "$cern_front" "$cern_back" "$eth_front" "$eth_back"; do
	[[ -n $photo ]] || usage
	if [[ ! -f $photo ]]; then
		echo "Not found: $photo" >&2
		exit 1
	fi
done

root=$(cd "$(dirname "$0")/../.." && pwd)
process="$root/scripts/badges/process-badge-photo.sh"
out="$root/public/badges"
mkdir -p "$out"

# Corners were fitted to the card edges (inset 3px); all other areas are in texture pixels. WHITE lists
# bare card around the print, BLACK the darkest ink (see process-badge-photo.sh).

# Microsoft badge on the right of a 3024x4032 photo of both badges. Patch: employee number.
WHITE=300x60+100+1540 "$process" "$microsoft" "$out/microsoft-front.webp" \
	"1627.0,939.4 2874.3,937.7 2883.1,2937.7 1616.7,2926.5" \
	"66x250+940+290"

# CERN front, lit unevenly with glare at the top. Patches: card number, then the barcode and its number.
WHITE="64x570+448+40 190x90+322+482 1000x28+12+642 1000x150+12+770 1000x120+12+996 1000x120+12+1186 \
560x180+450+1318 430x70+450+1540 56x280+8+1320 940x32+40+8 26x580+994+40 22x200+6+470 390x26+30+557 \
150x70+855+922 50x70+10+922 380x22+70+1590" \
BLACK="160x60+40+70 160x60+40+390 300x160+600+70 380x150+570+460 280x44+30+508 390x46+30+590 \
880x26+60+712 770x60+66+930 880x26+60+1142 360x170+80+1340 50x40+912+1518" \
	"$process" "$cern_front" "$out/cern-front.webp" \
	"499.3,167.7 2608.3,199.7 2621.2,3595.2 433.7,3617.1" \
	"310x62+20+500" \
	"410x278+50+1320"

# CERN back; its text runs along the card. Patches, with the sticker's texture: the sticker's barcode and
# login, then the emergency number (faint under the sticker, then printed below it, and a corner of it).
WHITE="1000x130+12+10 64x1450+10+150 90x1340+922+150 740x60+12+1545" \
BLACK="40x240+90+160 40x300+90+600 40x250+90+1200 60x300+242+700 200x200+490+760 200x200+490+1040 \
36x400+873+1050 60x110+775+1410 32x70+224+152" \
	"$process" "$cern_back" "$out/cern-back.webp" \
	"402.8,100.3 2551.3,113.5 2544.8,3573.2 358.3,3571.2" \
	"280x566+470+700~170x380+650+310" \
	"90x438+765+940~90x380+660+310" \
	"80x150+765+1392~80x150+922+600" \
	"50x50+798+1346~50x50+930+900"

# The Legi scan is already cropped to the card. Patches: date of birth, glare, then the study program,
# student number and scanner watermark (which overlap, so they are cleared together).
WHITE=600x14+60+846 "$process" "$eth_front" "$out/eth-front.webp" full \
	"355x85+470+595@105,595" \
	"260x200+805+345@540,345" \
	"855x130+50+865"

# ETH back. Patches: dirt at the band's edge, then the barcode with its captions (library and student
# number) and more dirt, then the library number's label in the band.
WHITE="1360x22+122+268 470x150+1005+300 440x16+10+676 60x130+8+700 170x120+218+700 110x250+1492+690 \
900x26+400+976 150x120+230+880" \
BLACK="200x150+100+60 200x150+700+60 200x150+1300+60 300x60+200+520 300x60+800+520 130x150+72+860 \
400x150+520+720 400x150+1050+720" \
	"$process" "$eth_back" "$out/eth-back.webp" \
	"161.1,168.7 3670.4,209.3 3678.5,2379.3 192.1,2471.6" \
	"140x40+700+664@450,664" \
	"1110x285+380+692" \
	"250x110+1010+492@1268,492"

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

# Lanyard prints and the big backdrop logos, which take the CERN and ETH logos from the textures above.
FONT_SEMIBOLD="$font_semibold" "$root/scripts/badges/build-lanyards.sh"
"$root/scripts/badges/build-backdrop.sh"
