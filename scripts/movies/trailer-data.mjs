// Writes src/content/movie-trailers.json, the films page's trailer files:
// { id: { file, label, start, duration, size, crop, seekable } }.
// It reads the trailer downloader's manifest.json and the files next to it, with ffmpeg and ffprobe:
// - crop: the picture inside the video's size, without baked-in black bars;
// - start: past a green "approved for all audiences" card at the start, if there is one and the picture can start there;
// - duration: the file's length after that, in whole seconds as the player's clock shows it (IMDb's "m:ss" is rounded);
// - label: what kind of trailer it is, from its IMDb title;
// - seekable: whether the trailer's slider can move it, which needs every seek point to be a true keyframe.
// Run it after downloading or replacing trailers: node scripts/movies/trailer-data.mjs [trailers folder, default public/trailers]
// Re-encoding a file gives it true keyframes, 2 s apart, so it can start past its card and be moved through, with its
// frames' times and its sound as they were:
// ffmpeg -i in.mp4 -c:v libx264 -preset slow -tune film -crf 18 -pix_fmt yuv420p -g 48 -fps_mode passthrough
//   -enc_time_base:v demux -c:a copy -movflags +faststart out.mp4
import { execFile } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { basename, join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const folder = process.argv[2] ?? 'public/trailers';
const OUTPUT = 'src/content/movie-trailers.json';

// Files that aren't the film's trailer (a list video, a featurette) get none. (Heat's was IMDb's "25 Movies That Make
// Us Love L.A." until it was replaced with the Coral Gables Art Cinema re-release trailer.)
const WRONG = new Set([]);
// The brightest luma that still counts as black bar. Some old transfers lift their bars to ~30 (The Big Lebowski,
// Reservoir Dogs, The Mule) or have dusty film black (Planet of the Apes), so those use the higher limit. Checked by eye:
// the higher limit everywhere would crop into dark films like The Lighthouse.
const BAR_LIMIT = 24;
const LIFTED_LIMIT = 40;
const LIFTED = new Set([42, 84, 86, 99]);
const LABELS = [
  [/get tickets|now playing|tv spot/i, 'TV spot'],
  [/blu-?ray/i, 'Blu-ray trailer'],
  [/criterion/i, 'Criterion trailer'],
  [/anniversary edition/i, 'DVD trailer'],
  [/anniversary|re-?release|70mm/i, 'Re-release trailer'],
  [/awards/i, 'Awards trailer'],
  [/cannes/i, 'Cannes trailer'],
  [/bande-annonce/i, 'French trailer'],
  [/international/i, 'International trailer'],
  [/\buk\b/i, 'UK trailer'],
  [/u\.s\./i, 'US trailer'],
  [/final/i, 'Final trailer'],
  [/teaser/i, 'Teaser'],
];

function label(videoTitle) {
  const match = LABELS.find(([pattern]) => pattern.test(videoTitle));
  if (match) {
    return match[1];
  }
  const named = /^"(?<name>[^"]+)" trailer$/i.exec(videoTitle);
  return named ? `“${named.groups.name}” trailer` : 'Trailer';
}

async function probe(path) {
  const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height:format=duration', '-select_streams', 'v:0', '-of', 'json', path]);
  const { streams, format } = JSON.parse(stdout);
  return { width: streams[0].width, height: streams[0].height, length: Number(format.duration) };
}

/** ffprobe's lines about the video stream, each split into its fields. */
async function videoLines(path, args) {
  const { stdout } = await run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', ...args, '-of', 'csv=p=0', path], { maxBuffer: 64 * 1024 * 1024 });
  return stdout.trim().split('\n').map((line) => line.split(','));
}

/** The most common value; ties go to the looser edge, as a sliver of bar is better than cutting picture. */
function mode(values, loose) {
  const counts = new Map();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  const best = Math.max(...counts.values());
  return { value: loose(...[...counts].filter(([, count]) => count === best).map(([value]) => value)), agree: best };
}

/**
 * The picture's box [x, y, w, h], with ffmpeg's cropdetect on every frame at 2 fps. Each edge is the one most frames
 * agree on: bright footage all lands on the exact letterbox edge, while studio logos, rating cards, watermarks in the
 * bars and dark scenes scatter either side of it, so they're outvoted instead of widening the box.
 */
