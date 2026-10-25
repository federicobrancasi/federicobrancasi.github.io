#!/usr/bin/env bash
# Saves the logos that stand in for the organizations' names on the home page, in public/logos:
#   microsoft.svg   Microsoft's logo with its wordmark (squares in color, wordmark gray), from Microsoft's sign-in page
#   cern.svg        the CERN logo, in CERN blue, from home.cern
#   eth.svg         the "ETH zürich" logo, in black, from ethz.ch
#   vscode.svg      the Visual Studio Code icon, from the VS Code brand page (code.visualstudio.com/brand)
# and, in public/fonts, Selawik Semibold (selawik-semibold.woff2): Microsoft's open-source stand-in for Segoe UI, the
# typeface of VS Code's name, for devices without Segoe UI (SIL Open Font License, github.com/microsoft/Selawik).
# Each is downloaded from the organization's own site and checked against the file it was set up with (see
# ../badges/logos.sh), then cropped to its drawing so it sits on the text's baseline at the size it's given.
set -euo pipefail
cd "$(dirname "$0")/../.."
source scripts/badges/logos.sh

out=public/logos
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$out"

# Replaces an SVG's viewBox (and its width and height to match): crop <input> <output> <viewBox>.
crop() {
	local width height
	read -r _ _ width height <<< "$3"
	sed -E "s/viewBox=\"[^\"]*\"/viewBox=\"$3\"/; s/(<svg[^>]*) width=\"[^\"]*\"/\1 width=\"$width\"/; s/(<svg[^>]*) height=\"[^\"]*\"/\1 height=\"$height\"/" "$1" > "$2"
	echo "Wrote $2 (viewBox $3)"
}

# Crops are each drawing's bounding box (getBBox in a browser), rounded out to 0.001 units.
download_logo microsoft "$tmp/microsoft.svg"
crop "$tmp/microsoft.svg" "$out/microsoft.svg" '0 0 107.87 23'

download_logo cern "$tmp/cern.svg"
crop "$tmp/cern.svg" "$out/cern.svg" '1.417 2.995 280.628 277.474'

download_logo eth "$tmp/eth.svg"
cp "$tmp/eth.svg" "$out/eth.svg"
echo "Wrote $out/eth.svg (fills its viewBox)"

url=https://code.visualstudio.com/assets/branding/visual-studio-code-icons.zip
curl -fsSL -o "$tmp/vscode.zip" "$url"
if [[ $(shasum -a 256 < "$tmp/vscode.zip" | cut -d ' ' -f 1) != 04c5292a117bbc619f1ce574cc59b6c5e2e26374d6e64b92619e848612f2d9cb ]]; then
	echo "The VS Code icons at $url have changed: check them, then update the checksum and crop here" >&2
	exit 1
fi
unzip -q -o "$tmp/vscode.zip" -d "$tmp/vscode"
crop "$tmp/vscode/visual-studio-code-icons/vscode.svg" "$out/vscode.svg" '-0.062 0.258 100.062 99.485'

url=https://github.com/microsoft/Selawik/releases/download/1.01/Selawik_Release.zip
curl -fsSL -o "$tmp/selawik.zip" "$url"
if [[ $(shasum -a 256 < "$tmp/selawik.zip" | cut -d ' ' -f 1) != 3f62c51e05e3b5a1e6241cf92a371f0be2ea1183aa87b30718bbd40832a8d423 ]]; then
	echo "The Selawik release at $url has changed: check it, then update the checksum here" >&2
	exit 1
fi
unzip -q -o "$tmp/selawik.zip" selawksb.woff2 -d "$tmp/selawik"
mkdir -p public/fonts
cp "$tmp/selawik/selawksb.woff2" public/fonts/selawik-semibold.woff2
echo "Wrote public/fonts/selawik-semibold.woff2"
