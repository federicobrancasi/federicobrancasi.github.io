import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CV_TEXT_SECTIONS, LANGUAGES, SKILL_GROUPS } from './data';
import type { CvItem } from './data';
import { CvTextHead } from './parts';
import { CvLogo } from '../cvlogo';

const MQ = '(min-width: 960px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)';
const ROW: Record<string, number> = { experience: 1, education: 2, projects: 4, awards: 5 };
const LANES = CV_TEXT_SECTIONS.filter((s) => s.id !== 'certifications');
const CERTS = CV_TEXT_SECTIONS.filter((s) => s.id === 'certifications');

const yearOf = (it: CvItem): number => {
  const m = `${it.years} ${it.when ?? ''}`.match(/\d{4}/);
  return it.start || it.end || (m ? Number(m[0]) : 0);
};
const KNOWN = LANES.flatMap((s) => s.items.map(yearOf)).filter((y) => y > 0);
const Y0 = Math.min(2020, ...KNOWN);
const Y1 = Math.max(2026, ...KNOWN);
const YEARS = Array.from({ length: Y1 - Y0 + 1 }, (_, i) => Y0 + i);
const cellsOf = (items: CvItem[]) =>
  YEARS.map((y) => ({ y, items: items.filter((it) => (yearOf(it) || Y1) === y) })).filter(
    (c) => c.items.length > 0,
  );

const Meta = ({ it }: { it: CvItem }) =>
  it.org || it.place ? (
    <p className="ct16-org">{[it.org, it.place].filter(Boolean).join(' · ')}</p>
  ) : null;

const Body = ({ it }: { it: CvItem }) =>
  it.summary || it.bullets.length > 0 ? (
    <div className="ct16-body">
      {it.summary && <p>{it.summary}</p>}
      {it.bullets.length > 0 && (
        <ul>
          {it.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      )}
    </div>
  ) : null;

const Entry: React.FC<{ it: CvItem; onRead?: (it: CvItem, el: HTMLButtonElement) => void }> = ({
  it,
  onRead,
}) => (
  <article className="cvl-entry ct16-card">
    <CvLogo ids={it.logos} />
    <p className="ct16-when">{it.when || it.years}</p>
    <h4 className="ct16-title">
      {it.url ? (
        <a href={it.url} target="_blank" rel="noreferrer">
          {it.title}
        </a>
      ) : (
        it.title
      )}
    </h4>
    <Meta it={it} />
    <Body it={it} />
    {onRead && (it.summary || it.bullets.length > 0) && (
      <button
        type="button"
        className="ct16-read"
        aria-haspopup="dialog"
        aria-label={`Read more: ${it.title}`}
        onClick={(e) => onRead(it, e.currentTarget)}
      >
        Read
      </button>
    )}
  </article>
);

const Sheet: React.FC<{ it: CvItem; onClose: () => void }> = ({ it, onClose }) => {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    close.current?.focus({ preventScroll: true });
  }, [it]);
  return (
    <div
      className="ct16-sheet"
      role="dialog"
      aria-labelledby="ct16-sheet-title"
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <button ref={close} type="button" className="ct16-close" aria-label="Close" onClick={onClose}>
        ×
      </button>
      <CvLogo ids={it.logos} />
      <p className="ct16-when">{it.when || it.years}</p>
      <h4 id="ct16-sheet-title" className="ct16-sheet-title">
        {it.title}
      </h4>
      <Meta it={it} />
      <Body it={it} />
      {it.stack && it.stack.length > 0 && (
        <ul className="ct16-stack">
          {it.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      )}
    </div>
  );
};

