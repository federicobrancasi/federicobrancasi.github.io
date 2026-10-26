# branca.si

Federico Brancasi's website: React, TypeScript and Vite, on GitHub Pages.

## Run it

```bash
npm install
npm run dev        # http://localhost:8080
npm run build      # dist/, with a page per route (see below)
npm run preview    # the build, at http://localhost:4173
npm run lint
```

Pushing to `main` deploys: `.github/workflows/deploy.yml` builds and publishes `dist/`.

## The pages

A monochrome editorial look (black or white, film grain, Inter for reading and Instrument Serif for the voice), centered and made for phones first. Every page has the same header (name, Work · Films · CV, Dark · Light) and footer (the time in Zürich, links). The dark or light choice is site-wide and remembered (`src/lib/theme.ts`).

- **`/`**: one sentence whose words are the links. Microsoft, CERN and ETH are their logos (`public/logos`, official files saved by `scripts/logos/build-inline-logos.sh`); CERN's name is in Optima (Belleza where it isn't installed); VS Code is its icon and its name in Segoe UI where the visitor has it, else Selawik (`public/fonts`). With a mouse, a picture follows the pointer over the links: the badge, the film posters, both CVs, Zürich's photos landing like prints (`public/pictures`, from Wikimedia Commons; `scripts/pictures/build-pictures.sh` lists each author and license) and VS Code Insiders (`scripts/pictures/vscode-shot.mjs`). On touch screens the logos are in color. A hand-written "hello" plays on the first visit (`src/components/intro`; `?intro` replays it).
- **`/work`**: the badges on 3D lanyards (`src/components/badges`, React Three Fiber and Rapier), one per scroll, with what each role was beside them; then the projects as a bento (`src/site/projects`), each tile starting from the problem it answers. The home page's logos open it on that badge (`?badge=cern`).
- **`/films`**: the films on a 3D shelf, with their trailers (`src/components/movies`). Without WebGL 2 it's a grid of posters.
- **`/cv`**: the two PDFs as tiles to download (page images in `public/cv`, made by `scripts/cv/render-pages.sh`), then the CV as text: a row per entry with its organization's logo (`src/site/cvlogos.ts`, files saved by `scripts/logos/build-cv-logos.sh`), which takes that organization's colour when hovered or opened, and on phones as it scrolls in.

The old addresses (`/about`, `/resume`, `/projects`, `/badges`, `/movies`, `/movies-preview`) send visitors on to these.

## Where things are

- `src/content`: the CV (`profile.ts`), badges, films and trailers. The pages read everything from here.
- `src/site`: the pages (`pages/`), header, footer and hover picture (`shell.tsx`), the home sentence (`inline.tsx`), the CV text and the projects. Each page's title and description are in `src/site/pages.json`.
- `scripts/generate-route-entrypoints.mjs` runs after the build: GitHub Pages serves `dist/<route>/index.html`, so each route (and each old address) gets the built page with its own title, description and canonical address. `public/404.html` sends any other address to the app.

### The badges

- Badge content lives in `src/content/badges.ts`; roles and dates come from `src/content/profile.ts`.
- Badges without a photo use a generated "specimen" card. To add a photo, run it through `scripts/badges/process-badge-photo.sh` (straightens the card, evens out the lighting, covers sensitive numbers, strips all metadata including GPS), save it to `public/badges/`, and switch the entry's `artwork` to `photo`.
- `scripts/badges/build-badges.sh --microsoft … --cern-front … --cern-back … --eth-front … --eth-back …` rebuilds every card texture from the original photos and shows the redactions used for each.
- The logos are the organizations' official SVG files (the URLs and their checksums are in `scripts/badges/logos.sh`). `scripts/badges/build-backdrop.sh` saves them for the big logos behind the badges, and `scripts/badges/build-lanyards.sh` prints them on the woven straps. Check the organizations' policies on showing their badges and logos.
- The lanyards are modeled on a real CERN one; sizes are in `src/components/badges/dimensions.ts`, and the print layout in `build-lanyards.sh` depends on them.

## Contact

federicobrancasi@gmail.com · [LinkedIn](https://linkedin.com/in/federicobrancasi) · [X](https://x.com/brancasi)
