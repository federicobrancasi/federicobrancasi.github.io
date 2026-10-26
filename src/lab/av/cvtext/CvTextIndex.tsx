import React, { useMemo, useState } from 'react';
import { CvLogo } from '../cvlogo';
import { ALL_ITEMS, CV_TEXT_SECTIONS, SKILL_GROUPS } from './data';
import { CvTextHead } from './parts';

type Term = { term: string; refs: number[] };

/** The terms of the index: every organization and every skill, A to Z, each with the numbers of the entries it's in. */
function buildIndex(): Term[] {
  const refs = new Map<string, Set<number>>();
  const add = (term: string, number: number) => {
    const key = term.trim();
    if (!key) return;
    if (!refs.has(key)) refs.set(key, new Set());
    if (number) refs.get(key)!.add(number);
  };
  ALL_ITEMS.forEach((item, index) => {
    const number = index + 1;
    if (item.org) add(item.org, number);
    item.materials.forEach((skill) => add(skill, number));
  });
  SKILL_GROUPS.forEach((group) => group.items.forEach((skill) => add(skill.replace(/\s*\(.*\)$/, ''), 0)));
  return [...refs.entries()]
    .map(([term, numbers]) => ({ term, refs: [...numbers].sort((a, b) => a - b) }))
    .sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
}

/** 5 · Index: the entries as numbered paragraphs, and the back-of-the-book index beside them, every organization and
 * skill with the numbers of the entries it's in. Pick a term to light those entries up. */
export const CvTextIndex: React.FC = () => {
  const index = useMemo(buildIndex, []);
  const [active, setActive] = useState<Term | null>(null);
  // Open beside the entries on wide screens; folded above them on narrow ones, until tapped.
  const [indexOpen, setIndexOpen] = useState(() => !window.matchMedia('(max-width: 899px)').matches);
  const letters = useMemo(() => {
    const groups = new Map<string, Term[]>();
    index.forEach((term) => {
      const letter = /[a-z]/i.test(term.term[0]) ? term.term[0].toUpperCase() : '#';
      groups.set(letter, [...(groups.get(letter) ?? []), term]);
    });
    return [...groups.entries()];
  }, [index]);
  let number = 0;

  return (
    <section className="av-cvtext ct ct5" aria-labelledby="av-cvtext-title" data-filtered={active ? true : undefined}>
      <CvTextHead />
      {active && (
        <p className="ct5-filter">
          <span>
            Showing <strong>{active.term}</strong> · {active.refs.length} {active.refs.length === 1 ? 'entry' : 'entries'}
          </span>
          <button type="button" onClick={() => setActive(null)}>
            Clear ×
          </button>
        </p>
      )}
      <div className="ct5-layout">
        <div className="ct5-entries">
          {CV_TEXT_SECTIONS.map((section) => (
            <div key={section.id} className="ct5-section">
              <h3 id={`cv-${section.id}`} className="ct5-h">
                {section.label}
              </h3>
              {section.items.map((item) => {
                number += 1;
                const lit = !active || active.refs.includes(number);
                return (
                  <article key={item.key} id={`ct5-${number}`} className="ct5-entry cvl-entry" data-lit={lit || undefined}>
                    <p className="ct5-no">§{number}</p>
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
                      {(item.summary || item.bullets[0]) && <p className="ct-summary">{item.summary ?? item.bullets[0]}</p>}
                    </div>
                  </article>
                );
              })}
            </div>
          ))}
        </div>
        <details className="ct5-index" open={indexOpen} onToggle={(event) => setIndexOpen(event.currentTarget.open)}>
          <summary>
            <h3 id="cv-skills" className="ct5-h">
              Index
            </h3>
            <span className="ct5-index-hint">Skills and places, A–Z</span>
          </summary>
          <div className="ct5-columns">
            {letters.map(([letter, terms]) => (
              <div key={letter} className="ct5-letter">
                <p className="ct5-letter-name">{letter}</p>
                <ul>
                  {terms.map((term) => (
                    <li key={term.term}>
                      {term.refs.length ? (
                        <button
                          type="button"
                          aria-pressed={active?.term === term.term}
                          onClick={() => setActive(active?.term === term.term ? null : term)}
                        >
                          <span className="ct5-term">{term.term}</span>
                          <span className="ct5-refs">{term.refs.map((ref) => `§${ref}`).join(', ')}</span>
                        </button>
                      ) : (
                        <span className="ct5-term ct5-term--plain">{term.term}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      </div>
    </section>
  );
};
