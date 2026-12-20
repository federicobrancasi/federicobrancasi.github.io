import { useEffect, useState } from 'react';
import { MOVIES } from '@/content/movies';
import { projectEntries, type ProjectEntry } from '@/content/profile';
import pages from './pages.json';

const SITE_URL = 'https://branca.si';
const IMAGE = `${SITE_URL}/android-chrome-512x512.png`;

export interface PageMeta {
  title: string;
  description: string;
  /** The page's address on the site, e.g. "/cv". */
  path: string;
  /** Kept out of search results (the not-found page). */
  noindex?: boolean;
}

const setMeta = (key: 'name' | 'property', id: string, content: string) => {
  let meta = document.head.querySelector<HTMLMetaElement>(`meta[${key}="${id}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(key, id);
    document.head.appendChild(meta);
  }
  meta.content = content;
};

const setCanonical = (href: string) => {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = href;
};

/** Each page's title and description (pages.json, also used for the pages' HTML files at build time). */
export const PAGES = Object.fromEntries(
  Object.entries(pages).map(([path, meta]) => [path, { ...meta, path }]),
) as Record<keyof typeof pages, PageMeta>;

/**
 * A page of the site: its title, description, canonical address and link previews. It opens at the top, unless the
 * page scrolls itself somewhere.
 */
export function useSitePage({ title, description, path, noindex = false }: PageMeta, scrollToTop = true) {
  useEffect(() => {
    // GitHub Pages serves /cv/ (from cv/index.html) and redirects /cv there, so that's the page's address.
    const url = new URL(path === '/' || path.endsWith('/') ? path : `${path}/`, SITE_URL).toString();
    document.title = title;
    if (!noindex) setCanonical(url);
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', IMAGE);
    setMeta('name', 'twitter:card', 'summary');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', IMAGE);
    if (!noindex) return;
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex';
    document.head.appendChild(robots);
    return () => robots.remove();
  }, [title, description, path, noindex]);

  useEffect(() => {
    if (scrollToTop) {
      window.scrollTo(0, 0);
    }
    // Only where the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Matches a media query, live. */
export function useMedia(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const list = window.matchMedia(query);
    const update = () => setMatches(list.matches);
    update();
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, [query]);
  return matches;
}

/** Whether the visitor can hover (a mouse or trackpad) rather than only tap. */
export const useCanHover = () => useMedia('(hover: hover) and (pointer: fine)');

/** The time in Zürich, updated every few seconds. */
export function useZurichTime(): string {
  const format = () =>
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit' }).format(new Date());
  const [time, setTime] = useState(format);
  useEffect(() => {
    const timer = window.setInterval(() => setTime(format()), 15000);
    return () => window.clearInterval(timer);
  }, []);
  return time;
}

/** "February 2026 - Present" → ["2026", "now"]; "January 2025 - July 2025" → ["2025", "2025"]. */
function years(period: string): [string, string] {
  const [from, to = ''] = period.split(' - ');
  const year = (part: string) => (/present/i.test(part) ? 'now' : (part.match(/\d{4}/)?.[0] ?? ''));
  return [year(from), year(to)];
}

/** "2026 — now", or a single year when it starts and ends in the same one. */
export function yearSpan(period: string, dash = '—'): string {
  const [from, to] = years(period);
  return from === to ? from : `${from} ${dash} ${to}`;
}

/** "February 2026 - Present" → "Feb 2026 – Present". */
export function shortPeriod(period: string): string {
  return period
    .replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/g, (month) =>
      month.slice(0, 3),
    )
    .replace(' - ', ' – ');
}

const PROJECTS_BY_COMPANY: Record<string, string[]> = {
  CERN: ['quantdiff-mixed-precision-framework', 'neural-anomaly-metric'],
  'ETH Zurich': ['deepquant-quantization-framework'],
  'University of Trento': ['deep-learning-book-and-visual-study-guide'],
};

/** The projects that came out of a role. */
export function projectsFor(company: string): ProjectEntry[] {
  return (PROJECTS_BY_COMPANY[company] ?? []).flatMap((slug) => projectEntries.filter((project) => project.slug === slug));
}

/** A project's own page (/work/<slug>): its title and summary. scripts/static-pages.mjs writes the same into its HTML file. */
export const projectPage = (project: ProjectEntry): PageMeta => ({
  title: `${project.title} | Federico Brancasi`,
  description: project.summary,
  path: `/work/${project.slug}`,
});

/** A handful of posters for previews, the same ones every time. */
const PREVIEW_TITLES = ['Arrival', 'Heat', 'Her', 'Parasite', 'The Lighthouse', 'Whiplash', 'Sicario', 'Oldboy'];
const posterOf = (size: 'thumb' | 'large', title: string) => {
  const id = MOVIES.find((movie) => movie.title === title)?.id ?? 0;
  return `/movies/${size}/${String(id).padStart(3, '0')}.webp`;
};

/** The posters at 768 px wide (scripts/movies/build-posters.mjs), sharp by the pointer and a fraction of the full ones. */
export const PREVIEW_POSTERS = PREVIEW_TITLES.map((title) => posterOf('large', title));

/** The same posters small (256 px wide), for the fan inside the sentence. */
export const PREVIEW_THUMBS = PREVIEW_TITLES.map((title) => posterOf('thumb', title));
