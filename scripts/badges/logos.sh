# Helpers shared by build-lanyards.sh and build-backdrop.sh, which source this file.

# Downloads a font as TTF: download_font <Google Fonts family spec> <output.ttf>. The Google Fonts CSS API
# serves static TrueType files to non-browser user agents.
download_font() {
	curl -fsSL "https://fonts.googleapis.com/css2?family=$1" | grep -o 'https://fonts.gstatic.com[^)]*\.ttf' | head -1 |
		xargs curl -fsSL -o "$2"
}

# Line art from a card texture as a grayscale mask, white on black and trimmed: thresholded, then scratch
# specks removed (only white ones, so the letters' counters stay open) and scratches across strokes filled,
# with the edges kept soft. Options after the output (such as -negate for dark art) apply before all that.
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
		-trim +repage "$output"
}

# The organizations' logos, from the processed card textures in the given folder (public/badges).
cern_logo_mask() {
	logo_mask "$1/cern-front.webp" 404x399+31+58 52% 27%,78% "$2"
}

eth_logo_mask() {
	logo_mask "$1/eth-front.webp" 720x170+80+60 45% 15%,75% "$2" -negate
}
