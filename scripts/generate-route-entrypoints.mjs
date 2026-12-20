// GitHub Pages serves dist/<route>/index.html for each route. Each gets the built index.html with its own title,
// description and canonical address (src/site/pages.json; a project's page, its title and summary), so links shared
// and crawlers see the right page before any script runs. Each page also gets its text as plain HTML inside #root (scripts/static-pages.mjs), for
// crawlers that don't run JavaScript; the app replaces it when it starts. The old addresses get the page they moved
// to; the app then sends them on. llms.txt is written from the same content.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PAGE_PATHS, llmsTxt, metaFor, staticBody } from './static-pages.mjs';

const SITE = 'https://branca.si';
const dist = join(process.cwd(), 'dist');
const distIndex = join(dist, 'index.html');
const pages = JSON.parse(readFileSync(join(process.cwd(), 'src/site/pages.json'), 'utf8'));

const ROUTES = {
  // Every page but the home page (dist/index.html): work, films, cv, help and work/<slug> for each project.
  ...Object.fromEntries(PAGE_PATHS.filter((path) => path !== '/').map((path) => [path.slice(1), path])),
  // Old addresses → where they are now.
  about: '/',
  resume: '/cv',
  projects: '/work',
  badges: '/work',
  movies: '/films',
  'movies-preview': '/films',
};

if (!existsSync(distIndex)) {
  throw new Error('dist/index.html was not found. Run the Vite build before generating route entrypoints.');
}

const home = pages['/'];
const html = readFileSync(distIndex, 'utf8');
const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function forPage(path) {
  const { title, description } = metaFor(path);
  // GitHub Pages serves /cv/ from cv/index.html (and redirects /cv there): that's each page's canonical address.
  const url = new URL(path === '/' ? path : `${path}/`, SITE).toString();
  let out = html;
  const swap = (from, to) => {
    if (!out.includes(from)) throw new Error(`index.html has no ${from}`);
    out = out.split(from).join(to);
  };
  swap(escape(home.title), escape(title));
  swap(escape(home.description), escape(description));
  swap(`<link rel="canonical" href="${SITE}/" />`, `<link rel="canonical" href="${url}" />`);
  swap(`<meta property="og:url" content="${SITE}/" />`, `<meta property="og:url" content="${url}" />`);
  return out;
}

// The page's text goes in last: the swaps above replace every copy of the home page's description.
const ROOT = '<div id="root"></div>';
function withText(out, path) {
  if (!out.includes(ROOT)) throw new Error(`index.html has no ${ROOT}`);
  return out.replace(ROOT, `<div id="root">${staticBody(path)}</div>`);
}

for (const [route, path] of Object.entries(ROUTES)) {
  const dir = join(dist, route);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), withText(path === '/' ? html : forPage(path), path));
}
writeFileSync(distIndex, withText(html, '/'));
writeFileSync(join(dist, 'llms.txt'), llmsTxt());

// public/sitemap.xml is written by hand (each page's lastmod is when it really changed); say which pages it misses.
const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
const missing = PAGE_PATHS.filter((path) => !sitemap.includes(`<loc>${SITE}${path === '/' ? '/' : `${path}/`}</loc>`));
if (missing.length) console.warn(`public/sitemap.xml is missing: ${missing.join(', ')}`);
