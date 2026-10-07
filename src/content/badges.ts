import { experienceEntries, type ExperienceEntry } from './profile';

export type BadgeId = 'microsoft' | 'cern' | 'eth';

/** Real photos go through scripts/badges/process-badge-photo.sh; placeholders are drawn at runtime. */
export type BadgeArtwork =
  | { kind: 'photo'; front: string; back: string }
  | { kind: 'placeholder' };

export interface BadgeEntry {
  id: BadgeId;
  /** Technical-drawing style identifier shown in the overlay, e.g. "MSFT—001". */
  code: string;
  /** What kind of credential this is, e.g. "ACCESS BADGE". */
  title: string;
  /** Short organization name used on lanyards and placeholder cards. */
  org: string;
  /** City shown in the overlay footer. */
  city: string;
  /** Material line shown under the footer, Probst-style. */
  material: string;
  experience: ExperienceEntry;
  /** Brand color used for placeholder cards and accents. */
  accent: string;
  lanyard: { color: string; textColor: string; text: string };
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
    material: 'PVC ID-1 / CLEAR HOLDER',
    experience: findExperience('Microsoft'),
    accent: '#2B88D8',
    lanyard: { color: '#1C1C1C', textColor: '#F2F2F2', text: 'MICROSOFT' },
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
    material: 'SPECIMEN / PHOTO PENDING',
    experience: findExperience('CERN'),
    accent: '#0053A1',
    lanyard: { color: '#0053A1', textColor: '#FFFFFF', text: 'CERN' },
    artwork: { kind: 'placeholder' },
  },
  {
    id: 'eth',
    code: 'ETHZ—003',
    title: 'ID CARD',
    org: 'ETH Zürich',
    city: 'Zurich',
    material: 'SPECIMEN / PHOTO PENDING',
    experience: findExperience('ETH Zurich'),
    accent: '#215CAF',
    lanyard: { color: '#111111', textColor: '#FFFFFF', text: 'ETH ZÜRICH' },
    artwork: { kind: 'placeholder' },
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
