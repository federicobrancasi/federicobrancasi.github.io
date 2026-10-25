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
- Behind the badges is a room in the newest badge's brand color, with its logo big on the wall. Touching a badge (clicking, tapping or grabbing it) brings up that badge's room instead, until a badge drops in or leaves; with the `BG: FIXED · FOLLOW` switch on `FIXED`, the room always stays the newest badge's. The page starts in dark mode, and a `DARK · LIGHT` switch changes it for the visit; both switches are in the top-right corner (at the bottom on phones). Each badge's room colors are under `backdrop` in `src/content/badges.ts`.
- The lanyards are modeled on a real CERN one: a side-release buckle, the strap sewn around a D-ring, and a swivel lobster clasp on a split ring through the sleeve. Sizes are in `src/components/badges/dimensions.ts`; the print layout in `build-lanyards.sh` depends on them.
- On phones and narrow windows the badges overlap. They hang at different depths and pass through each other instead of knocking, and taps on a clear sleeve go to the card that shows through it. Three ways of responding to taps are on trial, picked with `?tap=` (see `TapVariation` in `src/components/badges/layout.ts`): `front` (the default: the tapped badge is drawn in front of the others), `spread` (less overlap, smaller badges that spin in place) and `carousel` (the tapped badge swaps into the middle). Once one is chosen, the others and the switch go away.
- Before publishing, add `badges` to `scripts/generate-route-entrypoints.mjs`, and check the organizations' policies on showing their badges and logos (the straps and the backdrop reproduce the CERN, Microsoft and ETH logos too).

## 📝 License

This project is personal portfolio code. Feel free to use as inspiration.

## 📧 Contact

- **Email**: federicobrancasi@gmail.com
- **LinkedIn**: [linkedin.com/in/federicobrancasi](https://linkedin.com/in/federicobrancasi)
- **X/Twitter**: [@brancasi](https://x.com/brancasi)

---

Built with ❤️ by Federico Brancasi
