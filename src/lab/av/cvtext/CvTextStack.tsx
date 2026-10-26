import React, { useEffect, useRef } from 'react';
import { CV_TEXT_SECTIONS, LANGUAGES, SKILL_GROUPS } from './data';
import type { CvItem, CvSectionData } from './data';
import { CvTextHead } from './parts';
import { CvLogo } from '../cvlogo';
import { CV_LOGOS } from '../cvlogos';

type Sid = CvSectionData['id'];
const DECKS: Sid[] = ['experience', 'education', 'projects'];
const pad = (n: number) => String(n).padStart(2, '0');

const tint = (it: CvItem): Record<string, string> => {
  const [first] = it.logos;
  const l = first ? CV_LOGOS[first] : undefined;
  return l ? { '--ct15-gd': l.cd, '--ct15-gl': l.c } : {};
};

const Name: React.FC<{ it: CvItem }> = ({ it }) =>
  it.url ? (
    <a className="ct15-link" href={it.url} target="_blank" rel="noreferrer">
      {it.title}
      <span aria-hidden="true"> ↗</span>
    </a>
  ) : (
    <>{it.title}</>
  );

const Text: React.FC<{ it: CvItem }> = ({ it }) => (
  <>
    {it.summary && <p className="ct15-sum">{it.summary}</p>}
    {it.bullets.length > 0 && (
      <ul className="ct15-bul">
        {it.bullets.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
    )}
  </>
);

const Card: React.FC<{ it: CvItem; i: number; n: number }> = ({ it, i, n }) => {
  const meta = [it.org, it.place].filter(Boolean).join(' · ');
  const tags = it.stack && it.stack.length > 0 ? it.stack : it.materials;
  return (
    <article
      className="cvl-entry ct15-card"
      style={{ ...tint(it), '--i': i } as React.CSSProperties}
    >
      <div className="ct15-side">
        <div className="ct15-logo">
          <CvLogo ids={it.logos} />
        </div>
        {it.years && <p className="ct15-years">{it.years}</p>}
      </div>
      <div className="ct15-body">
        <p className="ct15-top">
          <span className="ct15-idx">
            {pad(i + 1)} / {pad(n)}
          </span>
          {it.when && <span>{it.when}</span>}
        </p>
        <h4 className="ct15-title">
          <Name it={it} />
        </h4>
        {meta && <p className="ct15-org">{meta}</p>}
        <Text it={it} />
        {tags.length > 0 && <p className="ct15-tags">{tags.join(' · ')}</p>}
      </div>
    </article>
  );
};

const Head: React.FC<{ id: string; label: string; count: number }> = ({
  id,
  label,
  count,
}) => (
  <h3 id={id} className="ct15-h">
    <span>{label}</span>
    <small>{pad(count)}</small>
  </h3>
);

export const CvTextStack: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const decks = Array.from(root.querySelectorAll<HTMLElement>('.ct15-deck')).map(
      (d) => Array.from(d.querySelectorAll<HTMLElement>(':scope > .ct15-card')),
    );
    const all = decks.flat();
    const ro = new ResizeObserver(() =>
      all.forEach((c) => c.style.setProperty('--h', `${c.offsetHeight}px`)),
    );
    all.forEach((c) => ro.observe(c));
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    const tick = () => {
      raf = 0;
      decks.forEach((cards) =>
        cards.forEach((c, i) => {
          const next = cards[i + 1];
          if (!next) return;
          const h = c.offsetHeight || 1;
          const over = c.getBoundingClientRect().top + h - next.getBoundingClientRect().top;
          const p = still.matches ? 0 : Math.min(1, Math.max(0, over / h));
          c.style.setProperty('--p', p.toFixed(3));
        }),
      );
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    still.addEventListener('change', on);
    on();
    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      still.removeEventListener('change', on);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const skillCount = SKILL_GROUPS.reduce((n, g) => n + g.items.length, 0);

  return (
    <section className="av-cvtext ct ct15" aria-labelledby="av-cvtext-title">
      <CvTextHead />
      <div ref={ref}>
        {CV_TEXT_SECTIONS.filter((s) => DECKS.includes(s.id)).map((s) => (
          <div key={s.id} className="ct15-part">
            <Head id={`cv-${s.id}`} label={s.label} count={s.items.length} />
            <div className="ct15-deck">
              {s.items.map((it, i) => (
                <Card key={it.key} it={it} i={i} n={s.items.length} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {CV_TEXT_SECTIONS.filter((s) => !DECKS.includes(s.id)).map((s) => (
        <div key={s.id} className="ct15-part">
          <Head id={`cv-${s.id}`} label={s.label} count={s.items.length} />
          <ul className="ct15-grid">
            {s.items.map((it) => (
              <li
                key={it.key}
                className="cvl-entry ct15-tile"
                style={tint(it) as React.CSSProperties}
              >
                <div className="ct15-tlogo">
                  <CvLogo ids={it.logos} />
                </div>
                <div className="ct15-tbody">
                  <h4 className="ct15-tt">
                    <Name it={it} />
                  </h4>
                  <p className="ct15-org">
                    {[it.org, it.when || it.years].filter(Boolean).join(' · ')}
                  </p>
                  <Text it={it} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <div className="ct15-part">
        <Head id="cv-skills" label="Skills" count={skillCount} />
        <div className="ct15-skills">
          {SKILL_GROUPS.map((g) => (
            <div key={g.title} className="ct15-sg">
              <h4>{g.title}</h4>
              <p>{g.items.join(' · ')}</p>
            </div>
          ))}
        </div>
        <p className="ct15-langs">
          <span className="ct15-lk">Languages</span>
          {LANGUAGES.map((l) => (
            <span key={l} className="ct15-lang">
              {l}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
};
