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

/** Whether the page is laid out for a phone. */
export function phone(): boolean {
  return innerWidth <= 760;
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
