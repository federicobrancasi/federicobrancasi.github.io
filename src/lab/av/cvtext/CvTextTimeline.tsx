import React from 'react';
import { CV_TEXT_SECTIONS } from './data';
import { CvTextHead, ItemBody, ItemLogo, ItemMeta, ItemTitle, SkillChips } from './parts';

/** 1 · Timeline: one line down the page. The years sit on its left, each entry's logo is its node on the line, and the
 * sections are chapters of the same line. */
export const CvTextTimeline: React.FC = () => (
  <section className="av-cvtext ct ct1" aria-labelledby="av-cvtext-title">
    <CvTextHead />
    {CV_TEXT_SECTIONS.map((section) => (
      <div key={section.id} className="ct1-chapter">
        <h3 id={`cv-${section.id}`} className="av-h3 ct1-chapter-title">
          {section.label}
        </h3>
        <ol className="ct1-line">
          {section.items.map((item) => (
            <li key={item.key} className="ct1-item cvl-entry">
              <p className="ct1-years">{item.years}</p>
              <span className="ct1-node">
                <ItemLogo item={item} />
              </span>
              <div className="ct1-text">
                <ItemTitle item={item} />
                <ItemMeta item={item} />
                <ItemBody item={item} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    ))}
    <div className="ct1-chapter">
      <h3 id="cv-skills" className="av-h3 ct1-chapter-title">
        Skills
      </h3>
      <SkillChips />
    </div>
  </section>
);
