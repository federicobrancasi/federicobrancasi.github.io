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

A monochrome editorial look (black or white, film grain, Inter for reading and Instrument Serif for the voice), centered and made for phones first. Every page has the same header (name, Work · Films · CV · How I can help, Dark · Light) and footer (the time in Zürich, links). The dark or light choice is site-wide and remembered (`src/lib/theme.ts`).

- **`/`**: one sentence whose words are the links. Microsoft, CERN and ETH are their logos (`public/logos`, official files saved by `scripts/logos/build-inline-logos.sh`); CERN's name is in Optima (Belleza where it isn't installed); VS Code is its icon and its name in Segoe UI where the visitor has it, else Selawik (`public/fonts`). With a mouse, a picture follows the pointer over the links: the badge, the film posters, both CVs, Zürich's photos landing like prints (`public/pictures`, from Wikimedia Commons; `scripts/pictures/build-pictures.sh` lists each author and license) and VS Code Insiders (`scripts/pictures/vscode-shot.mjs`). On touch screens the logos are in color. A hand-written "hello" plays on the first visit (`src/components/intro`; `?intro` replays it).
- **`/work`**: the badges on 3D lanyards (`src/components/badges`, React Three Fiber and Rapier), one per scroll, with what each role was beside them; then the projects as a bento (`src/site/projects`), each tile starting from the problem it answers. The home page's logos open it on that badge (`?badge=cern`).
- **`/work/<slug>`**: each project's own page (`src/site/pages/Project.tsx`), from its entry in `src/content/profile.ts`: the problem, how it works, what came of it and my part. The bento's titles open them.
- **`/help`**: how I can help with AI (`src/site/pages/Help.tsx`, text in `src/content/help.ts`): what I help with, what I've done, and how to reach me. The home sentence links it.
- **`/films`**: the films on a 3D shelf, with their trailers (`src/components/movies`). Without WebGL 2 it's a grid of posters.
- **`/cv`**: the two PDFs as tiles to download (page images in `public/cv`, made by `scripts/cv/render-pages.sh`), then the CV as text: a row per entry with its organization's logo (`src/site/cvlogos.ts`, files saved by `scripts/logos/build-cv-logos.sh`), which takes that organization's colour when hovered or opened, and on phones as it scrolls in.

The old addresses (`/about`, `/resume`, `/projects`, `/badges`, `/movies`, `/movies-preview`) send visitors on to these.

## Where things are

- `src/content`: the CV (`profile.ts`), badges, films and trailers. The pages read everything from here.
- `src/site`: the pages (`pages/`), header, footer and hover picture (`shell.tsx`), the home sentence (`inline.tsx`), the CV text and the projects. Each page's title and description are in `src/site/pages.json`.
- `scripts/generate-route-entrypoints.mjs` runs after the build: GitHub Pages serves `dist/<route>/index.html`, so each route (and each old address) gets the built page with its own title, description and canonical address. It also puts each page's text inside `#root` as plain HTML (`scripts/static-pages.mjs`, from the same content files), for AI and search crawlers that don't run JavaScript; the app replaces it when it starts, and `index.html` keeps it out of sight until then. The same script writes `llms.txt`, and warns when a page is missing from `public/sitemap.xml` (written by hand, so each page's lastmod is when it really changed: add a new project's `/work/<slug>/` there). `public/404.html` sends any other address to the app.
- `index.html` holds the structured data (JSON-LD): the person, the HyDRA paper and the St.Gallen lecture, linked to each other.
- Visits are counted by GoatCounter (federicobrancasi.goatcounter.com, no cookies): the script in `index.html` counts the page a visit lands on and where it came from (chatgpt.com, perplexity.ai and so on, or `?utm_source=`), and `PageViews` in `src/App.tsx` counts the pages opened inside the site. Nothing is counted on localhost.

### Trailers

The films page plays its trailers from files (`src/content/movie-trailers.json`, made by `scripts/movies/trailer-data.mjs`), or from YouTube for a film without one. The files (about 2.8 GB) are never committed, and GitHub Pages can't serve them: a published site is at most 1 GB. They live in a Cloudflare R2 bucket, which has 10 GB free and charges nothing for traffic. The build reads where they are from `VITE_TRAILER_BASE`; without it the page plays YouTube's trailers only.

Setting it up once:

1. Move branca.si's DNS to Cloudflare (free plan): add the site in the Cloudflare dashboard, copy its DNS records over (the four GitHub Pages `A` records, `www` and any mail records), and switch the nameservers at the registrar (now OVH). Cloudflare can connect a custom domain to a bucket only on a zone it hosts. Keep the GitHub Pages records "DNS only" (grey cloud), so GitHub keeps issuing the site's certificate.
2. In R2, create a bucket (for example `branca-media`) and, under Settings → Custom Domains, connect `media.branca.si`.
3. Upload: `npx wrangler login`, then `node scripts/movies/upload-trailers.mjs --bucket branca-media --folder <trailers folder>`. Add `--dry-run` first to see what it sends, or `--only "Heat.mp4"` to resend one file.
4. In the GitHub repository, Settings → Secrets and variables → Actions → Variables, set `VITE_TRAILER_BASE` to `https://media.branca.si/trailers/`. The deploy workflow passes it to the build.

The player is a plain `<video>`, so the bucket needs no CORS rule. In development, `VITE_TRAILER_BASE=/@fs/<folder>/` in `.env.development.local` plays them from a local folder. The trailers belong to their studios: to stop serving one, delete its entry from `movie-trailers.json` and the film plays its YouTube trailer, if it has one.

### The badges

- Badge content lives in `src/content/badges.ts`; roles and dates come from `src/content/profile.ts`.
- Badges without a photo use a generated "specimen" card. To add a photo, run it through `scripts/badges/process-badge-photo.sh` (straightens the card, evens out the lighting, covers sensitive numbers, strips all metadata including GPS), save it to `public/badges/`, and switch the entry's `artwork` to `photo`.
- `scripts/badges/build-badges.sh --microsoft … --cern-front … --cern-back … --eth-front … --eth-back …` rebuilds every card texture from the original photos and shows the redactions used for each.
- The logos are the organizations' official SVG files (the URLs and their checksums are in `scripts/badges/logos.sh`). `scripts/badges/build-backdrop.sh` saves them for the big logos behind the badges, and `scripts/badges/build-lanyards.sh` prints them on the woven straps. Check the organizations' policies on showing their badges and logos.
- The lanyards are modeled on a real CERN one; sizes are in `src/components/badges/dimensions.ts`, and the print layout in `build-lanyards.sh` depends on them.

## Contact

federicobrancasi@gmail.com · [LinkedIn](https://linkedin.com/in/federicobrancasi) · [X](https://x.com/brancasi)
