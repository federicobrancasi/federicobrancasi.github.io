import React, { useState } from 'react';
import { CV_TEXT_SECTIONS, SKILL_GROUPS, LANGUAGES, type CvItem } from './data';
import { CvTextHead } from './parts';
import { CvLogo } from '../cvlogo';
import { CV_LOGOS } from '../cvlogos';

const pad = (n: number) => String(n).padStart(2, '0');

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '');
  } catch {
    return 'Open link';
  }
};

const tint = (item: CvItem) => {
  const l = CV_LOGOS[item.logos[0]];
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
    <li className={`cvl-entry ct21-row${open ? ' is-open' : ''}`} style={tint(item)}>
      <span className="ct21-wash" aria-hidden="true" />
      <span className="ct21-wm" aria-hidden="true">
        <CvLogo ids={[item.logos[0]]} />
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

export const CvTextTint: React.FC = () => {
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
    <section className="av-cvtext ct ct21" aria-labelledby="av-cvtext-title">
      <CvTextHead />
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
