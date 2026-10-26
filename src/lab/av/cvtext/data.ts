import {
  achievementHighlights,
  certificationEntries,
  educationEntries,
  experienceEntries,
  languageEntries,
  projectEntries,
  resumeSkillGroups,
} from '@/content/profile';
import { shortPeriod, yearSpan } from '../../shared';
import { logosForAward, logosForName, logosForProject, type CvLogoId } from '../cvlogos';

/** One entry of the CV, the same for every version of the CV text. */
export interface CvItem {
  key: string;
  logos: CvLogoId[];
  title: string;
  /** In italics after the title: the company, school or issuer. */
  org?: string;
  url?: string;
  place?: string;
  /** "2023 — 2026", "2025", or empty when unknown. */
  years: string;
  /** A finer date ("Feb 2026 – Present", "September 2025"), when there is one. */
  when?: string;
  summary?: string;
  bullets: string[];
}

export interface CvSectionData {
  id: 'experience' | 'education' | 'projects' | 'awards' | 'certifications';
  label: string;
  items: CvItem[];
}

const yearIn = (text?: string) => text?.match(/\b(20\d{2})\b/)?.[1] ?? '';
const projectYears = (period: string) => yearSpan(period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '—');

export const CV_TEXT_SECTIONS: CvSectionData[] = [
  {
    id: 'experience',
    label: 'Experience',
    items: experienceEntries.map((entry) => ({
      key: entry.company,
      logos: logosForName(entry.company),
      title: entry.role,
      org: entry.company,
      place: entry.location,
      years: yearSpan(entry.period, '—'),
      when: shortPeriod(entry.period),
      bullets: entry.summary,
    })),
  },
  {
    id: 'education',
    label: 'Education',
    items: educationEntries.map((entry) => ({
      key: `${entry.institution}-${entry.degree}`,
      logos: logosForName(entry.institution),
      title: entry.degree,
      org: entry.institution,
      place: entry.location,
      years: yearSpan(entry.period, '—'),
      bullets: [],
    })),
  },
  {
    id: 'projects',
    label: 'Projects',
    items: projectEntries.map((project) => ({
      key: project.slug,
      logos: logosForProject(project.slug),
      title: project.title,
      url: project.links?.[0]?.url,
      years: projectYears(project.period),
      summary: project.summary,
      bullets: [],
    })),
  },
  {
    id: 'awards',
    label: 'Awards',
    items: achievementHighlights.map((entry) => ({
      key: entry.title,
      logos: logosForAward(entry.title),
      title: entry.title,
      url: entry.url,
      years: yearIn(entry.description),
      summary: entry.description,
      bullets: [],
    })),
  },
  {
    id: 'certifications',
    label: 'Certifications',
    items: certificationEntries.map((entry) => ({
      key: entry.title,
      logos: logosForName(entry.issuer),
      title: entry.title,
      org: entry.issuer,
      years: yearIn(entry.issued),
      when: entry.issued,
      bullets: [],
    })),
  },
];

export const SKILL_GROUPS = resumeSkillGroups;
export const LANGUAGES = languageEntries.map((entry) => `${entry.language} (${entry.level.toLowerCase()})`);
