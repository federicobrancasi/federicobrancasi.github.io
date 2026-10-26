import React, { useEffect, useRef, useState } from 'react';
import { ALL_ITEMS, CV_TEXT_SECTIONS, LANGUAGES, SKILL_GROUPS } from './data';
import type { CvItem, CvSectionData } from './data';
import { CvTextHead } from './parts';
import { CvLogo } from '../cvlogo';
import { CV_LOGOS } from '../cvlogos';

type SectionId = CvSectionData['id'];
type Size = 'xl' | 'l' | 'm';

const SIZE: Record<SectionId, Size> = {
  experience: 'xl',
  education: 'xl',
  projects: 'xl',
  awards: 'l',
  certifications: 'm',
};
const BY_KEY = new Map(ALL_ITEMS.map((it) => [it.key, it]));
const pad = (n: number) => String(n).padStart(2, '0');
const host = (u: string) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

const nameOf = (it: CvItem, s: SectionId): string => {
  if (s === 'experience' || s === 'education') return it.org ?? it.title;
  if (s === 'projects') {
    const i = it.title.indexOf(':');
    return i > 0 ? it.title.slice(0, i).trim() : it.title;
  }
  return it.title;
};

const metaOf = (it: CvItem, s: SectionId): string => {
  let lead = '';
  if (s === 'experience' || s === 'education') lead = it.org ? it.title : '';
  else if (s === 'projects') {
    const i = it.title.indexOf(':');
    lead = i > 0 ? it.title.slice(i + 1).trim() : '';
  } else lead = it.org ?? '';
  return [lead, it.years || it.when].filter(Boolean).join(' · ');
};

interface RowProps {
  id: string;
  idx: number;
  size: Size;
  name: string;
  meta: string;
  open: boolean;
  hot?: boolean;
  entry?: boolean;
  tint?: React.CSSProperties;
  onToggle: () => void;
  onHover?: (on: boolean, e: React.PointerEvent) => void;
  children: React.ReactNode;
}

const Row: React.FC<RowProps> = ({ id, idx, size, name, meta, open, hot, entry, tint, onToggle, onHover, children }) => (
  <li
    className={`ct14-row${entry ? ' cvl-entry' : ''}${open ? ' is-open' : ''}${hot ? ' is-hot' : ''}`}
    style={tint}
  >
    <h4 className="ct14-h">
      <button
        type="button"
        id={`ct14-b-${id}`}
        className="ct14-btn"
        data-size={size}
        aria-expanded={open}
        aria-controls={`ct14-p-${id}`}
        onClick={onToggle}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') onHover?.(true, e);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') onHover?.(false, e);
        }}
      >
        <span className="ct14-idx" aria-hidden="true">{pad(idx)}</span>
        <span className="ct14-name">{name}</span>
        <span className="ct14-meta">{meta}</span>
        <span className="ct14-plus" aria-hidden="true" />
      </button>
    </h4>
    <div id={`ct14-p-${id}`} role="region" aria-labelledby={`ct14-b-${id}`} className="ct14-panel">
      <div className="ct14-in">
        <div className="ct14-body">{children}</div>
      </div>
    </div>
  </li>
);