async function crop(path, width, height, limit) {
  const { stderr } = await run(
    'ffmpeg',
    ['-hide_banner', '-nostats', '-i', path, '-an', '-vf', `fps=2,cropdetect=limit=${limit}:round=2:reset=1`, '-f', 'null', '-'],
    { maxBuffer: 64 * 1024 * 1024 },
  );
  const boxes = [];
  for (const match of stderr.matchAll(/x1:(?<x1>\d+) x2:(?<x2>\d+) y1:(?<y1>\d+) y2:(?<y2>\d+)/g)) {
    const { x1, x2, y1, y2 } = Object.fromEntries(Object.entries(match.groups).map(([key, value]) => [key, Number(value)]));
    // Black frames and small captions on black say nothing about where the picture's edges are.
    if (x2 > x1 && y2 > y1 && (x2 - x1 + 1) * (y2 - y1 + 1) > 0.3 * width * height) {
      boxes.push([x1, y1, x2 + 1, y2 + 1]);
    }
  }
  if (boxes.length === 0) {
    return { box: [0, 0, width, height], agree: 0 };
  }
  const edges = [Math.min, Math.min, Math.max, Math.max].map((loose, side) => mode(boxes.map((box) => box[side]), loose));
  // Snapped to even pixels, outwards.
  const left = Math.floor(edges[0].value / 2) * 2;
  const top = Math.floor(edges[1].value / 2) * 2;
  const right = Math.min(width, Math.ceil(edges[2].value / 2) * 2);
  const bottom = Math.min(height, Math.ceil(edges[3].value / 2) * 2);
  return { box: [left, top, right - left, bottom - top], agree: Math.min(...edges.map((edge) => edge.agree)) / boxes.length };
}

const FPS = 4;
const STRIP = { seconds: 15, width: 16, height: 9 };
const FRAME = STRIP.width * STRIP.height * 3;

/** What the strip-sized RGB frame at `start` in `frames` shows: G (a green rating card), K (black) or . (picture). */
function letter(frames, start) {
  const [r, g, b] = [0, 1, 2].map((channel) => {
    let sum = 0;
    for (let i = start + channel; i < start + FRAME; i += 3) {
      sum += frames[i];
    }
    return sum / (STRIP.width * STRIP.height);
  });
  return Math.max(r, g, b) < 14 ? 'K' : g > 45 && g > 1.6 * r && g > 1.25 * b ? 'G' : '.';
}

