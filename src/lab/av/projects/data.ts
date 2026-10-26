import { projectEntries, type ProjectEntry } from '@/content/profile';
import { yearSpan } from '../../shared';
import { PROJECT_HIGHLIGHTS, PROJECT_ORDER } from '../data';

/** The projects in the order they're shown, with their headline numbers and years. */
export const PROJECTS: (ProjectEntry & { metric: string; metricLabel: string; years: string })[] = PROJECT_ORDER.flatMap((slug) =>
  projectEntries
    .filter((project) => project.slug === slug)
    .map((project) => ({
      ...project,
      metric: PROJECT_HIGHLIGHTS[slug]?.metric ?? '',
      metricLabel: PROJECT_HIGHLIGHTS[slug]?.label ?? '',
      years: yearSpan(project.period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '–'),
    })),
);

export const pad = (value: number) => String(value).padStart(2, '0');
