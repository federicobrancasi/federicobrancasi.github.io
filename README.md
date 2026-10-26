# Federico Brancasi - Portfolio

A modern, responsive portfolio website. Built with React, TypeScript, and Vite.

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/federicobrancasi/federicobrancasi.github.io.git
   cd federicobrancasi.github.io
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

   The site will be available at `http://localhost:8080`

### Build Scripts

- **`npm run dev`** - Start development server
- **`npm run build`** - Build for production and deploy to root (for GitHub Pages)
- **`npm run build:dev`** - Development build and deploy to root
- **`npm run build:only`** - Build only (output to `dist/`)
- **`npm run deploy`** - Copy built files from `dist/` to root directory
- **`npm run lint`** - Run ESLint
- **`npm run preview`** - Preview production build locally

## 🌐 GitHub Pages Deployment

This project is configured for GitHub Pages deployment:

### Automatic Deployment

The site automatically deploys when you push to the `main` branch. The build process:

1. GitHub Actions runs the build
2. Built files are served from the repository root
3. The site is available at `https://federicobrancasi.github.io` or `https://branca.si`

### Manual Deployment

To manually deploy:

1. Build the project:
   ```bash
   npm run build
   ```

2. Commit and push the built files:
   ```bash
   git add .
   git commit -m "Deploy: Update site"
   git push origin main
   ```

### Build Process

The automated build system:
- Builds the React app with Vite
- Generates hashed asset filenames for cache-busting
- Automatically updates `index.html` with correct asset references
- Copies all files to the repository root for GitHub Pages

## 🪪 Badges Experiment (`/badges`)

An unlisted, `noindex` page where real ID badges hang on 3D lanyards (React Three Fiber + Rapier physics). Each scroll drops in the next badge; badges can be dragged, and clicked or tapped to spin. The 3D stack is lazy-loaded, so it does not affect the rest of the site.

- Badge content lives in `src/content/badges.ts`; roles and dates come from `src/content/profile.ts`.
- Badges without a photo use a generated "specimen" card. To add a photo, run it through `scripts/badges/process-badge-photo.sh` (straightens the card, evens out the lighting, covers sensitive numbers, strips all metadata including GPS), save it to `public/badges/`, and switch the entry's `artwork` to `photo`.
- `scripts/badges/build-badges.sh --microsoft … --cern-front … --cern-back … --eth-front … --eth-back …` rebuilds every card texture from the original photos and shows the redactions used for each.
- The logos are the organizations' official SVG files, downloaded from their websites (Microsoft's sign-in page, home.cern and ethz.ch; the URLs and their checksums are in `scripts/badges/logos.sh`). `scripts/badges/build-backdrop.sh` saves them for the big logos behind the badges (`logo-*.svg`), and `scripts/badges/build-lanyards.sh` prints them on the woven straps (`lanyard-*.webp`).
- Behind the badges is a room in the newest badge's brand color, with its logo big on the wall. Touching a badge (clicking, tapping or grabbing it) brings up that badge's room instead, until a badge drops in or leaves; with the `BG: FIXED · FOLLOW` switch on `FIXED`, the room always stays the newest badge's. The page follows the site-wide dark or light choice (`src/lib/theme.ts`: dark until the visitor picks light, then remembered), which its `DARK · LIGHT` switch changes; both switches are in the top-right corner (at the bottom on phones). Each badge's room colors are under `backdrop` in `src/content/badges.ts`.
- The lanyards are modeled on a real CERN one: a side-release buckle, the strap sewn around a D-ring, and a swivel lobster clasp on a split ring through the sleeve. Sizes are in `src/components/badges/dimensions.ts`; the print layout in `build-lanyards.sh` depends on them.
- On phones and narrow windows the badges overlap and hang as a carousel: one badge in the middle, in front of the others (the newest, as it drops in), and touching a badge at a side swaps it into the middle. With two badges, the one touched last is drawn in front. Overlapping badges hang at different depths and pass through each other instead of knocking, and taps on a clear sleeve go to the card that shows through it.
- Before publishing, add `badges` to `scripts/generate-route-entrypoints.mjs`, and check the organizations' policies on showing their badges and logos (the straps and the backdrop reproduce the CERN, Microsoft and ETH logos too).

## 🧪 Redesign (`/lab`)

Unlisted, `noindex` redesign of the site at `/lab/a1`, with an index at `/lab`. It only needs to work in development and preview (no route entrypoints); the earlier explorations (A, A1b–A3, B, I–M) are in the git history.

