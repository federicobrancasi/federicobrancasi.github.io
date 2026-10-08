import { experienceEntries, type ExperienceEntry } from './profile';

export type BadgeId = 'microsoft' | 'cern' | 'eth';

/** ID-1 cards come in both orientations; landscape ones hang in a landscape sleeve. */
export type BadgeOrientation = 'portrait' | 'landscape';

/**
 * Real photos go through scripts/badges/process-badge-photo.sh. Without a back photo, the back is a
 * generated spec sheet; placeholders (for badges without any photo yet) are drawn entirely at runtime.
 */
export type BadgeArtwork =
  | { kind: 'photo'; front: string; back?: string }
  | { kind: 'placeholder' };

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
  /**
   * This organization's logos on the wall behind the badges, from scripts/badges/build-wall.sh. They join the
   * wall when the badge drops in.
   */
  wall?: string;
  artwork: BadgeArtwork;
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
    wall: '/badges/wall-microsoft.svg',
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
    wall: '/badges/wall-cern.svg',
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
    wall: '/badges/wall-eth.svg',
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