const Group = ({ title, items }: { title: string; items: string[] }) => (
  <div className="ct16-skill">
    <h4>{title}</h4>
    <ul>
      {items.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  </div>
);

export const CvTextHorizon: React.FC = () => {
  const [wide, setWide] = useState(false);
  const [year, setYear] = useState(Y0);
  const [open, setOpen] = useState<CvItem | null>(null);
  const [box, setBox] = useState({ max: 0, w: 0, ml: 0 });
  const outer = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const geo = useRef({ max: 0, vw: 0, ticks: [] as number[], heads: [] as HTMLElement[] });

  useEffect(() => {
    const mq = window.matchMedia(MQ);
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  const update = useCallback(() => {
    const o = outer.current;
    const t = track.current;
    const g = geo.current;
    if (!o || !t) return;
    const x = Math.min(g.max, Math.max(0, -o.getBoundingClientRect().top));
    const p = g.max ? x / g.max : 0;
    t.style.transform = `translate3d(${-x}px, 0, 0)`;
    g.heads.forEach((h) => {
      h.style.transform = `translate3d(${x}px, 0, 0)`;
    });
    if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    const at = x + g.vw * p;
    let i = 0;
    g.ticks.forEach((l, k) => {
      if (l <= at) i = k;
    });
    setYear(YEARS[i]);
  }, []);

  useLayoutEffect(() => {
    const o = outer.current;
    const t = track.current;
    if (!wide || !o || !t) return undefined;
    const g0 = geo.current;
    let raf = 0;
    const measure = () => {
      const g = geo.current;
      const vw = document.documentElement.clientWidth;
      const left = o.getBoundingClientRect().left - (parseFloat(o.style.marginLeft) || 0);
      g.vw = vw;
      g.max = Math.max(0, t.offsetWidth - vw);
      g.ticks = Array.from(t.querySelectorAll<HTMLElement>('.ct16-tick'), (n) => n.offsetLeft);
      g.heads = Array.from(t.querySelectorAll<HTMLElement>('.ct16-lanehead'));
      setBox({ max: g.max, w: vw, ml: -left });
      update();
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(t);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    measure();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', onScroll);
      t.style.transform = '';
      g0.heads.forEach((h) => {
        h.style.transform = '';
      });
    };
  }, [wide, update]);

  const read = useCallback((it: CvItem, el: HTMLButtonElement) => {
    opener.current = el;
    setOpen(it);
  }, []);
  const close = useCallback(() => {
    setOpen(null);
    opener.current?.focus({ preventScroll: true });
  }, []);

  const onFocus = (e: React.FocusEvent<HTMLDivElement>) => {
    const o = outer.current;
    const card = (e.target as HTMLElement).closest<HTMLElement>('.cvl-entry');
    if (!wide || !o || !card) return;
    const g = geo.current;
    const x = Math.min(g.max, Math.max(0, card.offsetLeft + card.offsetWidth / 2 - g.vw / 2));
    window.scrollTo({ top: window.scrollY + o.getBoundingClientRect().top + x, behavior: 'smooth' });
  };

  return (
    <section
      className="av-cvtext ct ct16"
      aria-labelledby="av-cvtext-title"
      data-h={wide ? '' : undefined}
    >
      <CvTextHead />
      <div
        ref={outer}
        className="ct16-scroll"
        style={
          wide
            ? { height: `calc(${box.max}px + 100vh)`, width: box.w || undefined, marginLeft: box.ml }
            : undefined
        }
      >
        <div className="ct16-pin">
          {wide && (
            <span key={year} className="ct16-big" aria-hidden="true">
              {year}
            </span>
          )}
          <div
            ref={track}
            className="ct16-track"
            onFocus={onFocus}
            style={{ '--n': YEARS.length } as React.CSSProperties}
          >
            {LANES.map((s) => (
              <div key={s.id} className="ct16-lane">
                <h3
                  id={`cv-${s.id}`}
                  className="ct16-h ct16-lanehead"
                  style={{ gridRow: ROW[s.id] }}
                >
                  {s.label}
                  <small>{s.items.length}</small>
                </h3>
                {cellsOf(s.items).map(({ y, items }) => (
                  <div
                    key={y}
                    className={`ct16-cell${wide && y === year ? ' is-now' : ''}`}
                    data-side={ROW[s.id] < 3 ? 'up' : 'down'}
                    style={{ gridRow: ROW[s.id], gridColumn: y - Y0 + 2 }}
                  >
                    <span className="ct16-cy">{y}</span>
                    <div className="ct16-items">
                      {items.map((it) => (
                        <Entry key={it.key} it={it} onRead={read} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
            {YEARS.map((y) => (
              <span
                key={y}
                className={`ct16-tick${wide && y === year ? ' is-now' : ''}`}
                style={{ gridColumn: y - Y0 + 2 }}
                aria-hidden="true"
              >
                <span>{y}</span>
              </span>
            ))}
          </div>
          {wide && (
            <div className="ct16-prog" aria-hidden="true">
              <span>{Y0}</span>
              <i>
                <b ref={bar} />
              </i>
              <span>{Y1}</span>
            </div>
          )}
          {wide && open && <Sheet it={open} onClose={close} />}
        </div>
      </div>
      <div className="ct16-rest">
        {CERTS.map((s) => (
          <div key={s.id}>
            <h3 id={`cv-${s.id}`} className="ct16-h">
              {s.label}
              <small>{s.items.length}</small>
            </h3>
            <div className="ct16-certs">
              {s.items.map((it) => (
                <Entry key={it.key} it={it} />
              ))}
            </div>
          </div>
        ))}
        <h3 id="cv-skills" className="ct16-h">
          Skills
        </h3>
        <div className="ct16-skills">
          {SKILL_GROUPS.map((g) => (
            <Group key={g.title} title={g.title} items={g.items} />
          ))}
          <Group title="Languages" items={LANGUAGES} />
        </div>
      </div>
    </section>
  );
};
