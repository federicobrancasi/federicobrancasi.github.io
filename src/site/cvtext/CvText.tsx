import React, { useEffect, useRef, useState } from 'react';
import { CV_TEXT_SECTIONS, SKILL_GROUPS, LANGUAGES, type CvItem } from './data';
import { PERSONAL_INFO } from '@/constants';
import { CvLogo } from '../cvlogo';
import { CV_LOGOS, type CvLogoId } from '../cvlogos';
import { useMedia } from '../page';
import './cvtext.css';

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '');
  } catch {
    return 'Open link';
  }
};

/** GitHub's logo is black or white: rows that are only GitHub take its purple. */
const GITHUB = { c: '#8250df', cd: '#a371f7' };

/** A row takes its tint from its first logo that has a colour (Enhanced File Explorer → Chrome, not GitHub). */
const accentOf = (item: CvItem): CvLogoId => item.logos.find((id) => id !== 'github') ?? item.logos[0];
const tint = (item: CvItem) => {
  const id = accentOf(item);
  const l = id === 'github' ? GITHUB : CV_LOGOS[id];
  return { '--ct21-cd': l.cd, '--ct21-cl': l.c } as React.CSSProperties;
};

interface RowProps {
  id: string;
  item: CvItem;
  open: boolean;
  onToggle: () => void;
}

const Row: React.FC<RowProps> = ({ id, item, open, onToggle }) => {
  const tags = Array.from(new Set([...(item.stack ?? []), ...item.materials]));
  const meta = [item.years ? item.when : undefined, item.place].filter(Boolean).join(' · ');
  const hasMore = Boolean(
    meta || item.summary || item.bullets.length || tags.length || item.url
  );
  const pid = `ct21-p-${id.replace(/[^\w-]+/g, '-')}`;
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
    <li className={`cvl-entry ct21-row${open ? ' is-open' : ''}`} style={tint(item)} data-ct21-row="">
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

/** Without hover (phones, tablets), each row blooms in its colour once, as it scrolls into the lower part of the screen,
 * and then stays lightly tinted. */
function useScrollBloom(root: React.RefObject<HTMLElement>, active: boolean) {
  useEffect(() => {
    const element = root.current;
    if (!element || !active || !('IntersectionObserver' in window)) return;
    const rows = [...element.querySelectorAll<HTMLElement>('[data-ct21-row]')];
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) (entry.target as HTMLElement).dataset.seen = '';
        }),
      { rootMargin: '0px 0px -22% 0px' },
    );
    rows.forEach((row) => observer.observe(row));
    return () => {
      observer.disconnect();
      rows.forEach((row) => delete row.dataset.seen);
    };
  }, [root, active]);
}

/** The CV as text, under the PDFs: a row per entry, tinted with its logo's colour, that opens for the details. */
export const CvText: React.FC = () => {
  const phone = useMedia('(hover: none)');
  const root = useRef<HTMLElement>(null);
  useScrollBloom(root, phone);
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());
  const toggle = (key: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  return (
    <section
      ref={root}
      className="av-cvtext ct21"
      aria-labelledby="av-cvtext-title"
      data-touch={phone || undefined}
    >
      <h2 id="av-cvtext-title" className="av-h2">
        The CV, as text
      </h2>
      <p className="av-lede">{PERSONAL_INFO.description}</p>
      {CV_TEXT_SECTIONS.map((sec) => (
        <div key={sec.id} className="ct21-sec">
          <h3 id={`cv-${sec.id}`} className="ct21-h">
            {sec.label}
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
                />
              );
            })}
          </ul>
        </div>
      ))}
      <div className="ct21-sec">
        <h3 id="cv-skills" className="ct21-h">
          Skills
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
