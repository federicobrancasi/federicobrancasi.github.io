#!/usr/bin/env bash
# Renders each page of the two CV PDFs to a WebP image in public/cv, for the CV page's viewer (PDFs don't embed
# on phones). Run again whenever a PDF changes. Needs Ghostscript and ImageMagick.
set -euo pipefail
cd "$(dirname "$0")/../.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
for kind in Professional Standard; do
  name=$(echo "$kind" | tr '[:upper:]' '[:lower:]')
  gs -q -dNOPAUSE -dBATCH -sDEVICE=png16m -r200 -dTextAlphaBits=4 -dGraphicsAlphaBits=4 \
    -sOutputFile="$tmp/$name-%d.png" "public/Federico_Brancasi_Resume_$kind.pdf"
  for page in "$tmp/$name"-*.png; do
    magick "$page" -resize 1400x -quality 86 "public/cv/$(basename "${page%.png}").webp"
  done
done
ls -1 public/cv
