import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CV_TEXT_SECTIONS, SKILL_GROUPS, LANGUAGES, type CvItem } from './data';
import { CvTextHead } from './parts';
import { CvLogo } from '../cvlogo';
import { CV_LOGOS, type CvLogoId } from '../cvlogos';

const pad = (n: number) => String(n).padStart(2, '0');

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '');
  } catch {
    return 'Open link';
  }
};

/** Lab choices for this version, kept in the address: GitHub's colour, the watermark, how phones bloom. */
type GitHubTone = 'purple' | 'blue' | 'neutral';
type Watermark = 'whole' | 'crop' | 'none';
type Mobile = 'line' | 'stay' | 'tap';
const GITHUB: Record<GitHubTone, { c: string; cd: string }> = {
  purple: { c: '#8250df', cd: '#a371f7' },
  blue: { c: '#0969da', cd: '#58a6ff' },
  neutral: { c: '#57606a', cd: '#8b949e' },
};
const OPTIONS = {
  gh: ['purple', 'blue', 'neutral'],
  wm: ['whole', 'crop', 'none'],
  mob: ['line', 'stay', 'tap'],
} as const;

/** GitHub is white or black, no colour: a row takes its tint from its first logo that has one (Enhanced File Explorer →
 * Chrome); a row that is only GitHub uses the GitHub colour chosen. */
const accentOf = (item: CvItem): CvLogoId => item.logos.find((id) => id !== 'github') ?? item.logos[0];
const tint = (item: CvItem, gh: GitHubTone) => {
  const id = accentOf(item);
  const l = id === 'github' ? GITHUB[gh] : CV_LOGOS[id];
  return { '--ct21-cd': l.cd, '--ct21-cl': l.c } as React.CSSProperties;
};

interface RowProps {
  id: string;
  item: CvItem;
  open: boolean;
  onToggle: () => void;
  gh: GitHubTone;
}

