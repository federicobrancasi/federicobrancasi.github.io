#!/usr/bin/env bash
# Builds the lanyard print tiles for the /badges page.
#
# Usage:
#   scripts/badges/build-lanyards.sh
#
# build-badges.sh runs this last, because two logos come from the processed card textures:
#   public/badges/cern-front.webp   the white CERN logo, from the blue square
#   public/badges/eth-front.webp    the "ETH zürich" logo
#
# Writes to public/badges/:
#   lanyard-{cern,microsoft,eth}.webp
#       Each strap's woven fabric and print, from the D-ring up: the strap lying flat and read left to
#       right, with the strap's width as its height. It covers the whole strap, so it never repeats on
#       screen. It is plain up to the top of the buckle, like the short piece of a real lanyard, and the
#       first print is sized and centered to show whole above the buckle.
#   lanyard-weave.webp
#       Grayscale relief of the ribs woven across the strap, one strap width square, for lighting.
#       Its ribs line up with those in the prints, which are a whole number of ribs long.
#
# Fonts (SIL OFL) are downloaded from Google Fonts unless FONT_SERIF and FONT_SEMIBOLD point to local
# TTF files: Cinzel Medium for the CERN wordmark (classical Roman capitals, like the real strap) and
# Open Sans SemiBold for the Microsoft wordmark (a Segoe UI lookalike, as on the card back).
set -euo pipefail

