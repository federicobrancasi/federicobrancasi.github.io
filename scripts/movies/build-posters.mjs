// Makes the 3D films page's posters from the full-size ones in public/movies: 256 px wide for the cases in the tray,
// 768 px for the film under the light and an open film. A poster is never enlarged.
// Run it after adding or changing a poster (with --force to remake them all): node scripts/movies/build-posters.mjs
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const SIZES = { thumb: 256, large: 768 };
const QUALITY = 80;
const PUBLIC = 'public';
const OUTPUT = join(PUBLIC, 'movies');
const force = process.argv.includes('--force');

/** The films' ids and posters, read from the film list (the script runs without a TypeScript loader). */
function readFilms() {
  const source = readFileSync('src/content/movies.ts', 'utf8');
  const unquote = (literal) =>
    literal.startsWith('"') ? JSON.parse(literal) : literal.slice(1, -1).replace(/\\(.)/g, '$1');
  const films = [...source.matchAll(/\bid: (?<id>\d+),[^{}]*?\bposter: (?<poster>'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/g)].map(
    ({ groups }) => ({ id: Number(groups.id), poster: unquote(groups.poster) }),
  );
  const ids = source.match(/^ {4}id: \d+,$/gm) ?? [];
  if (films.length === 0 || films.length !== ids.length) {
    throw new Error(`Found ${films.length} posters for ${ids.length} films in src/content/movies.ts.`);
  }
  return films;
}

const name = (id) => `${String(id).padStart(3, '0')}.webp`;
let made = 0;
for (const film of readFilms()) {
  const input = join(PUBLIC, film.poster);
  for (const [size, width] of Object.entries(SIZES)) {
    const directory = join(OUTPUT, size);
    const output = join(directory, name(film.id));
    if (!force && existsSync(output) && statSync(output).mtimeMs >= statSync(input).mtimeMs) {
      continue;
    }
    mkdirSync(directory, { recursive: true });
    await sharp(input).resize({ width, withoutEnlargement: true }).webp({ quality: QUALITY, effort: 6 }).toFile(output);
    made++;
  }
}
console.log(made ? `Made ${made} posters in ${OUTPUT}/{${Object.keys(SIZES).join(',')}}.` : 'The posters are up to date.');
