import React, { useState } from 'react';
import { CV_TEXT_SECTIONS } from './data';
import { CvTextHead, ItemBody, ItemLogo, ItemMeta, SkillChips } from './parts';

/** 4 · Compact: one line per entry (logo, title, where, years), like a table of contents; a tap or click opens its
 * details under it. Expand all opens them all. */
export const CvTextCompact: React.FC = () => {
  const [all, setAll] = useState(false);
  return (
    <section className="av-cvtext ct ct4" aria-labelledby="av-cvtext-title">
      <CvTextHead>
        <button type="button" className="ct4-all" onClick={() => setAll(!all)} aria-pressed={all}>
          {all ? 'Collapse all' : 'Expand all'}
        </button>
      </CvTextHead>
      {CV_TEXT_SECTIONS.map((section) => (
        <div key={section.id} className="ct4-section">
          <h3 id={`cv-${section.id}`} className="ct4-h">
            {section.label} <span>{section.items.length}</span>
          </h3>
          <ul className="ct4-list">
            {section.items.map((item) => {
              const hasDetails = Boolean(item.summary || item.bullets.length || item.place || item.when);
              return (
                <li key={item.key} className="cvl-entry">
                  <details className="ct4-row" open={all || undefined}>
                    <summary>
                      <ItemLogo item={item} />
                      <span className="ct4-title">
                        {item.title}
                        {item.org && <em> · {item.org}</em>}
                      </span>
                      <span className="ct4-years">{item.years}</span>
                      {hasDetails && <span className="ct4-chevron" aria-hidden="true" />}
                    </summary>
                    {hasDetails && (
                      <div className="ct4-details">
                        <ItemMeta item={item} />
                        <ItemBody item={item} />
                        {item.url && (
                          <a className="ct4-link" href={item.url} target="_blank" rel="noopener noreferrer">
                            Open ↗
                          </a>
                        )}
                      </div>
                    )}
                  </details>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <div className="ct4-section">
        <h3 id="cv-skills" className="ct4-h">
          Skills
        </h3>
        <SkillChips />
      </div>
    </section>
  );
};
