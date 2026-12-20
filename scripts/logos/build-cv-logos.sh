#!/usr/bin/env bash
# Saves the small logos that sit next to the entries in the CV text (and the projects' "at …" marks), in public/logos.
# Each is downloaded from the source below, checked against the file it was set up with, then cropped to its drawing
# (or to the part named, as fractions of the image) by crop-svg.py, which needs Inkscape and ImageMagick.
#
# Sources:
#   University of Trento   en.wikipedia.org, File:University_of_Trento_logo.svg (the seal, cropped from the logo)
#   Aalto University       Wikimedia Commons, File:Aalto_University_logo.svg (the "A!", without the name)
#   ELTE                   Wikimedia Commons, File:ELTE_logo_new.svg ("ELTE", without the seal and the name)
#   St.Gallen (HSG)        Wikimedia Commons, File:HSG_Logo_EN_RGB.svg (public domain; the mark, without the name)
#   Imperial College       Wikimedia Commons, File:Imperial_logo.svg ("Imperial", the name it has used since 2024)
#   IELTS                  Wikimedia Commons, File:IELTS_logo.svg (without the tagline)
#   AWS                    Wikimedia Commons, File:Amazon_Web_Services_Logo.svg
#   OpenAI                 Wikimedia Commons, File:OpenAI_logo_2025_(symbol).svg
#   Google                 Wikimedia Commons, File:Google_"G"_logo.svg
#   Chrome                 Wikimedia Commons, File:Google_Chrome_icon_(February_2022).svg
#   Anthropic, NVIDIA, Kaggle, GitHub   Simple Icons 16.36.0 (CC0), one color; their brand colors are in data.ts
# Microsoft's mark and "ETH" (without "zürich") are cropped from microsoft.svg and eth.svg, which
# build-inline-logos.sh saves; run that first.
set -euo pipefail
cd "$(dirname "$0")/../.."

out=public/logos
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$out"
agent='branca.si logos (federicobrancasi@gmail.com)'
si=https://cdn.jsdelivr.net/npm/simple-icons@16.36.0/icons
commons=https://upload.wikimedia.org/wikipedia/commons

# logo <name> <url> <sha256> [x0 y0 x1 y1]
logo() {
	local name=$1 url=$2 sha256=$3
	shift 3
	curl -fsSL --compressed -A "$agent" -o "$tmp/$name.svg" "$url"
	if [[ $(shasum -a 256 < "$tmp/$name.svg" | cut -d ' ' -f 1) != "$sha256" ]]; then
		echo "The $name logo at $url has changed: check it, then update its checksum and crop here" >&2
		exit 1
	fi
	python3 scripts/logos/crop-svg.py "$tmp/$name.svg" "$out/$name.svg" "$@"
}

logo trento https://upload.wikimedia.org/wikipedia/en/7/72/University_of_Trento_logo.svg \
	074764accb6bf24ca5ef66d92f5d956128d0d61a66063552d76cd9b2b602debe 0 0 0.3 1
logo aalto "$commons/6/60/Aalto_University_logo.svg" \
	d999299c21dd857f5b7a8474c40d3d646b44d5d9bdb99c338b30576708b31b7c 0 0 1 0.74
logo elte "$commons/8/80/ELTE_logo_new.svg" \
	57d7e2df6bc1d1776e3c7870a4f7f7fbcaf248a56efd6393546e4cc11a6baeea 0.218 0 0.6 1
logo hsg "$commons/8/84/HSG_Logo_EN_RGB.svg" \
	8581c5884cc055cc58b4e11aaa88573b57ec04028ecf174449a76493fb5c368d 0 0 0.2 1
logo imperial "$commons/d/de/Imperial_logo.svg" \
	bb4d6111f2208e1d5a89e414be19693a4227fad72de2e07ddcc6115d6d6f3658 0 0 0.525 0.52
logo ielts "$commons/7/7f/IELTS_logo.svg" \
	2eb6f218b894c6200cf4fe497b52875d1cfe7a9b779e2c2577fe619288b3d88c 0 0 1 0.78
logo aws "$commons/9/93/Amazon_Web_Services_Logo.svg" \
	1f52a1d5f3c11d1452aac763e53ca9e74d6635298feb077059903595ca408206
logo openai "$commons/6/66/OpenAI_logo_2025_%28symbol%29.svg" \
	ca35a5723163b6a766b8b37de9bedd24c2b3ae81d3caa4b9429ccb91ef873cc7
logo google "$commons/c/c1/Google_%22G%22_logo.svg" \
	ed9087d76cdc6d1c53698f6068f79872e77e87c8d012c0cfdad13b05b6ccb37c
logo chrome "$commons/e/e1/Google_Chrome_icon_%28February_2022%29.svg" \
	2bb1a2c9b9ae4d36f62ea53811554636cf3c5b74d9845e1dbacca0ce62dc7880
logo anthropic "$si/anthropic.svg" 1cc599f6ebce2016dc388cf84e54a52c6b13487655c7e243554d654c7bce1882
logo nvidia "$si/nvidia.svg" b0e4cfc12712c840d4d630c9a717200fbd09aeeadbd3faeac13bda2e2ed050b0
logo kaggle "$si/kaggle.svg" 05e4c3da8dafa5c88f83f825387206e458a7c570c38bd0da8ea60c62b5c43cd1
logo github "$si/github.svg" 3bf8cceead820aec50d4ee825a3fd02c5a1cd6665cc9cf4cbf3d9c8861a204bb

python3 scripts/logos/crop-svg.py "$out/microsoft.svg" "$out/microsoft-mark.svg" 0 0 0.24 1
python3 scripts/logos/crop-svg.py "$out/eth.svg" "$out/eth-mark.svg" 0 0 0.44 1

# Smaller files: svgo for all; the Trento seal, still 145 KB as an SVG, as a 256 px WebP instead, on a white disc as
# it's printed (its white parts are holes in the file, which go dark on the black page).
names=(trento aalto elte hsg imperial ielts aws openai google chrome anthropic nvidia kaggle github microsoft-mark eth-mark)
for name in "${names[@]}"; do
	npx -y svgo@3.3.2 -q "$out/$name.svg"
done
inkscape "$out/trento.svg" --export-type=png --export-width=256 --export-height=256 --export-filename="$tmp/trento.png" > /dev/null 2>&1
magick -size 256x256 xc:none -fill white -draw 'circle 127.5,127.5 127.5,1' "$tmp/trento.png" -composite -quality 90 "$out/trento.webp"
rm "$out/trento.svg"
ls -la "$out"
