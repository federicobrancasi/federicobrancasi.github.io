import React, { useRef } from 'react';
import { CvLogo } from '../cvlogo';
import { CV_TEXT_SECTIONS, LANGUAGES, SKILL_GROUPS, type CvSectionData } from './data';
import { ExhibitLabel } from './ExhibitLabel';
import { CvTextHead } from './parts';

/** One shelf: a row of big cards that scrolls sideways (swipe on phones, arrows or a trackpad on desktop). */
const Shelf: React.FC<{ id: string; label: string; count: number; children: React.ReactNode }> = ({ id, label, count, children }) => {
  const row = useRef<HTMLUListElement>(null);
  const step = (direction: number) => row.current?.scrollBy({ left: direction * row.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <div className="ct11-shelf">
      <div className="ct11-shelf-head">
        <h3 id={id} className="ct11-h">
          {label} <span>{count}</span>
        </h3>
        <p className="ct11-arrows">
          <button type="button" onClick={() => step(-1)} aria-label={`${label}: back`}>
            ←
          </button>
          <button type="button" onClick={() => step(1)} aria-label={`${label}: more`}>
            →
          </button>
        </p>
      </div>
      <ul ref={row} className="ct11-row">
        {children}
      </ul>
    </div>
  );
};

const Card: React.FC<{ item: CvSectionData['items'][number] }> = ({ item }) => (
  <li className="ct11-card cvl-entry">
    <div className="ct11-poster">
      <CvLogo ids={item.logos} />
      {item.years && <span className="ct11-years">{item.years}</span>}
    </div>
    <ExhibitLabel item={item} caption="short" className="ct11-label" />
  </li>
);

/** 11 · Shelves: each section a shelf of big cards, logo on top and label under, that slides sideways like a row of
 * a streaming app. */
export const CvTextShelves: React.FC = () => (
  <section className="av-cvtext ct ct11" aria-labelledby="av-cvtext-title">
    <CvTextHead />
    {CV_TEXT_SECTIONS.map((section) => (
      <Shelf key={section.id} id={`cv-${section.id}`} label={section.label} count={section.items.length}>
        {section.items.map((item) => (
          <Card key={item.key} item={item} />
        ))}
      </Shelf>
    ))}
    <Shelf id="cv-skills" label="Skills" count={SKILL_GROUPS.length + 1}>
      {[...SKILL_GROUPS, { title: 'Languages', items: LANGUAGES }].map((group) => (
        <li key={group.title} className="ct11-card ct11-card--skills">
          <p className="ct11-skill-title">{group.title}</p>
          <ul className="ct-chips">
            {group.items.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </li>
      ))}
    </Shelf>
  </section>
);
