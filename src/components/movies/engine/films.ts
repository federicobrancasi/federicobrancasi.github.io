import { MOVIE_DETAILS, type MovieDetails } from '@/content/movie-details';
import { MOVIES, type Movie } from '@/content/movies';
import trailerFiles from '@/content/movie-trailers.json';
import { clamp, f2, pad3 } from './util';

/** A trailer file's entry, as scripts/movies/trailer-data.mjs writes it. */
interface TrailerFileEntry {
  file: string;
  label: string;
  /** Seconds to skip at the start (a rating card), and the length from there. */
  start: number;
  duration: number;
  /** The video's size, and the picture inside its black bars: [x, y, width, height]. */
  size: number[];
  crop: number[];
  /** Whether it can be moved through: a file whose seek points aren't keyframes freezes or goes black after a jump. */
  seekable: boolean;
}

/** One of the site's own trailer files. */
export interface FileTrailer {
  kind: 'file';
  file: string;
  title: string;
  start: number;
  duration: number;
  size: number[];
  crop: number[];
  seekable: boolean;
}

/** An official trailer on YouTube, for a film without a file. */
export interface YouTubeTrailer {
  kind: 'youtube';
  id: string;
  title: string;
  source: string;
}

export type Trailer = FileTrailer | YouTubeTrailer;

/** A film on the page: numbered A to Z, with small posters for the cases and its trailer, if there is one. */
export interface Film extends Movie, MovieDetails {
  index: number;
  no: string;
  thumb: string;
  trailer: Trailer | null;
}

const FILES: Record<string, TrailerFileEntry> = trailerFiles;

/**
 * Where the trailer files are: VITE_TRAILER_BASE (a CDN, or /@fs/… for a folder outside the project in development),
 * else the project's public/trailers in development. Without one the page plays YouTube's trailers only.
 */
function trailerBase(): string {
  const base = import.meta.env.VITE_TRAILER_BASE || (import.meta.env.DEV ? '/trailers/' : '');
  return base && !base.endsWith('/') ? `${base}/` : base;
}

/** A film missing from src/content/movie-details.ts shows with its poster and text alone. */
const NO_DETAILS: MovieDetails = { color: '#808080', directors: [], year: null, runtime: null, genres: [], countries: [], youtube: null };

function detailsOf(movie: Movie): MovieDetails {
  const details = MOVIE_DETAILS[movie.id];
  if (!details && import.meta.env.DEV) {
    console.warn(`${movie.title} (id ${movie.id}) has no entry in src/content/movie-details.ts.`);
  }
  return details ?? NO_DETAILS;
}

function trailerOf(movie: Movie & MovieDetails, base: string): Trailer | null {
  const file = FILES[String(movie.id)];
  if (base && file) {
    return {
      kind: 'file',
      file: `${base}${encodeURIComponent(file.file)}`,
      title: file.label,
      start: file.start,
      duration: file.duration,
      size: file.size,
      crop: file.crop,
      seekable: file.seekable,
    };
  }
  if (movie.youtube) {
    return { kind: 'youtube', id: movie.youtube.id, title: movie.youtube.title, source: movie.youtube.source };
  }
  return null;
}

const BASE = trailerBase();

/** The films, A to Z, numbered in that order. */
export const FILMS: readonly Film[] = MOVIES.map((movie, index) => {
  const film = { ...movie, ...detailsOf(movie) };
  return {
    ...film,
    index,
    no: pad3(index + 1),
    poster: `/movies/large/${pad3(movie.id)}.webp`,
    thumb: `/movies/thumb/${pad3(movie.id)}.webp`,
    trailer: trailerOf(film, BASE),
  };
});

export const N = FILMS.length;
export const YEARS = [
  Math.min(...FILMS.map((film) => film.year ?? 9999)),
  Math.max(...FILMS.map((film) => film.year ?? 0)),
];
export const TRAILER_COUNT = FILMS.filter((film) => film.trailer).length;

export function runtimeText(minutes: number | null): string {
  return minutes ? `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m` : '';
}

/** The letter a title files under, or # for one that starts with a number. */
export function letterOf(title: string): string {
  return /^[a-z]/i.test(title) ? title[0].toUpperCase() : '#';
}

/** A title as it goes in the address: "Amélie & Co." is amelie-and-co. */
export function slug(film: Film): string {
  return film.title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function creditsOf(film: Film): string[] {
  return [film.directors.join(' & '), film.year, runtimeText(film.runtime), film.genres.join(', '), film.countries.join(', ')]
    .filter(Boolean)
    .map(String);
}

/** The trailer's line in a film's facts: a file's length and kind ("1m 58s · Re-release trailer"), or YouTube's source. */
export function trailerFact(trailer: Trailer): string {
  if (trailer.kind === 'youtube') {
    return `${trailer.source === 'KinoCheck' ? 'KinoCheck' : 'Official'} · YouTube`;
  }
  const minutes = Math.floor(trailer.duration / 60);
  const seconds = trailer.duration % 60;
  const length = minutes ? `${minutes}m ${String(seconds).padStart(2, '0')}s` : `${seconds}s`;
  return trailer.title === 'Trailer' ? length : `${length} · ${trailer.title}`;
}

/** A hex color's hue (degrees), saturation and lightness (0 to 1). */
function hslOf(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) {
    return [0, 0, l];
  }
  const d = max - min;
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

/** The film's color at a chosen lightness, its saturation kept in check. */
export function tone(film: Film, lightness: number, maxSaturation = 0.65): string {
  const [h, s] = hslOf(film.color);
  return `hsl(${h.toFixed(1)} ${(Math.min(s, maxSaturation) * 100).toFixed(1)}% ${(lightness * 100).toFixed(1)}%)`;
}

/** The film's color made vivid, for the light it spills on the page. Greys stay grey rather than take a made-up hue. */
export function vivid(film: Film): string {
  const [h, s, l] = hslOf(film.color);
  const saturation = s < 0.08 ? s : clamp(s, 0.5, 0.85);
  return `hsl(${f2(h)} ${f2(saturation * 100)}% ${f2(clamp(l, 0.36, 0.6) * 100)}%)`;
}