const EntryBody: React.FC<{ it: CvItem }> = ({ it }) => {
  const tags = Array.from(new Set([...(it.stack ?? []), ...it.materials]));
  const facts = [it.when || it.years, it.place].filter(Boolean).join(' · ');
  return (
    <div className="ct14-ent">
      <span className="ct14-plogo">
        <CvLogo ids={it.logos} />
      </span>
      <div className="ct14-text">
        {facts && <p className="ct14-facts">{facts}</p>}
        <p className="ct14-role">
          {it.title}
          {it.org ? <span> — {it.org}</span> : null}
        </p>
        {it.summary && <p>{it.summary}</p>}
        {it.bullets.length > 0 && (
          <ul className="ct14-bul">
            {it.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        )}
        {tags.length > 0 && <p className="ct14-tags">{tags.join(' / ')}</p>}
        {it.url && (
          <a className="ct14-link" href={it.url} target="_blank" rel="noreferrer">
            {host(it.url)} <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </div>
  );
};

const Label: React.FC<{ id: string; text: string; count: number }> = ({ id, text, count }) => (
  <div className="ct14-label">
    <h3 id={id}>{text}</h3>
    <span className="ct14-count">{pad(count)}</span>
  </div>
);

export const CvTextBigType: React.FC = () => {
  const [open, setOpen] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const last = useRef<string | null>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0, snap: true });
  if (hover) last.current = hover;

  const place = (e: React.PointerEvent) => {
    const el = floatRef.current;
    if (!el || e.pointerType !== 'mouse') return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    let x = e.clientX + 36;
    if (x + w > window.innerWidth - 16) x = e.clientX - w - 36;
    const y = Math.min(Math.max(e.clientY - h / 2, 80), window.innerHeight - h - 16);
    target.current = { x, y };
  };

  useEffect(() => {
    const el = floatRef.current;
    if (!hover || !el) {
      pos.current.snap = true;
      return;
    }
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const tick = () => {
      const t = target.current;
      const p = pos.current;
      const k = still || p.snap ? 1 : 0.14;
      const dx = (t.x - p.x) * k;
      p.x += dx;
      p.y += (t.y - p.y) * k;
      const r = still || p.snap ? 0 : Math.max(-9, Math.min(9, dx * 0.35));
      p.snap = false;
      el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${r}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hover]);

  const toggle = (k: string) => setOpen((o) => (o === k ? null : k));
  const hoverFor = (k: string) => (on: boolean, e: React.PointerEvent) => {
    if (on) place(e);
    setHover((h) => (on ? k : h === k ? null : h));
  };
  const shown = last.current ? BY_KEY.get(last.current) : undefined;

  return (
    <section className={`av-cvtext ct ct14${hover ? ' ct14-dim' : ''}`} aria-labelledby="av-cvtext-title">
      <CvTextHead />
      {CV_TEXT_SECTIONS.map((s) => (
        <div key={s.id} className="ct14-sec">
          <Label id={`cv-${s.id}`} text={s.label} count={s.items.length} />
          <ul className="ct14-list" onPointerMove={place}>
            {s.items.map((it, i) => {
              const [first] = it.logos;
              const c = first ? CV_LOGOS[first] : undefined;
              const tint = c ? ({ '--ct14-c': c.cd, '--ct14-cl': c.c } as React.CSSProperties) : undefined;
              return (
                <Row
                  key={it.key}
                  id={it.key}
                  idx={i + 1}
                  size={SIZE[s.id]}
                  name={nameOf(it, s.id)}
                  meta={metaOf(it, s.id)}
                  open={open === it.key}
                  hot={hover === it.key}
                  entry
                  tint={tint}
                  onToggle={() => toggle(it.key)}
                  onHover={hoverFor(it.key)}
                >
                  <EntryBody it={it} />
                </Row>
              );
            })}
          </ul>
        </div>
      ))}
      <div className="ct14-sec">
        <Label id="cv-skills" text="Skills" count={SKILL_GROUPS.length} />
        <ul className="ct14-list ct14-skl">
          {SKILL_GROUPS.map((g, i) => (
            <Row
              key={g.title}
              id={`skill-${i}`}
              idx={i + 1}
              size="m"
              name={g.title}
              meta={`${g.items.length} skills`}
              open={open === `skill-${i}`}
              onToggle={() => toggle(`skill-${i}`)}
            >
              <p className="ct14-skills">
                {g.items.map((x) => (
                  <span key={x}>{x}</span>
                ))}
              </p>
            </Row>
          ))}
        </ul>
        <div className="ct14-langs">
          <h4>Languages</h4>
          <p>{LANGUAGES.join(' · ')}</p>
        </div>
      </div>
      <div ref={floatRef} className={`ct14-float${hover && hover !== open ? ' is-on' : ''}`} aria-hidden="true">
        <div className="ct14-float-in">{shown && <CvLogo ids={shown.logos} />}</div>
      </div>
    </section>
  );
};
