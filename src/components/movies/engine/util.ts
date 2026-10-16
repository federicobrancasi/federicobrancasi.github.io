/** Small helpers for the films page: easing and interpolation, numbers and text. */

export const TAU = Math.PI * 2;
export const DEG = Math.PI / 180;

export function clamp(value: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Moves `from` toward `to` at a rate that doesn't depend on the frame rate. */
export function damp(from: number, to: number, lambda: number, dt: number): number {
  return from + (to - from) * (1 - Math.exp(-lambda * dt));
}

export function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Where `p` is between `a` and `b`, from 0 to 1. */
export function span(p: number, a: number, b: number): number {
  return clamp((p - a) / (b - a), 0, 1);
}

/** The remainder of n / m, never negative. */
export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function pad3(n: number): string {
  return String(n).padStart(3, '0');
}

export function f2(n: number): string {
  return n.toFixed(2);
}

/** Seconds as mm:ss. */
export function clock(seconds: number): string {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

/** Seconds as a screen reader says them: "1 minute 5 seconds". */
export function spokenTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  const parts = minutes ? [`${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`] : [];
  if (rest || !minutes) {
    parts.push(`${rest} ${rest === 1 ? 'second' : 'seconds'}`);
  }
  return parts.join(' ');
}

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

/** Text made safe to put in HTML. */
export function esc(text: string | number): string {
  return String(text).replace(/[&<>"]/g, (c) => ENTITIES[c]);
}

/**
 * How the page is laid out, by the window's shape: `sideways` for a phone on its side (or any short, wide window),
 * `phone` for one held upright, `upright` for a tablet held upright (any tall window wider than a phone), and `desk`
 * for everything else.
 */
export type Layout = 'phone' | 'sideways' | 'upright' | 'desk';

/** The media queries for the layouts, tried in this order. Keep in step with the ones in nocturne.css. */
const LAYOUTS: readonly [Exclude<Layout, 'desk'>, string][] = [
  ['sideways', '(orientation: landscape) and (height <= 500px)'],
  ['phone', '(width <= 760px)'],
  ['upright', '(orientation: portrait)'],
];

export function layout(): Layout {
  return LAYOUTS.find(([, query]) => matchMedia(query).matches)?.[0] ?? 'desk';
}

/** Whether the layout is a phone's, held either way: its textures are made smaller. */
export function handheld(which: Layout): boolean {
  return which === 'phone' || which === 'sideways';
}

export function prefersReducedMotion(): boolean {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}
