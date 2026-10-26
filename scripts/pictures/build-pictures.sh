#!/usr/bin/env bash
# The pictures that show by the pointer on the home page's "Zürich" and "VS Code", in public/pictures:
#   zurich-1 … 9.webp   nine photos of Zürich, its lake and its lights, from Wikimedia Commons, shown one after another
#                       (each cropped to 3:2):
#     zurich-1  Zurich and the Alps, by Problemkind, CC BY 2.0 (commons.wikimedia.org/wiki/File:Zurich_and_the_Alps.jpg)
#     zurich-2  Illuminated Zurich - Flickr - kuhnmi, by kuhnmi, CC BY 2.0 (commons.wikimedia.org/wiki/File:Illuminated_Zurich_-_Flickr_-_kuhnmi.jpg)
#     zurich-3  Zurich by Night Limmat River View, by kuhnmi, CC BY 2.0 (commons.wikimedia.org/wiki/File:Zurich_by_Night_Limmat_River_View.jpg)
#     zurich-4  Zurich after sunset, by Kuhnmi, CC BY-SA 4.0 (commons.wikimedia.org/wiki/File:Zurich_after_sunset.jpg)
#     zurich-5  Zurich Grossmünster at sunset, by Deralpinbergsteiger, CC BY-SA 4.0 (commons.wikimedia.org/wiki/File:Zurich_Grossm%C3%BCnster_at_sunset.jpg)
#     zurich-6  Zurich by Night Lindenhof Schipfe View, by kuhnmi, CC BY 2.0 (commons.wikimedia.org/wiki/File:Zurich_by_Night_Lindenhof_Schipfe_View.jpg)
#     zurich-7  Zürichsee Dezember 2020, by albinfo, CC BY 4.0 (commons.wikimedia.org/wiki/File:Z%C3%BCrichsee_Dezember_2020.jpg)
#     zurich-8  White Zurich during Blue Hour (50850568497), by kuhnmi, CC BY 2.0 (commons.wikimedia.org/wiki/File:White_Zurich_during_Blue_Hour_(50850568497).jpg)
#     zurich-9  Panorama von Zürich @ 82 mm, by IqRS, CC BY-SA 3.0 (commons.wikimedia.org/wiki/File:Panorama_von_Z%C3%BCrich_@_82_mm.jpg)
#   vscode-chat.webp, vscode-agents.webp   VS Code Insiders: Copilot Chat answering about this site's code, and the
#                       Agents window; screenshots taken for the site by scripts/pictures/vscode-shot.mjs (not here)
# Each photo is checked against the file it was set up with, then resized for the web. Needs ImageMagick.
set -euo pipefail
cd "$(dirname "$0")/../.."
out=public/pictures
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$out"
rm -f "$out"/zurich-*.webp
agent='branca.si pictures (federicobrancasi@gmail.com)'

# picture <url> <sha256> <file>
picture() {
	curl -fsSL -A "$agent" -o "$tmp/$3" "$1"
	if [[ $(shasum -a 256 < "$tmp/$3" | cut -d ' ' -f 1) != "$2" ]]; then
		echo "The picture at $1 has changed: check it, then update its checksum here" >&2
		exit 1
	fi
}

picture https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/Zurich_and_the_Alps.jpg/3840px-Zurich_and_the_Alps.jpg \
	51f843f0b6182d29d42ad786987ef2e29f692f7d9ca3ee2976ffd0fe24ed929f zurich-1.jpg
magick "$tmp/zurich-1.jpg" -gravity center -crop 1566x1044+0+0 +repage -resize 720x480 -quality 80 "$out/zurich-1.webp"
picture https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/Illuminated_Zurich_-_Flickr_-_kuhnmi.jpg/1920px-Illuminated_Zurich_-_Flickr_-_kuhnmi.jpg \
	aa25611e4fc0ee733ec4418b3d56c1e40d5482f6590a6c01c3013d89e978b9ff zurich-2.jpg
magick "$tmp/zurich-2.jpg" -resize 720x480^ -gravity center -extent 720x480 -quality 80 "$out/zurich-2.webp"
picture https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/Zurich_by_Night_Limmat_River_View.jpg/1920px-Zurich_by_Night_Limmat_River_View.jpg \
	38aaf30308b126b8abd1bb1da73fe08c06e17d9868de57dbbbd14bbc6978fdd3 zurich-3.jpg
magick "$tmp/zurich-3.jpg" -resize 720x480^ -gravity center -extent 720x480 -quality 80 "$out/zurich-3.webp"
picture https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Zurich_after_sunset.jpg/1920px-Zurich_after_sunset.jpg \
	78deb0883e48204d72fa0d9d89344cab755c6c58a8ce85d2ee4a38825fbd927a zurich-4.jpg
magick "$tmp/zurich-4.jpg" -resize 720x480^ -gravity center -extent 720x480 -quality 80 "$out/zurich-4.webp"
picture https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Zurich_Grossm%C3%BCnster_at_sunset.jpg/1920px-Zurich_Grossm%C3%BCnster_at_sunset.jpg \
	e12caef6fb9b2ea9f1562d5709c238131be5e0bfa55dd960dc64e4dbe27a02b0 zurich-5.jpg
magick "$tmp/zurich-5.jpg" -resize 720x480^ -gravity center -extent 720x480 -quality 80 "$out/zurich-5.webp"
picture https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Zurich_by_Night_Lindenhof_Schipfe_View.jpg/1920px-Zurich_by_Night_Lindenhof_Schipfe_View.jpg \
	15079c0ae5749cf68da3765c214ce6b9445c39a0a94426229baac5a28389fa75 zurich-6.jpg
magick "$tmp/zurich-6.jpg" -resize 720x480^ -gravity center -extent 720x480 -quality 80 "$out/zurich-6.webp"
picture https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/Z%C3%BCrichsee_Dezember_2020.jpg/1920px-Z%C3%BCrichsee_Dezember_2020.jpg \
	436612c03b2bbeacdf399b1b47534936817fe13b0bcafc0b065f4a2f6e1fba6d zurich-7.jpg
magick "$tmp/zurich-7.jpg" -resize 720x480^ -gravity center -extent 720x480 -quality 80 "$out/zurich-7.webp"
picture https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/White_Zurich_during_Blue_Hour_%2850850568497%29.jpg/1920px-White_Zurich_during_Blue_Hour_%2850850568497%29.jpg \
	828a9b1549693c8e2191bc92d541fabaceec7220d4e2c6c4aa7a5e46ae49c367 zurich-8.jpg
magick "$tmp/zurich-8.jpg" -resize 720x480^ -gravity center -extent 720x480 -quality 80 "$out/zurich-8.webp"
picture https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/Panorama_von_Z%C3%BCrich_%40_82_mm.jpg/1920px-Panorama_von_Z%C3%BCrich_%40_82_mm.jpg \
	cfa6b8c6f8997065ebce010fd3db743f40d4c7eef93c08b91affbe9d20d829a8 zurich-9.jpg
magick "$tmp/zurich-9.jpg" -resize 720x480^ -gravity center -extent 720x480 -quality 80 "$out/zurich-9.webp"

ls -la "$out"
