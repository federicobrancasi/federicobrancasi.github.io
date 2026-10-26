import { educationEntries, experienceEntries, projectEntries, achievementHighlights } from '@/content/profile';
import { logoFor } from '../../shared';
import { CV_FILES, type CvFile } from '../data';

export const fileById = (id: CvFile['id']) => CV_FILES.find((file) => file.id === id) ?? CV_FILES[0];
export const otherFile = (id: CvFile['id']) => CV_FILES.find((file) => file.id !== id) ?? CV_FILES[1];

/** When each version is the one to send. */
export const WHEN: Record<CvFile['id'], string> = {
  professional: 'For people: recruiters, hiring managers, anyone reading it. Two columns, links, a little design.',
  standard: 'For machines: application forms and applicant tracking systems, which read plain single-column text best.',
};

const startYear = (period: string) => Number(period.match(/\d{4}/)?.[0] ?? 0);
const endYear = (period: string) => (/present/i.test(period) ? new Date().getFullYear() : Number(period.match(/(\d{4})(?!.*\d{4})/)?.[1] ?? 0));

export interface TimelineEntry {
  kind: 'Work' | 'Study' | 'Project' | 'Award';
  title: string;
  place: string;
  period: string;
  start: number;
  end: number;
  logo: string | null;
  note?: string;
}

/** Everything on the CV, newest first, for the timeline. Degrees taken together are one entry. */
export function timelineEntries(): TimelineEntry[] {
  const work: TimelineEntry[] = experienceEntries.map((entry) => ({
    kind: 'Work',
    title: entry.role,
    place: entry.company,
    period: entry.period,
    start: startYear(entry.period),
    end: endYear(entry.period),
    logo: logoFor(entry.company),
    note: entry.summary[0],
  }));
  const masters = educationEntries.filter((entry) => entry.degree.startsWith('Master'));
  const study: TimelineEntry[] = [
    {
      kind: 'Study',
      title: 'Master in Computer Science',
      place: masters.map((entry) => entry.institution.replace('Eotvos Lorand University', 'ELTE')).join(' · '),
      period: masters[0].period,
      start: startYear(masters[0].period),
      end: endYear(masters[0].period),
      logo: logoFor('ETH Zurich'),
      note: 'A joint master across four European universities.',
    },
    ...educationEntries
      .filter((entry) => !entry.degree.startsWith('Master'))
      .map((entry) => ({
        kind: 'Study' as const,
        title: entry.degree,
        place: entry.institution,
        period: entry.period,
        start: startYear(entry.period),
        end: endYear(entry.period),
        logo: null,
      })),
  ];
  const projects: TimelineEntry[] = projectEntries.map((project) => ({
    kind: 'Project',
    title: project.title,
    place: project.category,
    period: project.period,
    start: startYear(project.period),
    end: endYear(project.period),
    logo: null,
    note: project.outcome[0],
  }));
  // Only awards whose year is known (it's in their description) go on the timeline; see undatedAwards.
  const awards: TimelineEntry[] = achievementHighlights.flatMap((award) => {
    const year = Number(award.description.match(/\b(20\d{2})\b/)?.[1] ?? 0);
    return year ? [{ kind: 'Award' as const, title: award.title, place: award.description, period: String(year), start: year, end: year, logo: null }] : [];
  });
  return [...work, ...study, ...projects, ...awards].sort((a, b) => b.end - a.end || b.start - a.start);
}

export const KEY_FACTS = [
  { value: '3', label: 'research labs and companies: Microsoft, CERN, ETH Zürich' },
  { value: '4', label: 'universities in one master: ETH, Trento, Aalto, ELTE' },
  { value: '4', label: 'hackathons and challenges won or placed' },
  { value: '4', label: 'languages: Italian, English, German, French' },
];

/** The awards without a known year, listed under the timeline. */
export const undatedAwards = () => achievementHighlights.filter((award) => !/\b20\d{2}\b/.test(award.description));
