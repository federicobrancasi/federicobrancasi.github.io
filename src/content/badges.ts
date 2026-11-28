import { experienceEntries, type ExperienceEntry } from './profile';

export type BadgeId = 'microsoft' | 'cern' | 'eth' | 'visitor';

/** ID-1 cards come in both orientations; landscape ones hang in a landscape sleeve. */
export type BadgeOrientation = 'portrait' | 'landscape';

/**
 * Real photos go through scripts/badges/process-badge-photo.sh. Without a back photo, the back is a
 * generated spec sheet; placeholders (for badges without any photo yet) are drawn entirely at runtime.
 */
export type BadgeArtwork =
  | { kind: 'photo'; front: string; back?: string }
  | { kind: 'placeholder' }
  /** The not-found page's badge: a grey visitor card for a page that doesn't exist (drawn at runtime). */
  | { kind: 'visitor' };

/** The page's two color modes; it starts in dark mode. */
export type BadgeTheme = 'dark' | 'light';

/** The room behind the badges in one color mode, while it's this badge's: the newest one hanging, or touched last. */
export interface BadgeRoom {
  /** The wall's color. */
  wall: string;
  /** The logo's color; without it, the logo keeps its own colors. */
  logo?: string;
  /** The logo's opacity, 1 by default. */
  opacity?: number;
  /** A soft light around the logo, for dark rooms. */
  glow?: boolean;
}

/**
 * The organization's official logo, big behind the badges (downloaded by scripts/badges/build-backdrop.sh), and its
 * room in each color mode. The logo is fitted in `size`, in scene units (a card is 1.6 wide), so it keeps its size
 * next to the badges on every screen.
 */
export interface BadgeBackdrop {
  logo: string;
  size: { width: number; height: number };
  rooms: Record<BadgeTheme, BadgeRoom>;
}

export interface BadgeEntry {
  id: BadgeId;
  /** Technical-drawing style identifier shown in the overlay, e.g. "MSFT—001". */
  code: string;
  /** What kind of credential this is, e.g. "ACCESS BADGE". */
  title: string;
  /** Short organization name used on lanyards and generated cards. */
  org: string;
  /** City shown in the overlay footer. */
  city: string;
  /** Material line shown under the footer, Probst-style. */
  material: string;
  orientation: BadgeOrientation;
  experience: ExperienceEntry;
  /** Brand color used for generated cards and accents. */
  accent: string;
  /**
   * The strap: `print` is a woven print tile from scripts/badges/build-lanyards.sh; without it, the strap is
   * generated from the color and text.
   */
  lanyard: { color: string; textColor: string; text: string; print?: string };
  /** The big logo and room behind the badges while it's this badge's room (see roomIndex in src/components/badges/BadgeScene.tsx). */
  backdrop: BadgeBackdrop;
  artwork: BadgeArtwork;
  /** Whose badge it is, on its back; Federico's unless it says otherwise. */
  holder?: string;
}

function findExperience(company: string): ExperienceEntry {
  const entry = experienceEntries.find((experience) => experience.company === company);
  if (!entry) {
    throw new Error(`Missing experience entry for ${company}`);
  }
  return entry;
}

/** Badges in drop-in order: the first is visible on load, each scroll step adds the next one. */
export const badgeEntries: BadgeEntry[] = [
  {
    id: 'microsoft',
    code: 'MSFT—001',
    title: 'ACCESS BADGE',
    org: 'Microsoft',
    city: 'Zurich',
    material: 'PVC ID-1 / CLEAR SLEEVE',
    orientation: 'portrait',
    experience: findExperience('Microsoft'),
    accent: '#2B88D8',
    lanyard: { color: '#161616', textColor: '#F2F2F2', text: 'MICROSOFT', print: '/badges/lanyard-microsoft.webp' },
    backdrop: {
      logo: '/badges/logo-microsoft.svg',
      size: { width: 3.7, height: 3.7 },
      rooms: {
        dark: { wall: '#1E1E1E', opacity: 0.9, glow: true },
        light: { wall: '#F5F4F0', opacity: 0.9 },
      },
    },
    artwork: {
      kind: 'photo',
      front: '/badges/microsoft-front.webp',
      back: '/badges/microsoft-back.webp',
    },
  },
  {
    id: 'cern',
    code: 'CERN—002',
    title: 'ACCESS CARD',
    org: 'CERN',
    city: 'Geneva',
    material: 'PVC ID-1 / CLEAR SLEEVE',
    orientation: 'portrait',
    experience: findExperience('CERN'),
    accent: '#0053A1',
    lanyard: { color: '#163B85', textColor: '#FFFFFF', text: 'CERN', print: '/badges/lanyard-cern.webp' },
    backdrop: {
      logo: '/badges/logo-cern.svg',
      size: { width: 5.5, height: 5.5 },
      rooms: {
        dark: { wall: '#0053A1', logo: 'rgb(255 255 255 / 0.16)' },
        light: { wall: '#D9E5F3' },
      },
    },
    artwork: { kind: 'photo', front: '/badges/cern-front.webp', back: '/badges/cern-back.webp' },
  },
  {
    id: 'eth',
    code: 'ETHZ—003',
    title: 'LEGI CARD',
    org: 'ETH Zürich',
    city: 'Zurich',
    material: 'PVC ID-1 / LANDSCAPE SLEEVE',
    orientation: 'landscape',
    experience: findExperience('ETH Zurich'),
    accent: '#215CAF',
    lanyard: { color: '#215CAF', textColor: '#FFFFFF', text: 'ETH ZÜRICH', print: '/badges/lanyard-eth.webp' },
    backdrop: {
      logo: '/badges/logo-eth.svg',
      size: { width: 9.7, height: 5.5 },
      rooms: {
        dark: { wall: '#173C73', logo: '#215CAF' },
        light: { wall: '#DDE4EF', logo: '#215CAF' },
      },
    },
    artwork: { kind: 'photo', front: '/badges/eth-front.webp', back: '/badges/eth-back.webp' },
  },
];

const MONTHS: Record<string, string> = {
  January: 'JAN',
  February: 'FEB',
  March: 'MAR',
  April: 'APR',
  May: 'MAY',
  June: 'JUN',
  July: 'JUL',
  August: 'AUG',
  September: 'SEP',
  October: 'OCT',
  November: 'NOV',
  December: 'DEC',
};

/** "February 2026 - Present" -> "FEB 2026 — PRESENT" */
export function formatBadgePeriod(period: string): string {
  return period
    .split(' - ')
    .map((part) => part.replace(/^[A-Za-z]+/, (month) => MONTHS[month] ?? month).toUpperCase())
    .join(' — ');
}

/** The not-found page's badge: it opens nothing, because the page it's for doesn't exist. */
export const visitorBadge: BadgeEntry = {
  id: 'visitor',
  code: 'VSTR—404',
  title: 'VISITOR PASS',
  org: 'Visitor',
  city: 'Nowhere',
  material: 'PVC ID-1 / CLEAR SLEEVE',
  orientation: 'portrait',
  experience: { company: '', role: 'Visitor', location: 'Nowhere', period: 'Never', summary: [] },
  accent: '#8A8984',
  lanyard: { color: '#3A3A38', textColor: '#E8E7E2', text: 'VISITOR · 404' },
  backdrop: {
    // No logo behind it: an empty image.
    logo: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E",
    size: { width: 1, height: 1 },
    rooms: {
      dark: { wall: '#1E1E1E' },
      light: { wall: '#ECEBE6' },
    },
  },
  artwork: { kind: 'visitor' },
  holder: 'NOBODY',
};
