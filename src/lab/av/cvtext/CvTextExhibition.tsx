import React from 'react';
import { CvLogo } from '../cvlogo';
import { CV_TEXT_SECTIONS, LANGUAGES, SKILL_GROUPS } from './data';
import { CvTextHead } from './parts';

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

/** 8 · Exhibition: the sections as rooms of a gallery, each entry an object (its logo, large, on a plinth) with a wall
 * label beside it: title, where and when, the materials it was made with, and a caption. The skills are the catalogue. */
export const CvTextExhibition: React.FC = () => {
  let object = 0;
  return (
    <section className="av-cvtext ct ct8" aria-labelledby="av-cvtext-title">
      <CvTextHead />
      {CV_TEXT_SECTIONS.map((section, room) => (
        <div key={section.id} className="ct8-room" data-section={section.id}>
          <header className="ct8-room-head">
            <p className="ct8-room-no">Room {NUMERALS[room]}</p>
            <h3 id={`cv-${section.id}`} className="ct8-room-title">
              {section.label}
            </h3>
            <p className="ct8-room-count">
              {section.items.length} {section.items.length === 1 ? 'object' : 'objects'}
            </p>
          </header>
          <div className="ct8-objects">
            {section.items.map((item) => {
              object += 1;
              return (
                <figure key={item.key} className="ct8-object cvl-entry">
                  <div className="ct8-plinth">
                    <CvLogo ids={item.logos} />
                  </div>
                  <figcaption className="ct8-label">
                    <p className="ct8-cat">Cat. {object}</p>
                    <p className="ct8-title">
                      {item.url ? (
                        <a href={item.url} target="_blank" rel="noopener noreferrer">
                          {item.title}
                        </a>
                      ) : (
                        item.title
                      )}
                    </p>
                    {item.org && <p className="ct8-org">{item.org}</p>}
                    <p className="ct8-line">{[item.place, item.when ?? item.years].filter(Boolean).join(', ')}</p>
                    {item.materials.length > 0 && (
                      <p className="ct8-line">
                        <span className="ct8-key">Materials:</span> {item.materials.join(', ')}
                      </p>
                    )}
                    {(item.summary || item.bullets.length > 0) && <p className="ct8-caption">{item.summary ?? item.bullets.join(' ')}</p>}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      ))}
      <div className="ct8-room">
        <header className="ct8-room-head">
          <p className="ct8-room-no">Room {NUMERALS[CV_TEXT_SECTIONS.length]}</p>
          <h3 id="cv-skills" className="ct8-room-title">
            Catalogue of skills
          </h3>
        </header>
        <ol className="ct8-catalogue">
          {SKILL_GROUPS.map((group) => (
            <li key={group.title}>
              <p className="ct8-cat-title">{group.title}</p>
              <p className="ct8-cat-items">{group.items.join(' · ')}</p>
            </li>
          ))}
          <li>
            <p className="ct8-cat-title">Languages</p>
            <p className="ct8-cat-items">{LANGUAGES.join(' · ')}</p>
          </li>
        </ol>
      </div>
    </section>
  );
};
