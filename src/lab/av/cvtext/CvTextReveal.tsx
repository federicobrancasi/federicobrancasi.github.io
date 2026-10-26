import React, { useEffect, useRef } from 'react';
import { CV_TEXT_SECTIONS, LANGUAGES, SKILL_GROUPS } from './data';
import type { CvItem } from './data';
import { CvTextHead } from './parts';
import { CvLogo } from '../cvlogo';

const pad = (n: number): string => String(n).padStart(2, '0');

const Side: React.FC<{ id: string; n: number; label: string; count: string }> = ({
  id,
  n,
  label,
  count,
}) => (
  <div className="ct20-side">
    <div className="ct20-stick">
      <span className="ct20-idx">{pad(n)}</span>
      <h3 className="ct20-h" id={`ct20-h-${id}`}>
        {label}
      </h3>
      <span className="ct20-count">{count}</span>
      <span className="ct20-bar" aria-hidden="true">
        <i />
      </span>
    </div>
  </div>
);

const Entry: React.FC<{ item: CvItem }> = ({ item }) => {
  const meta = [item.org, item.place].filter(Boolean).join(' · ');
  const year = item.years || item.when || '';
  const when = item.years && item.when ? item.when : '';
  const hasBody = Boolean(item.summary) || item.bullets.length > 0 || (item.stack?.length ?? 0) > 0;
  return (
    <article className="cvl-entry ct20-e ct20-r">
      <div className="ct20-top">
        <p className="ct20-yr">
          {year && <span className="ct20-y">{year}</span>}
          {when && <span className="ct20-when">{when}</span>}
        </p>
        <CvLogo ids={item.logos} />
      </div>
      <h4 className="ct20-t">
        <span className="ct20-tm">
          {item.url ? (
            <a className="ct20-link" href={item.url} target="_blank" rel="noopener noreferrer">
              {item.title}
              <span aria-hidden="true"> ↗</span>
            </a>
          ) : (
            item.title
          )}
        </span>
      </h4>
      {meta && <p className="ct20-meta">{meta}</p>}
      {hasBody && (
        <div className="ct20-body">
          {item.summary && <p className="ct20-sum">{item.summary}</p>}
          {item.bullets.length > 0 && (
            <ul className="ct20-bul">
              {item.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          )}
          {item.stack && item.stack.length > 0 && (
            <p className="ct20-stack">{item.stack.join(' · ')}</p>
          )}
        </div>
      )}
    </article>
  );
};

export const CvTextReveal: React.FC = () => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const secs = Array.from(root.querySelectorAll<HTMLElement>('.ct20-sec'));
    let raf = 0;
    const measure = (): void => {
      raf = 0;
      const vh = window.innerHeight;
      secs.forEach((s) => {
        const r = s.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / Math.max(1, r.height)));
        s.style.setProperty('--p', p.toFixed(4));
      });
    };
    const onScroll = (): void => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let io: IntersectionObserver | null = null;
    // Arm only on the first scroll: until then everything is visible (no-JS, screenshots).
    const arm = (): void => {
      window.removeEventListener('scroll', arm);
      if (reduce || !('IntersectionObserver' in window)) return;
      const obs = new IntersectionObserver(
        (list) => {
          list.forEach((en) => {
            if (!en.isIntersecting) return;
            en.target.setAttribute('data-in', '');
            obs.unobserve(en.target);
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0 },
      );
      io = obs;
      const vh = window.innerHeight;
      root.querySelectorAll<HTMLElement>('.ct20-r').forEach((el) => {
        if (el.getBoundingClientRect().top < vh) el.setAttribute('data-in', '');
        else obs.observe(el);
      });
      root.setAttribute('data-anim', '');
    };
    window.addEventListener('scroll', arm, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('scroll', arm);
      if (raf) cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, []);

  const skillCount = SKILL_GROUPS.reduce((a, g) => a + g.items.length, 0);
  const skillsN = CV_TEXT_SECTIONS.length + 1;

  return (
    <section ref={ref} className="av-cvtext ct ct20" aria-labelledby="av-cvtext-title">
      <CvTextHead />
      <div className="ct20-secs">
        {CV_TEXT_SECTIONS.map((sec, i) => (
          <section
            key={sec.id}
            className="ct20-sec"
            data-id={sec.id}
            aria-labelledby={`ct20-h-${sec.id}`}
          >
            <a id={`cv-${sec.id}`} className="ct20-anchor" />
            <Side
              id={sec.id}
              n={i + 1}
              label={sec.label}
              count={`${pad(sec.items.length)} ${sec.items.length === 1 ? 'entry' : 'entries'}`}
            />
            <div className="ct20-list">
              {sec.items.map((item) => (
                <Entry key={item.key} item={item} />
              ))}
            </div>
          </section>
        ))}
        <section className="ct20-sec" data-id="skills" aria-labelledby="ct20-h-skills">
          <a id="cv-skills" className="ct20-anchor" />
          <Side id="skills" n={skillsN} label="Skills" count={`${skillCount} skills`} />
          <div className="ct20-list">
            {SKILL_GROUPS.map((g) => (
              <div className="ct20-g ct20-r" key={g.title}>
                <div className="ct20-gh">
                  <h4>{g.title}</h4>
                  <span>{pad(g.items.length)}</span>
                </div>
                <ul className="ct20-tags">
                  {g.items.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="ct20-g ct20-r">
              <div className="ct20-gh">
                <h4>Languages</h4>
                <span>{pad(LANGUAGES.length)}</span>
              </div>
              <ul className="ct20-tags">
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
