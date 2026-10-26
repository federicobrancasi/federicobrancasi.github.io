import React, { useEffect, useRef, useState } from 'react';
import { CvLogo } from '../cvlogo';
import { ALL_ITEMS, CV_TEXT_SECTIONS, SKILL_GROUPS } from './data';
import { ExhibitLabel } from './ExhibitLabel';
import { CvTextHead } from './parts';

/** 12 · Spotlight: one entry at a time, its logo huge and its label beside it; arrows (or ← →, or a swipe) move on,
 * and a strip of every logo, grouped by section, jumps anywhere. */
export const CvTextSpotlight: React.FC = () => {
  const [current, setCurrent] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);
  const item = ALL_ITEMS[current];
  const go = (index: number) => setCurrent((index + ALL_ITEMS.length) % ALL_ITEMS.length);

  // Keep the current logo in view in the strip.
  useEffect(() => {
    const element = strip.current;
    const active = element?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!element || !active) return;
    element.scrollTo({ left: active.offsetLeft - (element.clientWidth - active.offsetWidth) / 2, behavior: 'smooth' });
  }, [current]);

  let index = -1;
  return (
    <section className="av-cvtext ct ct12" aria-labelledby="av-cvtext-title">
      <CvTextHead />
      <div
        className="ct12-stage"
        tabIndex={0}
        aria-roledescription="carousel"
        aria-label={`Entry ${current + 1} of ${ALL_ITEMS.length}`}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') go(current + 1);
          if (event.key === 'ArrowLeft') go(current - 1);
        }}
        onTouchStart={(event) => {
          touch.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => {
          if (touch.current === null) return;
          const moved = event.changedTouches[0].clientX - touch.current;
          if (Math.abs(moved) > 50) go(current + (moved < 0 ? 1 : -1));
          touch.current = null;
        }}
      >
        <p className="ct12-where">
          {item.sectionLabel} · {current + 1} / {ALL_ITEMS.length}
        </p>
        <div key={current} className="ct12-show cvl-entry">
          <div className="ct12-light">
            <CvLogo ids={item.logos} />
          </div>
          <ExhibitLabel item={item} className="ct12-label" />
        </div>
        <button type="button" className="ct12-arrow ct12-arrow--prev" onClick={() => go(current - 1)} aria-label="Previous entry">
          ←
        </button>
        <button type="button" className="ct12-arrow ct12-arrow--next" onClick={() => go(current + 1)} aria-label="Next entry">
          →
        </button>
      </div>

      <div ref={strip} className="ct12-strip">
        {CV_TEXT_SECTIONS.map((section) => (
          <div key={section.id} className="ct12-group">
            <p id={`cv-${section.id}`} className="ct12-group-name">
              {section.label}
            </p>
            <div className="ct12-thumbs">
              {section.items.map((entry) => {
                index += 1;
                const at = index;
                return (
                  <button
                    key={entry.key}
                    type="button"
                    className="ct12-thumb"
                    aria-current={at === current}
                    aria-label={`${entry.title}${entry.org ? `, ${entry.org}` : ''}`}
                    title={entry.title}
                    onClick={() => setCurrent(at)}
                  >
                    <CvLogo ids={entry.logos} />
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="ct12-skills">
        <h3 id="cv-skills" className="ct12-skills-title">
          Skills
        </h3>
        {SKILL_GROUPS.map((group) => (
          <p key={group.title} className="ct12-skill">
            <span>{group.title}</span> {group.items.join(' · ')}
          </p>
        ))}
      </div>
    </section>
  );
};