A1 (`src/lab/a1`, its pages in `src/lab/av`) is a monochrome editorial look (the films page's black and white, grain, Inter with Instrument Serif), centered and made for phones first. The home page is one sentence whose words are the links; the work page has the badges with what each role was, then the projects; the CV page shows the PDF's pages (`public/cv`, made by `scripts/cv/render-pages.sh`). The home page sets the companies as their logos in the sentence (`public/logos`, official files saved by `scripts/logos/build-inline-logos.sh`), CERN's name in CERN's typeface (Optima, with Belleza where it isn't installed), VS Code's icon in gray (in its colors on hover) with its name in Segoe UI where the visitor has it installed, else Selawik, Microsoft's open-source stand-in (`public/fonts`; Segoe UI's license doesn't allow serving it) and small pictures for the film list and the CV. The home page's links open the work page on that company's badge (`?badge=cern`, BadgeScene `startAt`). The CV page is a cover sheet: the two versions as tiles to download (phones get 700 px page images, `-700w.webp`), then the CV as text, whose sections fold on phones. `?v=1` … `5` show the other CV pages tried (`src/lab/av/cv`; `?v=0` the page before). The CV text has each organization's logo next to its entries (`src/lab/av/cvlogos.ts`; files in `public/logos` saved by `scripts/logos/build-cv-logos.sh`, which lists where each comes from), in their colors and all the same size to the eye (each covers the same area, a 44 px square, 36 px on phones; ETH as just "ETH"; the Trento seal on a white disc so it reads on the black page). Under it, "The CV, as text" has twenty-two versions to compare with `?t=1` … `22` (timeline, cards, like the PDF, compact, a book index of skills and places, a ruler of years, a git log, an exhibition, and four more with big logos: a wall of tiles that turn over, a story whose logos stay in view, shelves that slide sideways, a spotlight on one entry at a time, and ten more: a route map of his cities, big-type rows, cards that stack as you scroll, a horizon of years that moves sideways, a bento lit by the pointer, a Swiss poster, an orbit of logos, a kinetic reveal, rows that bloom in brand colour (with a Try bar for GitHub's colour `gh`, the watermark `wm` and how phones bloom `mob`: the row at the middle of the screen, each row as it arrives, or only on tap; `force=1` previews it on a desktop), and boarding passes; `src/lab/av/cvtext`). The skills each entry uses are its project stack plus the skills named in its own text. The home sentence shows its logos in color on touch screens, both CVs before "my CV", and pictures by the pointer on "Zürich" (nine photos of the city, its lake and its lights, landing on top of each other like prints, three at a time, from Wikimedia Commons; `scripts/pictures/build-pictures.sh` saves them and credits each author and license) and on "VS Code" (VS Code Insiders: Copilot Chat answering about this site's code, then the Agents window, screenshots taken by `scripts/pictures/vscode-shot.mjs` in a throwaway profile). The projects under Work are a bento (`src/lab/av/projects/Bento.tsx`) with HyDRA across the top and the number big; `?p=1` … `7` lead with the problem each project answers and name it in different ways (as a title under the quote, "So I built", the title first, the short name, split, a footer bar, clean titles). A small pill at the bottom left switches between them (`src/lab/av/Variants.tsx`); on touch screens it folds into one pill that opens a list. The pages are checked at phone widths from 320 px, phones on their side (Work puts the badges beside the role there), tablets and desktops up to 1920 px, with 44 px tap areas on touch screens.

It uses the badge wall (`src/components/badges/BadgeScene.tsx`: one badge per scroll or all at once, with or without the technical overlay, optionally lower down a longer page (`continueAbove`) or on a wall of its own (`wall`, `logos`, `paintPage`)), the films page (`src/components/movies/FilmsScene.tsx`, with a slot for a design's own header), the site-wide theme (`src/lib/theme.ts`) and the hello intro (`src/components/intro`). `/badges` and `/movies-preview` are built from the same two scenes. Add `?intro` to the home page to replay its hello.

## 📝 License

This project is personal portfolio code. Feel free to use as inspiration.

## 📧 Contact

- **Email**: federicobrancasi@gmail.com
- **LinkedIn**: [linkedin.com/in/federicobrancasi](https://linkedin.com/in/federicobrancasi)
- **X/Twitter**: [@brancasi](https://x.com/brancasi)

---

Built with ❤️ by Federico Brancasi
