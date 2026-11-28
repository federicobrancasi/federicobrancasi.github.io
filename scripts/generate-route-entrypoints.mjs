// GitHub Pages serves dist/<route>/index.html for each route. Each gets the built index.html with its own title,
// description and canonical address (from src/site/pages.json), so links shared and crawlers see the right page
// before any script runs. The old addresses get the page they moved to; the app then sends them on.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://branca.si';
const dist = join(process.cwd(), 'dist');
const distIndex = join(dist, 'index.html');
const pages = JSON.parse(readFileSync(join(process.cwd(), 'src/site/pages.json'), 'utf8'));

const ROUTES = {
  work: '/work',
  films: '/films',
  cv: '/cv',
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
  const { title, description } = pages[path];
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

for (const [route, path] of Object.entries(ROUTES)) {
  const dir = join(dist, route);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), path === '/' ? html : forPage(path));
}
