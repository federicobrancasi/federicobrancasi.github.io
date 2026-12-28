import type React from 'react';
import { badgeEntries, type BadgeEntry } from '@/content/badges';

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
/** When the CVs last changed. It's in their files' addresses, so browsers don't show the old ones they saved: change it with every new PDF. */
const CV_VERSION = '2026-12-28';
export const cvFile = (path: string) => `${path}?v=${CV_VERSION}`;
/** Both CVs' first pages, side by side. */
export const CV_PICTURE: Picture = { pages: [cvFile('/cv/professional-1-700w.webp'), cvFile('/cv/standard-1-700w.webp')] };
/** Nine photos of Zürich, its lake and its lights, landing like prints (scripts/pictures/build-pictures.sh lists their authors). */
export const ZURICH_PICTURE: Picture = { gallery: Array.from({ length: 9 }, (_, index) => `/pictures/zurich-${index + 1}.webp`) };
/** VS Code Insiders: Copilot Chat answering about this site's code, then the Agents window (scripts/pictures/vscode-shot.mjs). */
export const VSCODE_PICTURE: Picture = { gallery: ['/pictures/vscode-chat.webp', '/pictures/vscode-agents.webp'], shape: 'wide' };
/** The guest lecture at the University of St.Gallen (its YouTube thumbnail), for "how I can help with AI". */
export const HELP_PICTURE: Picture = { src: '/pictures/st-gallen-lecture.webp', shape: 'landscape' };
/** Every picture of the home sentence, loaded while the page is idle. */
export const HOME_PICTURES: Picture[] = [
  badgePicture('microsoft'),
  badgePicture('cern'),
  badgePicture('eth'),
  ZURICH_PICTURE,
  VSCODE_PICTURE,
  HELP_PICTURE,
  CV_PICTURE,
];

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
    pdf: cvFile('/Federico_Brancasi_Resume_Professional.pdf'),
    pages: [cvFile('/cv/professional-1.webp'), cvFile('/cv/professional-2.webp')],
    ratio: 1400 / 1980,
    size: '116 KB',
  },
  {
    id: 'standard',
    label: 'ATS-friendly',
    note: 'Plain single column, for application forms and ATS',
    pdf: cvFile('/Federico_Brancasi_Resume_Standard.pdf'),
    pages: [cvFile('/cv/standard-1.webp'), cvFile('/cv/standard-2.webp')],
    ratio: 1400 / 1980,
    size: '42 KB',
  },
];

/** When each version is the one to send. */
export const WHEN: Record<CvFile['id'], string> = {
  professional: 'For people: recruiters, hiring managers, anyone reading it. Links and a little design.',
  standard: 'For machines: application forms and applicant tracking systems, which read plain single-column text best.',
};

/** The same, in a few words, for the small tiles on phones. */
export const FOR: Record<CvFile['id'], string> = {
  professional: 'For people reading it',
  standard: 'For application systems',
};

/** The work page's address for a badge: it opens with that badge hanging, in view. */
export function workPath(id?: BadgeEntry['id']): string {
  return id && id !== badgeEntries[0].id ? `/work?badge=${id}` : '/work';
}

/** The organizations as their official logos (public/logos, from scripts/logos/build-inline-logos.sh). */
export const LOGOS = {
  microsoft: { src: '/logos/microsoft.svg', name: 'Microsoft', ratio: 107.87 / 23 },
  cern: { src: '/logos/cern.svg', name: 'CERN', ratio: 280.628 / 277.474 },
  eth: { src: '/logos/eth.svg', name: 'ETH Zürich', ratio: 120 / 20 },
  vscode: { src: '/logos/vscode.svg', name: 'Visual Studio Code', ratio: 1 },
} as const;

/** How each print lands on the stack: a small turn and shift, never the same twice in a row. */
export const PRINT_POSES = [
  [-6, -10, 4],
  [5, 12, -6],
  [-2, -4, -10],
  [8, 16, 6],
  [-9, -14, -2],
  [3, 6, 10],
  [-4, 10, -8],
  [7, -12, 2],
  [-7, 4, 8],
].map(([turn, x, y]) => ({ '--turn': `${turn}deg`, '--x': `${x}px`, '--y': `${y}px` }) as React.CSSProperties);
