#!/usr/bin/env bash
# Turns a photo or scan of an ID badge into a flat, privacy-safe card texture for the /badges page.
#
# Usage:
#   scripts/badges/process-badge-photo.sh <input> <output.webp> "<TLx,TLy TRx,TRy BRx,BRy BLx,BLy>" [patch ...]
#
#   input    Photo or scan of the card (HEIC, JPEG or PNG). HEIC is decoded with macOS `sips`.
#   corners  The card's four corners in the auto-oriented image, clockwise from the top-left, inset a few
#            pixels so no background bleeds in. Use "full" for scans already cropped to the card.
#            Portrait (1024x1624) or landscape (1624x1024) output is picked from the corners.
#   patch    Redaction applied after flattening, in output-texture pixels:
#              WxH+X+Y                   repaint an area from the colors around it (plain backgrounds)
#              WxH+srcX+srcY@dstX,dstY   copy a clean area from the same rows (textured backgrounds),
#                                        shifted so its brightness matches on the left and right
#            Both follow the lighting gradient of the photo instead of leaving a visible rectangle.
#
# Environment:
#   WHITE     "WxH+X+Y" area of the flattened card that should be neutral white; removes the color cast
#             of the lighting and matches the brightness of the other badges.
#
# The output is stripped of ALL metadata, because phone photos embed GPS coordinates.
set -euo pipefail

if [[ $# -lt 3 ]]; then
	sed -n '2,20p' "$0" >&2
	exit 1
fi

input=$1
output=$2
corners=$3
shift 3

readonly white_target=(238 239 236)

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

case "${input##*.}" in
	heic | HEIC | heif | HEIF) sips -s format png "$input" --out "$tmp/decoded.png" > /dev/null ;;
	*) magick "$input" "$tmp/decoded.png" ;;
esac

# Orientation must be applied before stripping, or the rotation tag is lost with the rest of the metadata.
magick "$tmp/decoded.png" -auto-orient -strip "$tmp/oriented.png"

if [[ $corners == full ]]; then
	read -r w h <<< "$(magick identify -format '%w %h' "$tmp/oriented.png")"
	corners="0,0 $w,0 $w,$h 0,$h"