if [[ $# -ne 0 ]]; then
	sed -n '2,24p' "$0" >&2
	exit 1
fi

root=$(cd "$(dirname "$0")/../.." && pwd)
out="$root/public/badges"

# The strap's width in tile pixels, the pitch of the ribs woven across it (16 ribs per width), and the
# length of a tile: 7 strap widths, more than a whole strap.
readonly strap=192 rib=12 length=1344
# On a hanging badge, the strap shows on screen from the buckle's top, 2.45 strap widths up from the D-ring,
# to the top edge, 4.26 (src/components/badges/dimensions.ts and BadgeWall.tsx). The first print is centered
# just below the middle of that, where the strap bends least, and at most `fit` long; the next one follows
# `pitch` further up.
readonly first=640 fit=300 pitch=460
readonly ink='#ECEDEF'

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# The Google Fonts CSS API serves static TrueType files to non-browser user agents.
download_font() {
	curl -fsSL "https://fonts.googleapis.com/css2?family=$1" | grep -o 'https://fonts.gstatic.com[^)]*\.ttf' | head -1 |
		xargs curl -fsSL -o "$2"
}
font_serif=${FONT_SERIF:-}
if [[ -z $font_serif ]]; then
	font_serif="$tmp/serif.ttf"
	download_font 'Cinzel:wght@500' "$font_serif"
fi
font_semibold=${FONT_SEMIBOLD:-}
if [[ -z $font_semibold ]]; then
	font_semibold="$tmp/semibold.ttf"
	download_font 'Open+Sans:wght@600' "$font_semibold"
fi

# Width of an image once scaled to a height.
scaled_width() {
	magick "$1" -resize "x$2" -format '%w' info:
}

# The largest height up to $2 at which an image of aspect ratio $1 (width/height, as "w/h") is at most `fit` long.
fit_height() {
	awk -v aspect="$1" -v preferred="$2" -v fit=$fit 'BEGIN { split(aspect, a, "/"); h = fit * a[2] / a[1]; printf "%d", (h < preferred ? h : preferred) }'
}

# White line art from a card texture: thresholded, then scratch specks removed (only white ones, so the
# letters' counters stay open) and scratches across strokes filled, with the edges kept soft.
logo_mask() {
	local source=$1 area=$2 threshold=$3 levels=$4 output=$5
	shift 5
	magick "$source" -crop "$area" +repage -colorspace Gray "$@" -write mpr:gray +delete \
		\( mpr:gray -threshold "$threshold" -write mpr:binary +delete \) \
		\( mpr:binary \( mpr:binary -define connected-components:area-threshold=120 \
			-define connected-components:mean-color=true -connected-components 8 \) \
			-compose Darken -composite -write mpr:clean +delete \) \
		\( mpr:clean -morphology Dilate Disk:2 \) \( mpr:gray -level "$levels" \) -compose Multiply -composite \
		\( mpr:clean -morphology Close Disk:2 -morphology Erode Disk:1 \) -compose Lighten -composite \
		-trim +repage -background "$ink" -alpha shape "$output"
}

# Text in the ink color, trimmed to its ink and rendered large for clean edges.
text_ink() {
	magick -background none -fill "$ink" -font "$1" -pointsize 400 "label:$2" -trim +repage "$3"
}

# Draws $tmp/print.png: each argument is "image:centerX:height", scaled to that height and centered on the
# strap at centerX.
draw_print() {
	local width=$1 item image center height
	shift
	# PNG32 keeps the canvas in color; a gray canvas would turn colored layers gray.
	magick -size "${width}x${strap}" xc:none "PNG32:$tmp/print.png"
	for item in "$@"; do
		IFS=: read -r image center height <<< "$item"
		magick "$image" -resize "x$height" "$tmp/layer.png"
		magick "$tmp/print.png" "$tmp/layer.png" \
			-geometry "+$((center - $(magick identify -format '%w' "$tmp/layer.png") / 2))+$(((strap - height) / 2))" \
			-compose Over -composite "PNG32:$tmp/print.png"
	done
}

# Fabric relief for a tile: rounded ribs across the strap with narrow grooves and slightly uneven heights,
# fine fiber noise, and edges that roll away. Seamless, since the noise is blurred around the tile's wrap.
relief() {
	local width=$1
	magick -size "${width}x${strap}" xc: -fx "pow(abs(cos(pi * i / $rib)), 0.6)" \
		\( -size "${width}x1" xc:gray50 -seed "$width" -attenuate 0.4 +noise Uniform -virtual-pixel tile -blur 0x2 \
			-scale "${width}x${strap}!" \) -compose Overlay -composite \
		\( -size "${width}x${strap}" xc:gray50 -seed $((width + 1)) -attenuate 0.3 +noise Gaussian -virtual-pixel tile \
			-blur 0x0.6 \) -compose Overlay -composite \
		\( -size "1x${strap}" xc: -fx "edge = min(j, h - 1 - j) / 14; edge >= 1 ? 1 : 0.35 + 0.65 * edge * edge * (3 - 2 * edge)" \
			-scale "${width}x${strap}!" \) -compose Multiply -composite \
		-colorspace Gray "$tmp/relief.png"
}

# Fabric in its color, shaded by the relief, with the print on top. The ink sits mostly on the ridges and is
# a touch soft, so the weave shows through it.
weave() {
	local width=$1 fabric=$2 output=$3
	relief "$width"
	magick -size "${width}x${strap}" "xc:$fabric" \( "$tmp/relief.png" -level -400%,100% \) -compose Multiply -composite \
		\( "$tmp/print.png" -alpha off \( "$tmp/relief.png" -level -560%,100% \) -compose Multiply -composite \
			\( "$tmp/print.png" -alpha extract -blur 0x0.6 \( "$tmp/relief.png" -level -450%,100% \) -compose Multiply -composite \) \
			-alpha off -compose CopyOpacity -composite \) \
		-compose Over -composite -strip -quality 90 -define webp:method=6 "$output"
	echo "Wrote $output (${width}x${strap})"
}

# CERN: deep blue, the wordmark alternating with the logo, as on the real strap.
logo_mask "$out/cern-front.webp" 404x399+31+58 52% 27%,78% "$tmp/cern-logo.png"
text_ink "$font_serif" CERN "$tmp/cern-text.png"
text_height=$(fit_height "$(magick identify -format '%w/%h' "$tmp/cern-text.png")" 80)
draw_print $length "$tmp/cern-text.png:$first:$text_height" "$tmp/cern-logo.png:$((first + pitch)):134"
weave $length '#163B85' "$out/lanyard-cern.webp"

# Microsoft: black, with the four-color logo and the wordmark spaced as in the official lockup.
unit=16
magick -size $((21 * unit))x$((21 * unit)) xc:none \
	-fill '#F25022' -draw "rectangle 0,0 $((10 * unit - 1)),$((10 * unit - 1))" \
	-fill '#7FBA00' -draw "rectangle $((11 * unit)),0 $((21 * unit - 1)),$((10 * unit - 1))" \
	-fill '#00A4EF' -draw "rectangle 0,$((11 * unit)) $((10 * unit - 1)),$((21 * unit - 1))" \
	-fill '#FFB900' -draw "rectangle $((11 * unit)),$((11 * unit)) $((21 * unit - 1)),$((21 * unit - 1))" \
	"$tmp/microsoft-logo.png"
text_ink "$font_semibold" Microsoft "$tmp/microsoft-text.png"
read -r text_aspect_width text_aspect_height <<< "$(magick identify -format '%w %h' "$tmp/microsoft-text.png")"
# Lockup length per unit of text height: logo 1.4, gap 0.45, then the wordmark.
text_height=$(fit_height "$(awk -v w="$text_aspect_width" -v h="$text_aspect_height" 'BEGIN { printf "%.4f/1", 1.85 + w / h }')" 58)
logo_height=$((text_height * 14 / 10)) gap=$((text_height * 45 / 100))
text_width=$(scaled_width "$tmp/microsoft-text.png" "$text_height")
lockup=$((logo_height + gap + text_width))
microsoft_lockup() {
	local start=$(($1 - lockup / 2))
	echo "$tmp/microsoft-logo.png:$((start + logo_height / 2)):$logo_height" \
		"$tmp/microsoft-text.png:$((start + logo_height + gap + text_width / 2)):$text_height"
}
draw_print $length $(microsoft_lockup $first) $(microsoft_lockup $((first + pitch)))
weave $length '#161616' "$out/lanyard-microsoft.webp"

# ETH: ETH blue with the white "ETH zürich" logo.
logo_mask "$out/eth-front.webp" 720x170+80+60 45% 15%,75% "$tmp/eth-logo.png" -negate
logo_height=$(fit_height "$(magick identify -format '%w/%h' "$tmp/eth-logo.png")" 76)
draw_print $length "$tmp/eth-logo.png:$first:$logo_height" "$tmp/eth-logo.png:$((first + pitch)):$logo_height"
weave $length '#215CAF' "$out/lanyard-eth.webp"

# Relief for lighting, one strap width square.
relief "$strap"
magick "$tmp/relief.png" -strip -quality 92 -define webp:method=6 "$out/lanyard-weave.webp"
echo "Wrote $out/lanyard-weave.webp (${strap}x${strap})"