/** How the trailer opens, a letter a frame at 4 fps. */
async function leadIn(path) {
  const { stdout } = await run(
    'ffmpeg',
    ['-v', 'error', '-t', String(STRIP.seconds), '-i', path, '-vf', `fps=${FPS},scale=${STRIP.width}:${STRIP.height}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
    { encoding: 'buffer', maxBuffer: 16 * 1024 * 1024 },
  );
  let strip = '';
  for (let start = 0; start + FRAME <= stdout.length; start += FRAME) {
    strip += letter(stdout, start);
  }
  return strip;
}

/** Seconds to skip: a green card starting in the first 2 s, allowing short dropouts in older, grainy cards. */
function cardEnd(strip) {
  const first = strip.indexOf('G');
  if (first < 0 || first > 2 * FPS) {
    return 0;
  }
  let last = first;
  for (let k = first; k < strip.length && k - last <= 4; k++) {
    if (strip[k] === 'G') {
      last = k;
    }
  }
  return (last + 1) / FPS;
}

/**
 * The card's end to the frame, from the strip's quarter second. Chrome shows the frame a time falls in, so a start
 * in the card's last frames shows a flash of it, as the trailer starts and when its slider goes back to the start:
 * such a start moves on to the first frame after the card, past its first millisecond, which Chrome's rounding to
 * microseconds could otherwise put back in the card.
 */
async function pastCard(path, time) {
  if (!time) {
    return 0;
  }
  const { stdout, stderr } = await run(
    'ffmpeg',
    ['-v', 'info', '-t', String(time + 1 / FPS), '-i', path, '-vf', `trim=start=${Math.max(0, time - 1 / FPS)},scale=${STRIP.width}:${STRIP.height}:flags=area,showinfo`, '-fps_mode', 'passthrough', '-an', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
    { encoding: 'buffer', maxBuffer: 16 * 1024 * 1024 },
  );
  const times = [...stderr.toString().matchAll(/\bn: *\d+ +pts: *-?\d+ +pts_time:(?<at>[\d.]+)/g)].map((match) => Number(match.groups.at));
  const last = times.findLastIndex((_, k) => letter(stdout, k * FRAME) === 'G');
  const after = last < 0 ? undefined : times[last + 1];
  const start = after === undefined ? 0 : Math.ceil(after * 1000 + 0.5) / 1000;
  return start > time ? start : time;
}

/**
 * Where the picture can start, at or before `time`. Chrome decodes from the last seek point (MP4 sync sample) at or
 * before it, and only gets a picture if that's a true keyframe (an IDR frame): some of IMDb's encodes mark plain
 * I-frames as seek points, and started past one of those, the trailer plays black. Such a start goes back to the last
 * keyframe, which can be 0, showing the card.
 */
async function pictureFrom(path, time) {
  if (!time) {
    return 0;
  }
  const read = (entries) => videoLines(path, ['-read_intervals', `%+${time + 1}`, '-show_entries', entries]);
  const [packets, frames] = await Promise.all([read('packet=pts_time,flags'), read('frame=key_frame,pts_time')]);
  const seekPoint = packets.filter(([at, flags]) => flags?.startsWith('K') && Number(at) <= time).map(([at]) => Number(at)).pop() ?? 0;
  const keyframes = frames.filter(([key, at]) => key === '1' && Number(at) <= time).map(([, at]) => Number(at));
  return keyframes.some((at) => Math.abs(at - seekPoint) < 1e-3) ? time : (keyframes.pop() ?? 0);
}

/**
 * Whether the trailer can be moved through: whether every seek point is a true keyframe. Chrome decodes a jump from
 * the last seek point before it, and from a plain I-frame its picture freezes or goes black while the sound plays on
 * (Safari copes). Only the keyframes are decoded, so the whole file takes a moment.
 */
async function seekable(path) {
  const [packets, frames] = await Promise.all([
    videoLines(path, ['-show_entries', 'packet=pts_time,flags']),
    videoLines(path, ['-skip_frame', 'nokey', '-show_entries', 'frame=key_frame,pts_time']),
  ]);
  const keyframes = new Set(frames.filter(([key]) => key === '1').map(([, at]) => Number(at).toFixed(3)));
  return packets.every(([at, flags]) => !flags?.startsWith('K') || keyframes.has(Number(at).toFixed(3)));
}

async function describe(entry) {
  const file = basename(entry.trailerFile);
  const path = join(folder, file);
  const { width, height, length } = await probe(path);
  const [picture, strip, canSeek] = await Promise.all([crop(path, width, height, LIFTED.has(entry.id) ? LIFTED_LIMIT : BAR_LIMIT), leadIn(path), seekable(path)]);
  const card = await pastCard(path, cardEnd(strip));
  const start = await pictureFrom(path, card);
  return {
    id: entry.id,
    agree: picture.agree,
    shown: start < card,
    trailer: { file, label: label(entry.videoTitle), start, duration: Math.floor(length - start), size: [width, height], crop: picture.box, seekable: canSeek },
  };
}

async function inParallel(items, task) {
  const results = [];
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await task(items[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(8, availableParallelism()) }, worker));
  return results;
}

const manifest = JSON.parse(readFileSync(join(folder, 'manifest.json'), 'utf8'));
const missing = manifest.filter((entry) => !WRONG.has(entry.id) && !existsSync(join(folder, basename(entry.trailerFile))));
const entries = manifest.filter((entry) => !WRONG.has(entry.id) && !missing.includes(entry));
const results = (await inParallel(entries, describe)).sort((a, b) => a.id - b.id);

const lines = results.map(({ id, trailer }) => `${JSON.stringify(String(id))}:${JSON.stringify(trailer)}`);
writeFileSync(OUTPUT, `{\n${lines.join(',\n')}\n}\n`);

const skips = results.filter(({ trailer }) => trailer.start).map(({ trailer }) => `${trailer.file.replace(/\.mp4$/, '')} ${trailer.start}s`);
console.log(`Wrote ${results.length} trailers to ${OUTPUT}; ${skips.length} skip a rating card: ${skips.join(', ')}.`);
const shown = results.filter(({ shown }) => shown).map(({ trailer }) => trailer.file);
if (shown.length) {
  console.log(`Start on their card, with no keyframe after it to start the picture from (re-encoding them would fix it): ${shown.join(', ')}.`);
}
const fixed = results.filter(({ trailer }) => !trailer.seekable).map(({ trailer }) => trailer.file);
if (fixed.length) {
  console.log(`Can't be moved through, their seek points not being keyframes (re-encoding them would fix it): ${fixed.join(', ')}.`);
}
if (missing.length) {
  console.log(`No file for: ${missing.map((entry) => entry.title).join(', ')}.`);
}
const unsure = results.filter(({ agree }) => agree < 0.5).map(({ trailer }) => trailer.file);
if (unsure.length) {
  console.log(`Worth checking the crop by eye (most frames disagree on an edge): ${unsure.join(', ')}.`);
}