fi
read -r -a points <<< "$corners"
if [[ ${#points[@]} -ne 4 ]]; then
	echo "Expected 4 corners, got ${#points[@]}" >&2
	exit 1
fi

size=$(awk -v tl="${points[0]}" -v tr="${points[1]}" -v br="${points[2]}" -v bl="${points[3]}" 'function d(a, b,  p, q) { split(a, p, ","); split(b, q, ","); return sqrt((p[1] - q[1]) ^ 2 + (p[2] - q[2]) ^ 2) }
	BEGIN { if (d(tl, tr) + d(bl, br) > d(tl, bl) + d(tr, br)) print "1624 1024"; else print "1024 1624" }')
read -r width height <<< "$size"

mapping="${points[0]} 0,0 ${points[1]} $width,0 ${points[2]} $width,$height ${points[3]} 0,$height"
magick "$tmp/oriented.png" -virtual-pixel edge -define "distort:viewport=${width}x${height}+0+0" \
	-distort Perspective "$mapping" +repage "$tmp/card.png"

if [[ -n ${WHITE:-} ]]; then
	read -r r g b <<< "$(magick "$tmp/card.png" -crop "$WHITE" +repage -format '%[fx:255*mean.r] %[fx:255*mean.g] %[fx:255*mean.b]' info:)"
	gains=$(awk -v r="$r" -v g="$g" -v b="$b" -v tr="${white_target[0]}" -v tg="${white_target[1]}" -v tb="${white_target[2]}" \
		'BEGIN { printf "%.4f 0 0 0 %.4f 0 0 0 %.4f", tr / r, tg / g, tb / b }')
	magick "$tmp/card.png" -color-matrix "$gains" "$tmp/card.png"
fi

read -r card_width card_height <<< "$(magick identify -format '%w %h' "$tmp/card.png")"

mean_rgb() {
	magick "$tmp/card.png" -crop "$1" +repage -format '%[fx:255*mean.r] %[fx:255*mean.g] %[fx:255*mean.b]' info:
}

# Smooth color for an area, interpolated (Shepard) from samples just outside its border.
repaint() {
	local x=$1 y=$2 w=$3 h=$4 margin=10 step=32 args="" px py
	local -a samples=()
	for ((px = x; px <= x + w; px += step)); do samples+=("$px $((y - margin))" "$px $((y + h + margin))"); done
	for ((py = y; py <= y + h; py += step)); do samples+=("$((x - margin)) $py" "$((x + w + margin)) $py"); done
	for sample in "${samples[@]}"; do
		read -r px py <<< "$sample"
		((px >= 4 && py >= 4 && px < card_width - 4 && py < card_height - 4)) || continue
		args+="$((px - x)),$((py - y)) rgb($(mean_rgb "7x7+$((px - 3))+$((py - 3))" | tr ' ' ',')) "
	done
	magick -size "${w}x${h}" xc: -sparse-color Shepards "$args" "$tmp/patch.png"
}

# Copy from the same rows elsewhere, plus a left-to-right offset so both side borders line up.
copy_rows() {
	local sx=$1 sy=$2 dx=$3 dy=$4 w=$5 h=$6 left right
	read -r -a target_left <<< "$(mean_rgb "8x${h}+$((dx - 10))+${dy}")"
	read -r -a target_right <<< "$(mean_rgb "8x${h}+$((dx + w + 2))+${dy}")"
	read -r -a source_left <<< "$(mean_rgb "8x${h}+$((sx - 10))+${sy}")"
	read -r -a source_right <<< "$(mean_rgb "8x${h}+$((sx + w + 2))+${sy}")"
	left=$(awk -v t="${target_left[*]}" -v s="${source_left[*]}" 'BEGIN { split(t, a); split(s, b); printf "rgb(%.2f,%.2f,%.2f)", 127.5 + a[1] - b[1], 127.5 + a[2] - b[2], 127.5 + a[3] - b[3] }')
	right=$(awk -v t="${target_right[*]}" -v s="${source_right[*]}" 'BEGIN { split(t, a); split(s, b); printf "rgb(%.2f,%.2f,%.2f)", 127.5 + a[1] - b[1], 127.5 + a[2] - b[2], 127.5 + a[3] - b[3] }')
	magick -size "${w}x${h}" -define gradient:direction=east "gradient:${left}-${right}" "$tmp/offset.png"
	magick "$tmp/card.png" -crop "${w}x${h}+${sx}+${sy}" +repage "$tmp/offset.png" \
		-compose Mathematics -define compose:args='0,1,1,-0.5' -composite "$tmp/patch.png"
}

for patch in "$@"; do
	if [[ $patch =~ ^([0-9]+)x([0-9]+)\+([0-9]+)\+([0-9]+)$ ]]; then
		w=${BASH_REMATCH[1]} h=${BASH_REMATCH[2]} dx=${BASH_REMATCH[3]} dy=${BASH_REMATCH[4]}
		repaint "$dx" "$dy" "$w" "$h"
	elif [[ $patch =~ ^([0-9]+)x([0-9]+)\+([0-9]+)\+([0-9]+)@([0-9]+),([0-9]+)$ ]]; then
		w=${BASH_REMATCH[1]} h=${BASH_REMATCH[2]} dx=${BASH_REMATCH[5]} dy=${BASH_REMATCH[6]}
		copy_rows "${BASH_REMATCH[3]}" "${BASH_REMATCH[4]}" "$dx" "$dy" "$w" "$h"
	else
		echo "Invalid patch '$patch', expected WxH+X+Y or WxH+srcX+srcY@dstX,dstY" >&2
		exit 1
	fi
	# Feathered mask; sides touching the image border stay solid so the edit reaches the edge.
	left=$((dx > 0 ? 6 : -10)) top=$((dy > 0 ? 6 : -10))
	right=$((dx + w < card_width ? w - 7 : w + 10)) bottom=$((dy + h < card_height ? h - 7 : h + 10))
	magick -size "${w}x${h}" xc:black -fill white -draw "rectangle $left,$top $right,$bottom" -blur 0x3 "$tmp/mask.png"
	magick "$tmp/patch.png" "$tmp/mask.png" -alpha off -compose CopyOpacity -composite "$tmp/patch.png"
	magick "$tmp/card.png" "$tmp/patch.png" -geometry "+${dx}+${dy}" -compose Over -composite "$tmp/card.png"
done

magick "$tmp/card.png" -strip -quality 90 -define webp:method=6 "$output"

if magick identify -verbose "$output" | grep -qi 'exif:'; then
	echo "Metadata survived in $output" >&2
	exit 1
fi

echo "Wrote $output (${width}x${height}, metadata stripped)"
