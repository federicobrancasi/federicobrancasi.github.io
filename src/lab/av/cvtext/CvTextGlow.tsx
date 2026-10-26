import * as React from 'react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { CV_TEXT_SECTIONS, LANGUAGES, SKILL_GROUPS } from './data';
import type { CvItem, CvSectionData } from './data';
import { CvTextHead } from './parts';
import { CvLogo } from '../cvlogo';
import { CV_LOGOS } from '../cvlogos';

type Size = 'big' | 'md' | 'sm';

const SIZE: Record<CvSectionData['id'], Size> = {
  experience: 'big',
  education: 'md',
  projects: 'md',
  awards: 'sm',
  certifications: 'sm',
};

const pad = (n: number) => String(n).padStart(2, '0');

const Card: React.FC<{ item: CvItem; size: Size }> = ({ item, size }) => {
  const [open, setOpen] = useState(false);
  const [over, setOver] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const id = useId();
  const hasText = Boolean(item.summary) || item.bullets.length > 0;

  useEffect(() => {
    const el = body.current;
    if (!el || open) return;
    const check = () => setOver(el.scrollHeight > el.clientHeight + 2);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open]);

  const first = item.logos[0];
  const brand = first ? CV_LOGOS[first] : undefined;
  const tint = { '--ct17-c': brand?.c, '--ct17-cd': brand?.cd } as React.CSSProperties;
  const tags =
    size === 'sm' ? [] : (item.stack?.length ? item.stack : item.materials).slice(0, 6);
  const meta = [item.org, item.place].filter(Boolean).join(' · ');
  const date = item.when || item.years;

  return (
    <article className={`cvl-entry ct17-card ct17-${size}`} style={tint}>
      <div className="ct17-top">
        <span className="ct17-logo">
          <CvLogo ids={item.logos} />
        </span>
        {date && <span className="ct17-yr">{date}</span>}
      </div>
      <h4 className="ct17-t">
        {item.url ? (
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            {item.title}
            <span className="ct17-arr" aria-hidden="true">
              ↗
            </span>
          </a>
        ) : (
          item.title
        )}
      </h4>
      {meta && <p className="ct17-org">{meta}</p>}
      {hasText && (
        <div
          id={id}
          ref={body}
          className="ct17-body"
          data-open={open || undefined}
          data-over={(over && !open) || undefined}
        >
          {item.summary && <p>{item.summary}</p>}
          {item.bullets.length > 0 && (
            <ul>
              {item.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      {hasText && over && (
        <button
          type="button"
          className="ct17-more"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="ct17-pm" aria-hidden="true" />
          {open ? 'Show less' : 'Read more'}
        </button>
      )}
      {tags.length > 0 && <p className="ct17-tags">{tags.join(' · ')}</p>}
    </article>
  );
};

const Head: React.FC<{ id: string; label: string; count: number }> = ({ id, label, count }) => (
  <header className="ct17-hd">
    <h3 id={id} className="ct17-h">
      {label}
    </h3>
    <span className="ct17-n">{pad(count)}</span>
  </header>
);

export const CvTextGlow: React.FC = () => {
  const wrap = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const off = useRef<number>();
  const last = useRef<[number, number] | null>(null);

  const paint = useCallback(() => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const root = wrap.current;
      const p = last.current;
      if (!root || !p) return;
      const [x, y] = p;
      const cards = Array.from(root.querySelectorAll<HTMLElement>('.ct17-card'));
      const rects = cards.map((c) => c.getBoundingClientRect());
      const box = root.getBoundingClientRect();
      const h = window.innerHeight;
      root.style.setProperty('--x', `${x - box.left}px`);
      root.style.setProperty('--y', `${y - box.top}px`);
      cards.forEach((c, i) => {
        const r = rects[i];
        if (!r || r.bottom < -200 || r.top > h + 200) return;
        c.style.setProperty('--x', `${x - r.left}px`);
        c.style.setProperty('--y', `${y - r.top}px`);
      });
      root.dataset.lit = '';
    });
  }, []);

  const light = (x: number, y: number) => {
    window.clearTimeout(off.current);
    last.current = [x, y];
    paint();
  };

  const dark = (delay = 0) => {
    window.clearTimeout(off.current);
    off.current = window.setTimeout(() => {
      if (wrap.current) delete wrap.current.dataset.lit;
    }, delay);
  };

  useEffect(() => {
    const onScroll = () => {
      if (wrap.current?.dataset.lit !== undefined) paint();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf.current);
      window.clearTimeout(off.current);
    };
  }, [paint]);

  return (
    <section className="av-cvtext ct ct17" aria-labelledby="av-cvtext-title">
      <CvTextHead />
      <div
        ref={wrap}
        className="ct17-wrap"
        onPointerMove={(e) => light(e.clientX, e.clientY)}
        onPointerDown={(e) => light(e.clientX, e.clientY)}
        onPointerLeave={(e) => dark(e.pointerType === 'mouse' ? 0 : 1400)}
        onFocus={(e) => {
          const t = e.target as HTMLElement;
          const card = t.closest('.ct17-card');
          if (!card || !t.matches(':focus-visible')) return;
          const r = card.getBoundingClientRect();
          light(r.left + r.width / 2, r.top + r.height / 3);
        }}
        onBlur={(e) => {
          if (!wrap.current?.contains(e.relatedTarget as Node | null)) dark();
        }}
      >
        {CV_TEXT_SECTIONS.map((s) => (
          <section key={s.id} className="ct17-sec" aria-labelledby={`cv-${s.id}`}>
            <Head id={`cv-${s.id}`} label={s.label} count={s.items.length} />
            <div className={`ct17-g ct17-g-${s.id}`}>
              {s.items.map((it) => (
                <Card key={it.key} item={it} size={SIZE[s.id]} />
              ))}
            </div>
          </section>
        ))}
        <section className="ct17-sec" aria-labelledby="cv-skills">
          <Head id="cv-skills" label="Skills" count={SKILL_GROUPS.length} />
          <div className="ct17-g ct17-g-skills">
            {SKILL_GROUPS.map((g) => (
              <div key={g.title} className="ct17-card ct17-skill">
                <h4 className="ct17-st">{g.title}</h4>
                <ul className="ct17-sk">
                  {g.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="ct17-card ct17-skill ct17-lang">
              <h4 className="ct17-st">Languages</h4>
              <ul className="ct17-sk">
                {LANGUAGES.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
};
