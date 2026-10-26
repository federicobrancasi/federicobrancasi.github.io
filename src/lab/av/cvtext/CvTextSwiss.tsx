import React, { useEffect, useRef, useState } from 'react';
import { CV_TEXT_SECTIONS, SKILL_GROUPS, LANGUAGES } from './data';
import type { CvItem } from './data';
import { CvTextHead } from './parts';
import { CvLogo } from '../cvlogo';

const pad = (n: number): string => String(n).padStart(2, '0');

const splitYears = (it: CvItem): { big: string; rest: string } => {
  const src = it.years || it.when || '';
  const m = /\d{4}/.exec(src);
  if (!m) return { big: '', rest: src };
  const rest = src
    .slice(m.index + 4)
    .replace(/^[\s—–-]+/, '')
    .trim();
  return { big: m[0], rest: rest ? `— ${rest}` : '' };
};

const Head: React.FC<{ no: string; id: string; label: string; count: string }> = ({
  no,
  id,
  label,
  count,
}) => (
  <header className="ct18-head ct18-g" data-ct18-rv="">
    <span className="ct18-num" aria-hidden="true">
      {no}
    </span>
    <div className="ct18-cap">
      <span className="ct18-count">{count}</span>
      <h3 id={id} className="ct18-h">
        {label}
      </h3>
    </div>
  </header>
);

const Entry: React.FC<{ it: CvItem; no: string }> = ({ it, no }) => {
  const { big, rest } = splitYears(it);
  const meta = [it.org, it.place].filter(Boolean).join(' · ');
  return (
    <li className="cvl-entry ct18-entry ct18-g">
      <div className="ct18-when">
        <span className="ct18-idx">{no}</span>
        <span className={big ? 'ct18-year' : 'ct18-year ct18-nd'}>{big || '—'}</span>
        {rest && <span className="ct18-to">{rest}</span>}
      </div>
      <div className="ct18-stamp">
        <CvLogo ids={it.logos} />
      </div>
      <div className="ct18-txt">
        {meta && <p className="ct18-meta">{meta}</p>}
        <h4 className="ct18-title">
          {it.url ? (
            <a href={it.url} target="_blank" rel="noreferrer">
              {it.title}
              <span aria-hidden="true"> ↗</span>
            </a>
          ) : (
            it.title
          )}
        </h4>
        {it.when && <p className="ct18-date">{it.when}</p>}
        {it.summary && <p className="ct18-p">{it.summary}</p>}
        {it.bullets.length > 0 && (
          <ul className="ct18-ul">
            {it.bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        )}
        {it.stack && it.stack.length > 0 && (
          <p className="ct18-stack">
            <span>Stack</span>
            {it.stack.join(' / ')}
          </p>
        )}
      </div>
    </li>
  );
};

const SkillRow: React.FC<{ no: string; title: string; items: string[] }> = ({
  no,
  title,
  items,
}) => (
  <div className="ct18-srow ct18-g">
    <dt>
      <span className="ct18-sn">{no}</span>
      {title}
    </dt>
    <dd>
      {items.map((s) => (
        <span key={s}>{s}</span>
      ))}
    </dd>
  </div>
);

export const CvTextSwiss: React.FC = () => {
  const [grid, setGrid] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>('[data-ct18-rv]'));
    root.classList.add('ct18-js');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      root.classList.remove('ct18-js');
    };
  }, []);

  const skillCount = SKILL_GROUPS.reduce((n, g) => n + g.items.length, 0);
  const skillNo = CV_TEXT_SECTIONS.length + 1;
  const index = [
    ...CV_TEXT_SECTIONS.map((s) => ({ id: s.id as string, label: s.label, n: s.items.length })),
    { id: 'skills', label: 'Skills', n: skillCount },
  ];

  return (
    <section className="av-cvtext ct ct18" aria-labelledby="av-cvtext-title">
      <CvTextHead />
      <div className="ct18-body" ref={ref}>
        <div className={`ct18-grid ct18-g${grid ? ' is-on' : ''}`} aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i}>{i + 1}</span>
          ))}
        </div>
        <div className="ct18-bar">
          <span>Index</span>
          <button
            type="button"
            className="ct18-tog"
            aria-pressed={grid}
            onClick={() => setGrid((g) => !g)}
          >
            {grid ? 'Hide' : 'Show'} the grid
          </button>
        </div>
        <nav aria-label="CV sections">
          <ol className="ct18-index">
            {index.map((r, i) => (
              <li key={r.id}>
                <a className="ct18-g" href={`#cv-${r.id}`}>
                  <span className="ct18-in">{pad(i + 1)}</span>
                  <span className="ct18-il">{r.label}</span>
                  <span className="ct18-ic">{r.n}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        {CV_TEXT_SECTIONS.map((s, si) => (
          <div className="ct18-sec" key={s.id} data-id={s.id}>
            <Head
              no={pad(si + 1)}
              id={`cv-${s.id}`}
              label={s.label}
              count={`${s.items.length} ${s.items.length === 1 ? 'entry' : 'entries'}`}
            />
            <ol className="ct18-list">
              {s.items.map((it, i) => (
                <Entry key={it.key} it={it} no={`${si + 1}.${pad(i + 1)}`} />
              ))}
            </ol>
          </div>
        ))}
        <div className="ct18-sec" data-id="skills">
          <Head
            no={pad(skillNo)}
            id="cv-skills"
            label="Skills"
            count={`${SKILL_GROUPS.length} groups · ${skillCount} skills`}
          />
          <dl className="ct18-skills">
            {SKILL_GROUPS.map((g, i) => (
              <SkillRow key={g.title} no={`${skillNo}.${pad(i + 1)}`} title={g.title} items={g.items} />
            ))}
            <SkillRow
              no={`${skillNo}.${pad(SKILL_GROUPS.length + 1)}`}
              title="Languages"
              items={LANGUAGES}
            />
          </dl>
        </div>
      </div>
    </section>
  );
};
