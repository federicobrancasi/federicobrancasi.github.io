#!/usr/bin/env bash
# Renders each page of the two CV PDFs to a WebP image in public/cv, for the CV page's viewer (PDFs don't embed
# on phones), at 1400 px and at 700 px for small screens. Run again whenever a PDF changes,
# and set CV_VERSION in src/site/data.ts to that day. Needs Ghostscript and ImageMagick.
set -euo pipefail
cd "$(dirname "$0")/../.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
for kind in Professional Standard; do
  name=$(echo "$kind" | tr '[:upper:]' '[:lower:]')
  gs -q -dNOPAUSE -dBATCH -sDEVICE=png16m -r200 -dTextAlphaBits=4 -dGraphicsAlphaBits=4 \
    -sOutputFile="$tmp/$name-%d.png" "public/Federico_Brancasi_Resume_$kind.pdf"
  for page in "$tmp/$name"-*.png; do
    out="public/cv/$(basename "${page%.png}")"
    magick "$page" -resize 1400x -quality 86 "$out.webp"
    magick "$page" -resize 700x -quality 82 "$out-700w.webp"
  done
done
ls -1 public/cv
