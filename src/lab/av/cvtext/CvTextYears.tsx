import React, { useMemo, useState } from 'react';
import { CvLogo } from '../cvlogo';
import { ALL_ITEMS, CV_TEXT_SECTIONS, type CvSectionData } from './data';
import { CvTextHead, SkillChips } from './parts';

const SLOTS: { id: CvSectionData['id']; label: string }[] = [
  { id: 'experience', label: 'Working' },
  { id: 'education', label: 'Studying' },
  { id: 'projects', label: 'Building' },
  { id: 'awards', label: 'Won' },
  { id: 'certifications', label: 'Certified' },
];

const dated = ALL_ITEMS.filter((item) => item.start);
const FIRST = Math.min(...dated.map((item) => item.start));
const LAST = Math.max(...dated.map((item) => item.end));
const YEARS = Array.from({ length: LAST - FIRST + 1 }, (_, index) => FIRST + index);
/** The bars: roles, degrees and projects, which last; one row each. */
const BARS = ALL_ITEMS.filter((item) => item.start && ['experience', 'education', 'projects'].includes(item.section));

/** 6 · Years: a ruler of years with every role, degree and project as a bar across it. Pick a year to see what was
 * going on then, the skills in use included; "All" shows everything. */
export const CvTextYears: React.FC = () => {
  const [year, setYear] = useState<number | 'all'>(LAST);
  const inYear = (item: { start: number; end: number }) => year === 'all' || (item.start && item.start <= year && year <= item.end);
  const skills = useMemo(
    () => (year === 'all' ? [] : [...new Set(ALL_ITEMS.filter(inYear).flatMap((item) => item.materials))]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [year],
  );

  return (
    <section className="av-cvtext ct ct6" aria-labelledby="av-cvtext-title">
      <CvTextHead />
      <div className="ct6-ruler" role="group" aria-label="Year">
        <button type="button" aria-pressed={year === 'all'} onClick={() => setYear('all')}>
          All
        </button>
        {YEARS.map((value) => (
          <button key={value} type="button" aria-pressed={year === value} onClick={() => setYear(value)}>
            {value}
          </button>
        ))}
      </div>

      <div className="ct6-chart" style={{ '--years': YEARS.length } as React.CSSProperties} aria-hidden="true">
        {year !== 'all' && <span className="ct6-now" style={{ '--at': year - FIRST } as React.CSSProperties} />}
        {BARS.map((item) => (
          <div key={`${item.section}-${item.key}`} className="ct6-row">
            <span
              className="ct6-bar"
              data-section={item.section}
              data-lit={inYear(item) || undefined}
              style={{ '--from': item.start - FIRST, '--to': item.end - FIRST + 1 } as React.CSSProperties}
            >
              <span>{item.org ?? item.title}</span>
            </span>
          </div>
        ))}
      </div>

      <div className="ct6-slots">
        {SLOTS.map((slot) => {
          const section = CV_TEXT_SECTIONS.find((candidate) => candidate.id === slot.id)!;
          const items = section.items.filter(inYear);
          return (
            <div key={slot.id} className="ct6-slot" data-empty={!items.length || undefined}>
              <h3 id={`cv-${slot.id}`} className="ct6-slot-title">
                {slot.label} <span>{section.label}</span>
              </h3>
              {items.length ? (
                <ul>
                  {items.map((item) => (
                    <li key={item.key} className="cvl-entry">
                      <CvLogo ids={item.logos} />
                      <div>
                        <p className="ct-title">
                          {item.url ? (
                            <a href={item.url} target="_blank" rel="noopener noreferrer">
                              {item.title}
                            </a>
                          ) : (
                            item.title
                          )}
                          {item.org && (
                            <>
                              , <em>{item.org}</em>
                            </>
                          )}
                        </p>
                        <p className="ct-meta">{[item.place, item.when ?? item.years].filter(Boolean).join(' · ')}</p>
                        {year !== 'all' && (item.summary || item.bullets[0]) && <p className="ct-summary">{item.summary ?? item.bullets[0]}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="ct6-none">Nothing in {year}.</p>
              )}
            </div>
          );
        })}
      </div>

      <div className="ct6-skills">
        <h3 id="cv-skills" className="ct6-slot-title">
          {year === 'all' ? 'Skills' : `Skills in use, ${year}`}
        </h3>
        {year === 'all' ? (
          <SkillChips />
        ) : skills.length ? (
          <ul className="ct-chips">
            {skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        ) : (
          <p className="ct6-none">None named in {year}'s entries.</p>
        )}
      </div>
    </section>
  );
};