const Row: React.FC<RowProps> = ({ id, item, open, onToggle, gh }) => {
  const tags = Array.from(new Set([...(item.stack ?? []), ...item.materials]));
  const meta = [item.years ? item.when : undefined, item.place].filter(Boolean).join(' · ');
  const hasMore = Boolean(
    meta || item.summary || item.bullets.length || tags.length || item.url
  );
  const pid = `ct21-p-${id}`;
  const head = (
    <>
      <span className="ct21-logo">
        <CvLogo ids={item.logos} />
      </span>
      <span className="ct21-main">
        <span className="ct21-title">{item.title}</span>
        {item.org && <span className="ct21-org">{item.org}</span>}
      </span>
      <span className="ct21-years">{item.years || item.when}</span>
      {hasMore && <span className="ct21-plus" aria-hidden="true" />}
    </>
  );

  return (
    <li className={`cvl-entry ct21-row${open ? ' is-open' : ''}`} style={tint(item, gh)} data-ct21-row="">
      <span className="ct21-wash" aria-hidden="true" />
      <span className="ct21-wm" aria-hidden="true">
        <CvLogo ids={[accentOf(item)]} />
      </span>
      {hasMore ? (
        <button
          type="button"
          className="ct21-head"
          aria-expanded={open}
          aria-controls={pid}
          onClick={onToggle}
        >
          {head}
        </button>
      ) : (
        <div className="ct21-head">{head}</div>
      )}
      {hasMore && (
        <div className="ct21-panel" id={pid} role="region" aria-label={item.title}>
          <div className="ct21-inner">
            <div className="ct21-body">
              {meta && <p className="ct21-meta">{meta}</p>}
              {item.summary && <p className="ct21-sum">{item.summary}</p>}
              {item.bullets.length > 0 && (
                <ul className="ct21-bul">
                  {item.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
              {tags.length > 0 && (
                <ul className="ct21-tags" aria-label="Skills used">
                  {tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
              {item.url && (
                <a className="ct21-link" href={item.url} target="_blank" rel="noreferrer">
                  {host(item.url)} <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </li>
  );
};

const pick = <T extends string>(value: string | null, choices: readonly T[]): T =>
  choices.includes(value as T) ? (value as T) : choices[0];

/** The lab's Try bar: the three choices, and whether to show the phone behaviour on this screen too. */
const TryBar: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };
  const rows: [keyof typeof OPTIONS, string][] = [
    ['gh', 'GitHub colour'],
    ['wm', 'Watermark'],
    ['mob', 'Phones'],
  ];
  return (
    <div className="ct21-try" role="group" aria-label="Try options for this version">
      {rows.map(([key, label]) => {
        const current = pick(params.get(key), OPTIONS[key]);
        return (
          <p key={key} className="ct21-try-row">
            <span className="ct21-try-label">{label}</span>
            {OPTIONS[key].map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={current === value}
                onClick={() => set(key, value === OPTIONS[key][0] ? null : value)}
              >
                {value}
              </button>
            ))}
          </p>
        );
      })}
      <p className="ct21-try-row">
        <span className="ct21-try-label">Preview</span>
        <button type="button" aria-pressed={params.get('force') === '1'} onClick={() => set('force', params.get('force') === '1' ? null : '1')}>
          phone behaviour here
        </button>
      </p>
    </div>
  );
};

/** On phones (no hover), how rows bloom as you scroll: the one crossing the middle of the screen (line), each once as
 * it arrives and then a little (stay), or none (tap; only open rows). */
function useScrollBloom(root: React.RefObject<HTMLElement>, mode: Mobile, active: boolean) {
  useEffect(() => {
    const element = root.current;
    if (!element || !active || mode === 'tap') return;
    const rows = [...element.querySelectorAll<HTMLElement>('[data-ct21-row]')];
    const clear = () =>
      rows.forEach((row) => {
        delete row.dataset.lit;
        delete row.dataset.seen;
      });

    if (mode === 'line') {
      // The one row nearest the middle of the screen, if it's close enough; checked on scroll, once per frame.
      let frame = 0;
      let current: HTMLElement | null = null;
      const update = () => {
        frame = 0;
        const middle = window.innerHeight / 2;
        let best: HTMLElement | null = null;
        let distance = Infinity;
        rows.forEach((row) => {
          const box = row.getBoundingClientRect();
          const gap = box.top > middle ? box.top - middle : box.bottom < middle ? middle - box.bottom : 0;
          if (gap < distance) {
            distance = gap;
            best = row;
          }
        });
        const next = distance < window.innerHeight * 0.12 ? best : null;
        if (next === current) return;
        if (current) delete current.dataset.lit;
        if (next) (next as HTMLElement).dataset.lit = '';
        current = next;
      };
      const onScroll = () => {
        if (!frame) frame = requestAnimationFrame(update);
      };
      update();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        clear();
      };
    }

    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) (entry.target as HTMLElement).dataset.seen = '';
        }),
      // As rows arrive in the lower part of the screen.
      { rootMargin: '0px 0px -22% 0px' },
    );
    rows.forEach((row) => observer.observe(row));
    return () => {
      observer.disconnect();
      clear();
    };
  }, [root, mode, active]);
}

export const CvTextTint: React.FC = () => {
  const [params] = useSearchParams();
  const gh = pick(params.get('gh'), OPTIONS.gh);
  const wm = pick(params.get('wm'), OPTIONS.wm);
  const mob = pick(params.get('mob'), OPTIONS.mob);
  const force = params.get('force') === '1';
  const [noHover, setNoHover] = useState(() => window.matchMedia('(hover: none)').matches);
  useEffect(() => {
    const query = window.matchMedia('(hover: none)');
    const update = () => setNoHover(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const phone = noHover || force;
  const root = useRef<HTMLElement>(null);
  useScrollBloom(root, mob, phone);
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());
  const toggle = (key: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  const skillCount = SKILL_GROUPS.reduce((n, g) => n + g.items.length, 0);

  return (
    <section
      ref={root}
      className="av-cvtext ct ct21"
      aria-labelledby="av-cvtext-title"
      data-wm={wm}
      data-mob={phone ? mob : undefined}
    >
      <CvTextHead>
        <TryBar />
      </CvTextHead>
      {CV_TEXT_SECTIONS.map((sec) => (
        <div key={sec.id} className="ct21-sec">
          <h3 id={`cv-${sec.id}`} className="ct21-h">
            {sec.label}
            <span className="ct21-n">{pad(sec.items.length)}</span>
          </h3>
          <ul className="ct21-list">
            {sec.items.map((item) => {
              const id = `${sec.id}-${item.key}`;
              return (
                <Row
                  key={id}
                  id={id}
                  item={item}
                  open={open.has(id)}
                  onToggle={() => toggle(id)}
                  gh={gh}
                />
              );
            })}
          </ul>
        </div>
      ))}
      <div className="ct21-sec">
        <h3 id="cv-skills" className="ct21-h">
          Skills
          <span className="ct21-n">{pad(skillCount)}</span>
        </h3>
        <dl className="ct21-skills">
          {SKILL_GROUPS.map((g) => (
            <div key={g.title} className="ct21-sg">
              <dt>{g.title}</dt>
              <dd>
                <ul>
                  {g.items.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
          <div className="ct21-sg">
            <dt>Languages</dt>
            <dd>
              <ul>
                {LANGUAGES.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
};
