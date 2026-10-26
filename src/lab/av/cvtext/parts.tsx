import React from 'react';
import { PERSONAL_INFO } from '@/constants';
import { CvLogo } from '../cvlogo';
import { LANGUAGES, SKILL_GROUPS, type CvItem } from './data';
import './cvtext.css';

/** An entry's title: linked when it has a page, the company or school after it in italics. */
export const ItemTitle: React.FC<{ item: CvItem; as?: 'p' | 'h4' }> = ({ item, as: Tag = 'p' }) => (
  <Tag className="ct-title">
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
  </Tag>
);

/** The line under a title: place and dates. */
export const ItemMeta: React.FC<{ item: CvItem; years?: boolean }> = ({ item, years = false }) => {
  const parts = [item.place, item.when ?? (years ? item.years : undefined)].filter(Boolean);
  return parts.length ? <p className="ct-meta">{parts.join(' · ')}</p> : null;
};

/** An entry's text: its summary and its bullets. */
export const ItemBody: React.FC<{ item: CvItem }> = ({ item }) => (
  <>
    {item.summary && <p className="ct-summary">{item.summary}</p>}
    {item.bullets.length > 0 && (
      <ul className="ct-bullets">
        {item.bullets.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    )}
  </>
);

export const ItemLogo: React.FC<{ item: CvItem }> = ({ item }) => <CvLogo ids={item.logos} />;

/** The skills as chips, one group per row, then the languages. */
export const SkillChips: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className={compact ? 'ct-skills ct-skills--compact' : 'ct-skills'}>
    {SKILL_GROUPS.map((group) => (
      <div key={group.title} className="ct-skill-group">
        <p className="ct-skill-title">{group.title}</p>
        <ul className="ct-chips">
          {group.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    ))}
    <div className="ct-skill-group">
      <p className="ct-skill-title">Languages</p>
      <ul className="ct-chips">
        {LANGUAGES.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  </div>
);

/** The heading every version starts with. */
export const CvTextHead: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <>
    <h2 id="av-cvtext-title" className="av-h2">
      The CV, as text
    </h2>
    <p className="av-lede">{PERSONAL_INFO.description}</p>
    {children}
  </>
);
