import React, { useState } from 'react';
import { CvLogo } from '../cvlogo';
import { ALL_ITEMS, SKILL_GROUPS, type CvSectionData } from './data';
import { CvTextHead } from './parts';

const LANES: { id: CvSectionData['id'][]; name: string }[] = [
  { id: ['experience'], name: 'work' },
  { id: ['education'], name: 'study' },
  { id: ['projects'], name: 'build' },
  { id: ['awards', 'certifications'], name: 'tags' },
];
const laneOf = (section: CvSectionData['id']) => LANES.findIndex((lane) => lane.id.includes(section));
const TYPES: Record<CvSectionData['id'], string> = { experience: 'work', education: 'study', projects: 'build', awards: 'win', certifications: 'cert' };

/** A stable short "commit hash" for an entry, from its key (decoration, not a real commit). */
function hash(key: string) {
  let value = 2166136261;
  for (const char of key) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
  return (value >>> 0).toString(16).padStart(8, '0').slice(0, 7);
}

const scope = (item: (typeof ALL_ITEMS)[number]) =>
  (item.org ?? item.logos[0] ?? item.section).toLowerCase().replace(/ (university|college london)$/i, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Newest first, as git log; undated last. */
const COMMITS = [...ALL_ITEMS].sort((a, b) => (b.end || -1) - (a.end || -1) || (b.start || -1) - (a.start || -1));

/** 7 · git log --graph: the CV as a commit history, newest first, with a lane for work, study, projects and tags.
 * Each commit opens to show its details as a diff. */
export const CvTextGitLog: React.FC = () => {
  const [open, setOpen] = useState<string | null>(COMMITS[0] ? `${COMMITS[0].section}-${COMMITS[0].key}` : null);
  return (
    <section className="av-cvtext ct ct7" aria-labelledby="av-cvtext-title">
      <CvTextHead />
      <div className="ct7-term">
        <p className="ct7-bar" aria-hidden="true">
          <span />
          <span />
          <span />
          <em>~/federico — git log --graph --all</em>
        </p>
        <p className="ct7-legend">
          {LANES.map((lane, index) => (
            <span key={lane.name} className="ct7-legend-item" data-lane={index}>
              {lane.id.map((id) => (
                <span key={id} id={`cv-${id}`} className="ct7-anchor" />
              ))}
              {lane.name}
            </span>
          ))}
        </p>
        <ol className="ct7-log">
          {COMMITS.map((item) => {
            const id = `${item.section}-${item.key}`;
            const lane = laneOf(item.section);
            const expanded = open === id;
            const date = item.start ? (item.end && item.end !== item.start ? `${item.start}..${item.end}` : String(item.start)) : 'undated';
            return (
              <li key={id} className="ct7-commit cvl-entry" data-open={expanded || undefined}>
                <span className="ct7-graph" aria-hidden="true">
                  {LANES.map((_, index) => (
                    <span key={index} className="ct7-lane" data-lane={index} data-dot={index === lane || undefined} />
                  ))}
                </span>
                <button type="button" className="ct7-line" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : id)}>
                  <span className="ct7-hash">{hash(id)}</span>
                  <CvLogo ids={item.logos} />
                  <span className="ct7-msg">
                    <span className="ct7-type" data-lane={lane}>
                      {TYPES[item.section]}({scope(item)}):
                    </span>{' '}
                    {item.title}
                    {(item.section === 'awards' || item.section === 'certifications') && (
                      <span className="ct7-tag"> tag: {item.section === 'awards' ? 'award' : 'cert'}</span>
                    )}
                  </span>
                  <span className="ct7-date">{date}</span>
                </button>
                {expanded && (
                  <div className="ct7-diff">
                    <p className="ct7-meta">
                      Author: Federico Brancasi{item.org ? ` @ ${item.org}` : ''}
                      {item.place ? ` · ${item.place}` : ''}
                    </p>
                    <p className="ct7-meta">Date: {item.when ?? (item.years || 'undated')}</p>
                    {item.summary && <p className="ct7-add">+ {item.summary}</p>}
                    {item.bullets.map((line) => (
                      <p key={line} className="ct7-add">
                        + {line}
                      </p>
                    ))}
                    {item.materials.length > 0 && (
                      <p className="ct7-files">
                        {item.materials.length} skills changed: {item.materials.join(', ')}
                      </p>
                    )}
                    {item.url && (
                      <a className="ct7-link" href={item.url} target="_blank" rel="noopener noreferrer">
                        open ↗
                      </a>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        <div className="ct7-skills">
          <p id="cv-skills" className="ct7-prompt">
            $ cat skills.txt
          </p>
          {SKILL_GROUPS.map((group) => (
            <p key={group.title} className="ct7-skill">
              <span className="ct7-skill-group">[{group.title}]</span> {group.items.join(' · ')}
            </p>
          ))}
          <p className="ct7-prompt ct7-cursor" aria-hidden="true">
            $
          </p>
        </div>
      </div>
      <p className="ct7-count">
        {COMMITS.length} commits on {LANES.length} branches.
      </p>
    </section>
  );
};
