import { useEffect, useState } from 'react';
import { badgeEntries, type BadgeEntry } from '@/content/badges';
import { useLabPage } from '../shared';

/** A variation's page: A's look (html.lab-av) plus the variation's own class, and its title. */
export function useAvPage(variant: string, title: string, scrollToTop = true) {
  useLabPage(`lab-av lab-${variant}`, title, scrollToTop);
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

export type Picture =
  | { src: string; shape: 'portrait' | 'landscape' | 'page' | 'wide' }
  | { posters: true }
  | { pages: string[] }
  | { gallery: string[]; shape?: 'photo' | 'wide' };

export function badgePicture(id: BadgeEntry['id']): Picture {
  const badge = badgeEntries.find((entry) => entry.id === id);
  return badge?.artwork.kind === 'photo'
    ? { src: badge.artwork.front, shape: badge.orientation === 'landscape' ? 'landscape' : 'portrait' }
    : { posters: true };
}

export const POSTERS: Picture = { posters: true };
/** Both CVs' first pages, side by side. */
export const CV_PICTURE: Picture = { pages: ['/cv/professional-1-700w.webp', '/cv/standard-1-700w.webp'] };
/** Nine photos of Zürich, its lake and its lights, shown one after another (see scripts/pictures/build-pictures.sh for their authors). */
export const ZURICH_PICTURE: Picture = { gallery: Array.from({ length: 9 }, (_, index) => `/pictures/zurich-${index + 1}.webp`) };
/** VS Code Insiders: Copilot Chat answering about this site's code, then the Agents window (scripts/pictures/vscode-shot.mjs). */
export const VSCODE_PICTURE: Picture = { gallery: ['/pictures/vscode-chat.webp', '/pictures/vscode-agents.webp'], shape: 'wide' };

export interface CvFile {
  id: 'professional' | 'standard';
  label: string;
  note: string;
  pdf: string;
  pages: string[];
  /** Width / height of a page. */
  ratio: number;
  size: string;
}

export const CV_FILES: CvFile[] = [
  {
    id: 'professional',
    label: 'Designed',
    note: 'Laid out to be read, with links',
    pdf: '/Federico_Brancasi_Resume_Professional.pdf',
    pages: ['/cv/professional-1.webp', '/cv/professional-2.webp'],
    ratio: 1400 / 1980,
    size: '176 KB',
  },
  {
    id: 'standard',
    label: 'ATS-friendly',
    note: 'Plain single column, for application forms and ATS',
    pdf: '/Federico_Brancasi_Resume_Standard.pdf',
    pages: ['/cv/standard-1.webp', '/cv/standard-2.webp'],
    ratio: 1400 / 1812,
    size: '112 KB',
  },
];

/** Each project's one striking fact, shown big on its card; and the order they're shown in. */
export const PROJECT_HIGHLIGHTS: Record<string, { metric: string; label: string }> = {
  'hydra-llm-router': { metric: '54%', label: 'lower cost at Claude Sonnet’s quality · EMNLP 2026' },
  'enhanced-file-explorer-chrome-extension': { metric: '1,000+', label: 'daily users · 5,000+ installs' },
  'deep-learning-book-and-visual-study-guide': { metric: '200+', label: 'custom illustrations · 100+ GitHub stars' },
  'quantdiff-mixed-precision-framework': { metric: '4 · 8 · 16', label: 'bits, chosen layer by layer' },
  'deepquant-quantization-framework': { metric: 'Int-only', label: 'models for chips without floating point' },
  'neural-anomaly-metric': { metric: 'Per image', label: 'quality scores, beyond FID and CLIP' },
};

export const PROJECT_ORDER = [
  'hydra-llm-router',
  'enhanced-file-explorer-chrome-extension',
  'deep-learning-book-and-visual-study-guide',
  'quantdiff-mixed-precision-framework',
  'deepquant-quantization-framework',
  'neural-anomaly-metric',
];

/** The work page's address for a badge: it opens with that badge hanging, in view. */
export function workPath(base: string, id?: BadgeEntry['id']): string {
  return id && id !== badgeEntries[0].id ? `${base}/work?badge=${id}` : `${base}/work`;
}

/** The organizations as their official logos (public/logos, from scripts/logos/build-inline-logos.sh). */
export const LOGOS = {
  microsoft: { src: '/logos/microsoft.svg', name: 'Microsoft', ratio: 107.87 / 23 },
  cern: { src: '/logos/cern.svg', name: 'CERN', ratio: 280.628 / 277.474 },
  eth: { src: '/logos/eth.svg', name: 'ETH Zürich', ratio: 120 / 20 },
  vscode: { src: '/logos/vscode.svg', name: 'Visual Studio Code', ratio: 1 },
} as const;
