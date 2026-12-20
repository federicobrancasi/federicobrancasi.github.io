import {
  achievementHighlights,
  certificationEntries,
  educationEntries,
  experienceEntries,
  languageEntries,
  projectEntries,
  resumeSkillGroups,
} from '@/content/profile';
import { shortPeriod, yearSpan } from '../page';
import { logosForAward, logosForName, logosForProject, type CvLogoId } from '../cvlogos';

/** One entry of the CV text. */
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
  /** A project's own stack. */
  stack?: string[];
  /** Skills it uses: its stack, and the skills named in its own text (see withMaterials). */
  materials: string[];
}

export interface CvSectionData {
  id: 'experience' | 'education' | 'projects' | 'awards' | 'certifications';
  label: string;
  items: CvItem[];
}

const yearIn = (text?: string) => text?.match(/\b(20\d{2})\b/)?.[1] ?? '';
const projectYears = (period: string) => (/\d{4}\D+\d{4}/.test(period) ? yearSpan(period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '—') : period.trim());

const RAW_SECTIONS: (Omit<CvSectionData, 'items'> & { items: Omit<CvItem, 'materials'>[] })[] = [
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
      org: entry.role ? `${entry.institution} · ${entry.role}` : entry.institution,
      place: entry.location,
      years: yearSpan(entry.period, '—'),
      bullets: entry.details ?? [],
    })),
  },
  {
    id: 'projects',
    label: 'Selected projects',
    items: projectEntries.map((project) => ({
      key: project.slug,
      logos: logosForProject(project.slug),
      title: project.title,
      url: project.links?.[0]?.url,
      years: projectYears(project.period),
      summary: project.summary,
      bullets: [],
      stack: project.stack,
    })),
  },
  {
    id: 'awards',
    label: 'Talks and awards',
    items: achievementHighlights.map((entry) => ({
      key: entry.title,
      logos: logosForAward(entry.title),
      title: entry.title,
      url: entry.url,
      years: entry.year ?? yearIn(entry.description),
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
      summary: entry.note,
      bullets: [],
    })),
  },
];

export const SKILL_GROUPS = resumeSkillGroups;

/** A skill's name to look for in text: "AWS (Solutions Architect, …)" → "AWS"; "ResNet / CNNs" → "ResNet". */
const skillWord = (skill: string) => skill.replace(/\s*\(.*\)$/, '').split(' / ')[0].trim();

/** Every skill named in an entry's own words, with a project's stack first. Names under three letters are skipped. */
function withMaterials(item: Omit<CvItem, 'materials'>): CvItem {
  const text = [item.title, item.summary, ...item.bullets].join(' ');
  const named = SKILL_GROUPS.flatMap((group) => group.items).filter((skill) => {
    const word = skillWord(skill);
    if (word.length < 3) return false;
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^A-Za-z])${escaped}([^A-Za-z]|$)`, 'i').test(text);
  });
  const materials = [...new Set([...(item.stack ?? []), ...named.map(skillWord)])];
  return { ...item, materials };
}

export const CV_TEXT_SECTIONS: CvSectionData[] = RAW_SECTIONS.map((section) => ({
  ...section,
  items: section.items.map(withMaterials),
}));

/** All entries, with their section. */
export const LANGUAGES = languageEntries.map(
  (entry) => `${entry.language} (${/^[ABC][12]$/.test(entry.level) ? entry.level : entry.level.toLowerCase()})`,
);
