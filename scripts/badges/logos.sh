# Helpers shared by build-lanyards.sh and build-backdrop.sh, which source this file.

# Downloads a font as TTF: download_font <Google Fonts family spec> <output.ttf>. The Google Fonts CSS API
# serves static TrueType files to non-browser user agents.
download_font() {
	curl -fsSL "https://fonts.googleapis.com/css2?family=$1" | grep -o 'https://fonts.gstatic.com[^)]*\.ttf' | head -1 |
		xargs curl -fsSL -o "$2"
}

# Downloads an organization's official logo from its website, as SVG: download_logo <name> <output.svg>.
#   microsoft   the logo with the wordmark, in its colors (the wordmark is gray), from Microsoft's sign-in page
#   cern        the CERN logo in CERN blue, from home.cern
#   eth         the "ETH zürich" logo in black, from ethz.ch
# Each file is checked against the one the logos were set up with (build-backdrop.sh crops them), so a changed logo
# stops the build instead of slipping in.
download_logo() {
	local url sha256
	case $1 in
		microsoft)
			url=https://aadcdn.msftauth.net/shared/1.0/content/images/microsoft_logo_ee5c8d9fb6248c938fd0dc19370e90bd.svg
			sha256=04d29248ee3a13a074518c93a18d6efc491bf1f298f9b87fc989a6ae4b9fad7a
			;;
		cern)
			url=https://home.cern/wp-content/themes/cern/public/images/logo-blue.svg
			sha256=51fc00a07bb71b32a88112c38a079ce60bb33d4f2df85e7b3e9f023fa6b36f7e
			;;
		eth)
			url=https://ethz.ch/etc/designs/ethz/img/header/ethz_logo_black.svg
			sha256=2036ab4e204efb25f113f8a59dfc5fe42d62baba0f7d61612350b565c28ec02a
			;;
		*)
			echo "Unknown logo: $1" >&2
			return 1
			;;
	esac
	curl -fsSL --compressed -o "$2" "$url"
	if [[ $(shasum -a 256 < "$2" | cut -d ' ' -f 1) != "$sha256" ]]; then
		echo "The $1 logo at $url has changed: check it, then update its checksum in logos.sh and its crop in build-backdrop.sh" >&2
		return 1
	fi
}
