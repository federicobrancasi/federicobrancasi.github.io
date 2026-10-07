#!/usr/bin/env bash
# Turns a phone photo of an ID badge into a flat, privacy-safe card texture for the /badges page.
#
# Usage:
#   scripts/badges/process-badge-photo.sh <input> <output.webp> "<TLx,TLy TRx,TRy BRx,BRy BLx,BLy>" [patch ...]
#
#   input    Photo of the card (HEIC, JPEG or PNG). HEIC is decoded with macOS `sips`.
#   corners  The card's four corners in the auto-oriented photo, clockwise from the top-left.
#            Inset them a few pixels so no background bleeds into the texture edges.
#   patch    Optional redaction "WxH+srcX+srcY@dstX,dstY" in output-texture pixels: copies a clean
#            area of the card over sensitive content (employee numbers, card serials) with a feathered edge.
#
# Environment overrides for the color grade: LEVEL (default "1%,76%,1.06"), MODULATE (default "100,108,100").
#
# The output is 1024x1624 (ISO/IEC 7810 ID-1, portrait) and stripped of ALL metadata,
# because phone photos embed GPS coordinates.
set -euo pipefail

if [[ $# -lt 3 ]]; then
	sed -n '2,16p' "$0" >&2
	exit 1
fi

input=$1
output=$2
read -r -a corners <<< "$3"
shift 3

if [[ ${#corners[@]} -ne 4 ]]; then
	echo "Expected 4 corners, got ${#corners[@]}" >&2
	exit 1
fi

readonly width=1024
readonly height=1624
level=${LEVEL:-1%,76%,1.06}
modulate=${MODULATE:-100,108,100}

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

case "${input##*.}" in
	heic | HEIC | heif | HEIF) sips -s format png "$input" --out "$tmp/decoded.png" > /dev/null ;;
	*) magick "$input" "$tmp/decoded.png" ;;
esac

# Orientation must be applied before stripping, or the rotation tag is lost with the rest of the metadata.
magick "$tmp/decoded.png" -auto-orient -strip "$tmp/oriented.png"

mapping="${corners[0]} 0,0 ${corners[1]} $width,0 ${corners[2]} $width,$height ${corners[3]} 0,$height"
magick "$tmp/oriented.png" -virtual-pixel edge -define "distort:viewport=${width}x${height}+0+0" \
	-distort Perspective "$mapping" +repage \
	-level "$level" -modulate "$modulate" "$tmp/card.png"

for patch in "$@"; do
	if [[ ! $patch =~ ^([0-9]+)x([0-9]+)\+([0-9]+)\+([0-9]+)@([0-9]+),([0-9]+)$ ]]; then
		echo "Invalid patch '$patch', expected WxH+srcX+srcY@dstX,dstY" >&2
		exit 1
	fi
	w=${BASH_REMATCH[1]} h=${BASH_REMATCH[2]} sx=${BASH_REMATCH[3]} sy=${BASH_REMATCH[4]} dx=${BASH_REMATCH[5]} dy=${BASH_REMATCH[6]}
	magick -size "${w}x${h}" xc:black -fill white -draw "rectangle 6,6 $((w - 7)),$((h - 7))" -blur 0x3 "$tmp/mask.png"
	magick "$tmp/card.png" -crop "${w}x${h}+${sx}+${sy}" +repage "$tmp/mask.png" -alpha off -compose CopyOpacity -composite "$tmp/patch.png"
	magick "$tmp/card.png" "$tmp/patch.png" -geometry "+${dx}+${dy}" -compose Over -composite "$tmp/card.png"
done

magick "$tmp/card.png" -strip -quality 90 -define webp:method=6 "$output"

if magick identify -verbose "$output" | grep -qi 'exif:'; then
	echo "Metadata survived in $output" >&2
	exit 1
fi

echo "Wrote $output ($(magick identify -format '%wx%h' "$output"), metadata stripped)"
