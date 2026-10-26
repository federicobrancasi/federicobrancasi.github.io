import React, { useEffect, useRef, useState } from 'react';
import { ALL_ITEMS, CV_TEXT_SECTIONS, LANGUAGES, SKILL_GROUPS } from './data';
import type { CvItem } from './data';
import { CvTextHead } from './parts';
import { CvLogo } from '../cvlogo';
import { CV_LOGOS } from '../cvlogos';

const RADII = [0.15, 0.235, 0.32, 0.405, 0.455];
const SPEED = [2.4, -1.8, 1.3, -1, 0.7];
const OFFSETS = CV_TEXT_SECTIONS.map((_, i) =>
  CV_TEXT_SECTIONS.slice(0, i).reduce((n, s) => n + s.items.length, 0),
);
const TOTAL = ALL_ITEMS.length;

const locate = (g: number) => {
  const ring = OFFSETS.reduce((r, o, i) => (g >= o ? i : r), 0);
  return { ring, pos: g - (OFFSETS[ring] ?? 0) };
};
const pad = (n: number) => String(n).padStart(2, '0');
const when = (it: CvItem) => it.when || it.years;
const orgLine = (it: CvItem) => [it.org, it.place].filter(Boolean).join(' · ');
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const CvTextOrbit: React.FC = () => {
  const [sel, setSel] = useState(0);
  const selRef = useRef(sel);
  const paused = useRef(false);
  const stage = useRef<HTMLDivElement>(null);
  const rings = useRef<(HTMLDivElement | null)[]>([]);
  const dots = useRef<(HTMLButtonElement | null)[]>([]);
  selRef.current = sel;

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const angles = CV_TEXT_SECTIONS.map(() => 0);
    let raf = 0;
    let last = 0;
    let visible = true;
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      const still = reduced();
      const { ring, pos } = locate(selRef.current);
      CV_TEXT_SECTIONS.forEach((s, i) => {
        let a = angles[i] ?? 0;
        if (i === ring) {
          const d = (((((-360 * pos) / s.items.length - a) % 360) + 540) % 360) - 180;
          a += still || Math.abs(d) < 0.05 ? d : d * Math.min(1, dt * 3.5);
        } else if (!paused.current && !still) a += (SPEED[i] ?? 0) * dt;
        angles[i] = a % 360;
        rings.current[i]?.style.setProperty('--ct19-a', `${a % 360}deg`);
      });
      raf = visible ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      if (visible) start();
    });
    io.observe(el);
    start();
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const pick = (g: number, focus = false) => {
    const n = (g + TOTAL) % TOTAL;
    setSel(n);
    if (focus) dots.current[n]?.focus();
  };
  const onKey = (e: React.KeyboardEvent) => {
    const k = e.key;
    const step = k === 'ArrowRight' || k === 'ArrowDown' ? 1 : k === 'ArrowLeft' || k === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    pick(sel + step, true);
  };
  const show = (g: number) => {
    setSel(g);
    stage.current?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
  };

  const item = ALL_ITEMS[sel]!;
  const { ring, pos } = locate(sel);
  const brand = CV_LOGOS[item.logos[0]!];

  return (
    <section className="av-cvtext ct ct19" aria-labelledby="av-cvtext-title">
      <CvTextHead />
      <div
        ref={stage}
        className="ct19-stage"
        style={{ '--ct19-bd': brand.cd, '--ct19-bl': brand.c } as React.CSSProperties}
      >
        <div
          className="ct19-orbit"
          role="group"
          aria-label="CV orbit. Use the arrow keys to move between entries"
          onKeyDown={onKey}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') paused.current = true;
          }}
          onPointerLeave={() => {
            paused.current = false;
          }}
          onFocus={() => {
            paused.current = true;
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) paused.current = false;
          }}
        >
          <span className="ct19-meridian" aria-hidden="true" />
          {CV_TEXT_SECTIONS.map((s, i) => (
            <div
              key={s.id}
              ref={(el) => {
                rings.current[i] = el;
              }}
              className={`ct19-ring${i === ring ? ' is-on' : ''}`}
              style={{ '--ct19-r': RADII[i] } as React.CSSProperties}
            >
              <span className="ct19-rlabel" aria-hidden="true">
                {s.label}
              </span>
              {s.items.map((it, j) => {
                const g = (OFFSETS[i] ?? 0) + j;
                return (
                  <button
                    key={it.key}
                    type="button"
                    ref={(el) => {
                      dots.current[g] = el;
                    }}
                    className={`ct19-dot${g === sel ? ' is-on' : ''}`}
                    style={{ '--ct19-t': `${(360 * j) / s.items.length}deg` } as React.CSSProperties}
                    aria-pressed={g === sel}
                    aria-label={`${it.title}${it.org ? `, ${it.org}` : ''} (${s.label})`}
                    onClick={() => pick(g)}
                  >
                    <span className="ct19-disk">
                      <CvLogo ids={it.logos} />
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
          <span className="ct19-core" aria-hidden="true">
            FB
          </span>
        </div>
        <div className="ct19-panel">
          <div className="ct19-bar">
            <p className="ct19-kicker">
              {item.sectionLabel}
              <span>
                {pad(pos + 1)} / {pad(CV_TEXT_SECTIONS[ring]!.items.length)}
              </span>
            </p>
            <button type="button" className="ct19-step" onClick={() => pick(sel - 1)} aria-label="Previous entry">
              ←
            </button>
            <button type="button" className="ct19-step" onClick={() => pick(sel + 1)} aria-label="Next entry">
              →
            </button>
          </div>
          <div className="ct19-live" aria-live="polite">
            <div key={sel} className="ct19-card">
              <div className="ct19-plogo">
                <CvLogo ids={item.logos} />
              </div>
              <p className="ct19-ptitle">{item.title}</p>
              {orgLine(item) && <p className="ct19-porg">{orgLine(item)}</p>}
              {when(item) && <p className="ct19-pwhen">{when(item)}</p>}
              {item.summary && <p className="ct19-ptext">{item.summary}</p>}
              {item.bullets.length > 0 && (
                <ul className="ct19-bul">
                  {item.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              {item.stack?.length ? <p className="ct19-stack">{item.stack.join(' · ')}</p> : null}
              {item.url && (
                <a className="ct19-plink" href={item.url} target="_blank" rel="noreferrer">
                  Open link ↗
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
      {CV_TEXT_SECTIONS.map((s, i) => (
        <div key={s.id} className="ct19-sec">
          <h3 id={`cv-${s.id}`} className="ct19-h">
            {s.label}
            <span>{pad(s.items.length)}</span>
          </h3>
          <ol className="ct19-items">
            {s.items.map((it, j) => {
              const g = (OFFSETS[i] ?? 0) + j;
              return (
                <li key={it.key} className={`cvl-entry ct19-entry${g === sel ? ' is-on' : ''}`}>
                  <button
                    type="button"
                    className="ct19-find"
                    onClick={() => show(g)}
                    aria-label={`Show ${it.title} in the orbit`}
                  >
                    <CvLogo ids={it.logos} />
                  </button>
                  <div className="ct19-body">
                    <p className="ct19-title">
                      {it.url ? (
                        <a href={it.url} target="_blank" rel="noreferrer">
                          {it.title}
                        </a>
                      ) : (
                        it.title
                      )}
                    </p>
                    {orgLine(it) && <p className="ct19-org">{orgLine(it)}</p>}
                    {it.summary && <p className="ct19-text">{it.summary}</p>}
                    {it.bullets.length > 0 && (
                      <ul className="ct19-bul">
                        {it.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <p className="ct19-when">{when(it)}</p>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
      <div className="ct19-sec">
        <h3 id="cv-skills" className="ct19-h">
          Skills<span>{pad(SKILL_GROUPS.length)}</span>
        </h3>
        <div className="ct19-skills">
          {SKILL_GROUPS.map((g) => (
            <div key={g.title} className="ct19-group">
              <p className="ct19-gt">{g.title}</p>
              <p className="ct19-gi">{g.items.join(' · ')}</p>
            </div>
          ))}
        </div>
        <p className="ct19-langs">
          <span>Languages</span>
          {LANGUAGES.join(' · ')}
        </p>
      </div>
    </section>
  );
};
