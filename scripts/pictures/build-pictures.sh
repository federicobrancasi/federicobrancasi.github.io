#!/usr/bin/env bash
# Saves the pictures that show by the pointer on the home page's "Zürich" and "VS Code", in public/pictures:
#   zurich.webp   "Illuminated Zurich" by kuhnmi, CC BY 2.0, via Wikimedia Commons
#                 (commons.wikimedia.org/wiki/File:Illuminated_Zurich_-_Flickr_-_kuhnmi.jpg); the Limmat at blue
#                 hour, with the Fraumünster and the Grossmünster
#   vscode.webp   VS Code's Agents window (a new session with Copilot CLI, Agent, Auto), from the VS Code docs
#                 (code.visualstudio.com/docs/copilot/overview)
# Each is checked against the file it was set up with, then resized for the web. Needs ImageMagick.
set -euo pipefail
cd "$(dirname "$0")/../.."
out=public/pictures
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$out"
agent='branca.si pictures (federicobrancasi@gmail.com)'

# picture <url> <sha256> <file>
picture() {
	curl -fsSL -A "$agent" -o "$tmp/$3" "$1"
	if [[ $(shasum -a 256 < "$tmp/$3" | cut -d ' ' -f 1) != "$2" ]]; then
		echo "The picture at $1 has changed: check it, then update its checksum here" >&2
		exit 1
	fi
}

picture https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/Illuminated_Zurich_-_Flickr_-_kuhnmi.jpg/1920px-Illuminated_Zurich_-_Flickr_-_kuhnmi.jpg \
	aa25611e4fc0ee733ec4418b3d56c1e40d5482f6590a6c01c3013d89e978b9ff zurich.jpg
magick "$tmp/zurich.jpg" -resize 640x -quality 82 "$out/zurich.webp"

picture https://code.visualstudio.com/assets/docs/agents/agents-overview/agents-window-hero.png \
	ed5e10b2ef0ac30b92ad19c7230cf68786eaa13f2c35ee3766740e2a2abcbe30 vscode.png
magick "$tmp/vscode.png" -resize 800x -quality 86 "$out/vscode.webp"

ls -la "$out"
