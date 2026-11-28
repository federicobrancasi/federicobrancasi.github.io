// Uploads the films page's trailer files to a Cloudflare R2 bucket, which serves them to the site (GitHub Pages can't:
// a published site is at most 1 GB, and the trailers are about 2.6 GB). Only the files the page uses are sent: those
// in src/content/movie-trailers.json.
//
// Once: `npx wrangler login`, then create the bucket and connect a domain to it (see the README, "Trailers").
// Then: node scripts/movies/upload-trailers.mjs --bucket <name> [--folder public/trailers] [--prefix trailers/]
//       [--only "Heat.mp4,Alien.mp4"] [--dry-run]
// The site then plays them from VITE_TRAILER_BASE=https://<domain>/<prefix>.
import { execFile } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const arg = (name, fallback) => {
  const index = process.argv.indexOf(`--${name}`);
  return index > -1 ? process.argv[index + 1] : fallback;
};
const bucket = arg('bucket');
const folder = arg('folder', 'public/trailers');
const prefix = arg('prefix', 'trailers/');
const only = arg('only')?.split(',').map((name) => name.trim());
const dryRun = process.argv.includes('--dry-run');
const PARALLEL = 4;

if (!bucket) {
  console.error('Usage: node scripts/movies/upload-trailers.mjs --bucket <name> [--folder public/trailers] [--dry-run]');
  process.exit(1);
}

const entries = Object.values(JSON.parse(readFileSync('src/content/movie-trailers.json', 'utf8')));
const files = [...new Set(entries.map((entry) => entry.file))].filter((file) => !only || only.includes(file));
const missing = files.filter((file) => !existsSync(join(folder, file)));
if (missing.length) {
  console.error(`Missing in ${folder}: ${missing.join(', ')}`);
  process.exit(1);
}

const total = files.reduce((sum, file) => sum + statSync(join(folder, file)).size, 0);
console.log(`${files.length} trailers, ${(total / 1e9).toFixed(2)} GB, to r2://${bucket}/${prefix}${dryRun ? ' (dry run)' : ''}`);

let done = 0;
const failed = [];
async function upload(file) {
  // Cloudflare's firewall rejects some addresses outright (a key with "..." in it): use plain file names.
  const args = [
    '--yes',
    'wrangler',
    'r2',
    'object',
    'put',
    `${bucket}/${prefix}${file}`,
    '--file',
    join(folder, file),
    '--content-type',
    'video/mp4',
    // A week: a replaced trailer shows within days, and visitors don't download the same file twice.
    '--cache-control',
    'public, max-age=604800',
    '--remote',
  ];
  for (let attempt = 1; !dryRun; attempt += 1) {
    try {
      await run('npx', args, { maxBuffer: 1 << 24 });
      break;
    } catch (error) {
      if (attempt === 3) {
        failed.push(file);
        console.log(`  failed  ${file}: ${String(error.stderr ?? error.message).split('\n').find((line) => line.trim()) ?? ''}`);
        return;
      }
    }
  }
  done += 1;
  console.log(`${String(done).padStart(3)}/${files.length}  ${file}`);
}

const queue = [...files];
await Promise.all(
  Array.from({ length: PARALLEL }, async () => {
    for (let file = queue.shift(); file; file = queue.shift()) {
      await upload(file);
    }
  }),
);
if (failed.length) {
  console.log(`${failed.length} failed. Send them again with --only "${failed.join(',')}"`);
  process.exit(1);
}
console.log(dryRun ? 'Dry run: nothing was sent.' : 'Done.');
