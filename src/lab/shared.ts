import { useEffect, useLayoutEffect, useState } from 'react';
import { badgeEntries } from '@/content/badges';
import { experienceEntries, projectEntries, type ExperienceEntry, type ProjectEntry } from '@/content/profile';
import { createFontLoader } from '@/lib/fonts';

/** The design explorations' display and label faces (Inter is already on every page). */
export const loadLabFonts = createFontLoader(
  'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@500;700;800&family=JetBrains+Mono:wght@400;500;700&family=Belleza&display=swap',
  [
    '400 16px "IBM Plex Mono"',
    '500 16px "IBM Plex Mono"',
    '400 16px "Instrument Serif"',
    'italic 400 16px "Instrument Serif"',
    '800 16px "Inter Tight"',
    '400 16px "JetBrains Mono"',
    '400 16px Belleza',
  ],
);

/**
 * An exploration page: kept out of search results, titled, with the exploration's class on html (its page
 * background, in place of the site's animated one). It opens at the top, unless the page scrolls itself somewhere.
 */
export function useLabPage(htmlClass: string, title: string, scrollToTop = true) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const classes = ['lab', ...htmlClass.split(' ')];
    root.classList.add(...classes);
    return () => root.classList.remove(...classes);
  }, [htmlClass]);

  useEffect(() => {
    void loadLabFonts();
    const previousTitle = document.title;
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);
    document.title = title;
    return () => {
      robots.remove();
      document.title = previousTitle;
    };
  }, [title]);

  useEffect(() => {
    if (scrollToTop) {
      window.scrollTo(0, 0);
    }
    // Only where the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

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
export function years(period: string): [string, string] {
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

/** The organization's official logo, for the roles that have a badge. */
export function logoFor(company: string): string | null {
  const badge = badgeEntries.find((entry) => entry.experience.company === company);
  return badge ? badge.backdrop.logo : null;
}

export function experienceFor(company: string): ExperienceEntry | undefined {
  return experienceEntries.find((entry) => entry.company === company);
}

/** A handful of posters for previews, the same ones every time. */
export const PREVIEW_POSTERS = ['Arrival', 'Heat', 'Her', 'Parasite', 'The Lighthouse', 'Whiplash', 'Sicario', 'Oldboy'].map(
  (title) => `/movies/${title}.webp`,
);
