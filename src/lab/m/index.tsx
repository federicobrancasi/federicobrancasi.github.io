import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { BadgeScene } from '@/components/badges/BadgeScene';
import { BADGE_DIMENSIONS, SEGMENT_COUNT, SEGMENT_LENGTH } from '@/components/badges/dimensions';
import { computeLayout, placeBadges } from '@/components/badges/layout';
import { HelloIntro } from '@/components/intro/HelloIntro';
import { useHelloIntro } from '@/components/intro/useHelloIntro';
import { FilmsScene } from '@/components/movies/FilmsScene';
import { N as FILM_COUNT, YEARS } from '@/components/movies/engine/films';
import { PERSONAL_INFO, SOCIAL_LINKS } from '@/constants';
import { badgeEntries } from '@/content/badges';
import {
  achievementHighlights,
  certificationEntries,
  educationEntries,
  experienceEntries,
  languageEntries,
  projectEntries,
  resumeSkillGroups,
} from '@/content/profile';
import { useSiteTheme } from '@/lib/theme';
import { shortPeriod, useLabPage, useZurichTime, yearSpan } from '../shared';
import '../lab.css';
import './m.css';

const BASE = '/lab/m';
const pad = (value: number) => String(value).padStart(2, '0');
const up = (text: string) => text.toUpperCase();
const CIRCLED = ['①', '②', '③', '④', '⑤', '⑥'];

const ThemeSwitch: React.FC = () => {
  const [theme, setTheme] = useSiteTheme();
  return (
    <div className="nm-mode" role="group" aria-label="Color mode">
      {(['dark', 'light'] as const).map((mode, index) => (
        <React.Fragment key={mode}>
          {index > 0 && <span aria-hidden="true">·</span>}
          <button type="button" aria-pressed={theme === mode} onClick={() => setTheme(mode)}>
            {up(mode)}
          </button>
        </React.Fragment>
      ))}
    </div>
  );
};

const NAV = [
  ['work', 'WORK'],
  ['films', 'FILMS'],
  ['cv', 'CV'],
] as const;

const HeaderItems: React.FC<{ sheet: string }> = ({ sheet }) => (
  <>
    <Link to={BASE} className="nm-brand">
      <span className="nm-strong">F. BRANCASI</span>
      <span className="nm-dim">{sheet}</span>
    </Link>
    <nav className="nm-nav" aria-label="Pages">
      {NAV.map(([path, label], index) => (
        <NavLink key={path} to={`${BASE}/${path}`} className={({ isActive }) => (isActive ? 'is-active' : undefined)}>
          <span className="nm-accent">{CIRCLED[index]}</span> {label}
        </NavLink>
      ))}
    </nav>
    <ThemeSwitch />
  </>
);

const Header: React.FC<{ sheet: string }> = ({ sheet }) => (
  <header className="nm-top">
    <HeaderItems sheet={sheet} />
  </header>
);

const Contacts: React.FC = () => (
  <ul className="nm-contacts">
    {SOCIAL_LINKS.map((link) => (
      <li key={link.name}>
        <a href={link.url} target={link.url.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
          [{up(link.name)}]
        </a>
      </li>
    ))}
  </ul>
);

/** The scale that fits a design box (in design pixels) inside an element. */
function useFit(width: number, height: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      const box = entry.contentRect;
      setScale(Math.min(box.width / width, box.height / height));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [width, height]);
  return [ref, scale] as const;
}

// ------------------------------------------------------------------ home: an exploded drawing

type Part = 'work' | 'films' | 'cv';

/** Leader lines, in the drawing's coordinates: from each callout to a point on its object. */
const LEADERS: Record<Part, { from: [number, number]; elbow: [number, number]; to: [number, number] }[]> = {
  work: [
    { from: [190, 150], elbow: [250, 150], to: [320, 250] },
    { from: [190, 150], elbow: [250, 150], to: [470, 235] },
    { from: [190, 150], elbow: [250, 150], to: [380, 560] },
  ],
  films: [{ from: [1000, 100], elbow: [975, 100], to: [900, 170] }],
  cv: [{ from: [1270, 360], elbow: [1250, 360], to: [1190, 430] }],
};

const CALLOUTS: { part: Part; x: number; y: number; align: 'left' | 'right'; title: string; note: string }[] = [
  { part: 'work', x: 190, y: 150, align: 'right', title: 'WORK', note: `${pad(badgeEntries.length)} ACCESS BADGES` },
  { part: 'films', x: 1000, y: 100, align: 'left', title: 'FILMS', note: `${FILM_COUNT} DVD CASES` },
  { part: 'cv', x: 1270, y: 360, align: 'left', title: 'CV', note: 'A4 · 2 PDF EDITIONS' },
];

const Drawing: React.FC = () => {
  const [wrap, scale] = useFit(1440, 780);
  const [hover, setHover] = useState<Part | null>(null);
  const badges = badgeEntries.filter((badge) => badge.artwork.kind === 'photo');

  return (
    <div ref={wrap} className="nm-drawing-wrap">
      <div className="nm-drawing" style={{ '--s': scale } as React.CSSProperties} data-hover={hover ?? undefined}>
        <div className="nm-obj nm-obj--badges" data-part="work">
          {badges.map((badge, index) =>
            badge.artwork.kind === 'photo' ? (
              <img
                key={badge.id}
                src={badge.artwork.front}
                alt=""
                className={`nm-badge nm-badge--${index}`}
                data-wide={badge.orientation === 'landscape' || undefined}
              />
            ) : null,
          )}
          <span className="nm-dim-line nm-dim-line--badge">
            <span>54.0</span>
          </span>
        </div>
        <div className="nm-obj nm-obj--dvd" data-part="films">
          <span className="nm-dvd-spine" />
          <img src="/movies/Arrival.webp" alt="" />
          <span className="nm-dim-line nm-dim-line--dvd">
            <span>190</span>
          </span>
        </div>
        <div className="nm-obj nm-obj--cv" data-part="cv">
          <img src="/resume-preview-professional.png" alt="" />
          <span className="nm-dim-line nm-dim-line--cv">
            <span>297</span>
          </span>
        </div>

        <svg className="nm-leaders" viewBox="0 0 1440 780" aria-hidden="true">
          {(Object.keys(LEADERS) as Part[]).flatMap((part) =>
            LEADERS[part].map((leader, index) => (
              <g key={`${part}-${index}`} data-active={hover === part || undefined}>
                <polyline points={[leader.from, leader.elbow, leader.to].map((point) => point.join(',')).join(' ')} />
                <circle cx={leader.to[0]} cy={leader.to[1]} r={3.5} />
              </g>
            )),
          )}
        </svg>

        {CALLOUTS.map((callout, index) => (
          <Link
            key={callout.part}
            to={`${BASE}/${callout.part}`}
            className="nm-callout"
            data-align={callout.align}
            style={{ left: callout.x, top: callout.y }}
            onPointerEnter={() => setHover(callout.part)}
            onPointerLeave={() => setHover(null)}
            onFocus={() => setHover(callout.part)}
            onBlur={() => setHover(null)}
          >
            <span className="nm-callout-no">{CIRCLED[index]}</span>
            <span className="nm-callout-text">
              <span className="nm-callout-title">{callout.title}</span>
              <span className="nm-callout-note">{callout.note}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
};

const Home: React.FC = () => {
  useLabPage('lab-m', 'Federico Brancasi');
  const [intro, introDone] = useHelloIntro('hello:lab-m');
  const time = useZurichTime();
  return (
    <div className="nm nm-sheet nm-home">
      {intro && <HelloIntro variant="typed" meta="EXPLODED VIEW · 3 PARTS" onDone={introDone} />}
      <Header sheet="SHEET 01 · EXPLODED VIEW" />
      <main className="nm-home-main">
        <Drawing />
      </main>
      <ol className="nm-phone-index">
        {CALLOUTS.map((callout, index) => (
          <li key={callout.part}>
            <Link to={`${BASE}/${callout.part}`}>
              <span className="nm-accent">{CIRCLED[index]}</span>
              <span className="nm-callout-title">{callout.title}</span>
              <span className="nm-callout-note">{callout.note}</span>
            </Link>
          </li>
        ))}
      </ol>
      <footer className="nm-home-foot">
        <div className="nm-titleblock">
          <h1 className="nm-name">Federico Brancasi</h1>
          <p className="nm-dim">RESEARCH ENGINEER · MICROSOFT · ZÜRICH {time}</p>
          <Contacts />
        </div>
        <table className="nm-parts">
          <thead>
            <tr>
              <th>ITEM</th>
              <th>DESCRIPTION</th>
              <th>QTY</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="nm-accent">①</td>
              <td>ACCESS BADGE, PVC ID-1, LANYARD</td>
              <td>{pad(badgeEntries.length)}</td>
            </tr>
            <tr>
              <td className="nm-accent">②</td>
              <td>
                DVD CASE, {YEARS[0]}–{YEARS[1]}
              </td>
              <td>{FILM_COUNT}</td>
            </tr>
            <tr>
              <td className="nm-accent">③</td>
              <td>CURRICULUM VITAE, A4</td>
              <td>01</td>
            </tr>
          </tbody>
        </table>
      </footer>
    </div>
  );
};

// ------------------------------------------------------------------ work: the wall, annotated

/** Where each hanging badge's sleeve bottom is on screen, from the same layout the 3D wall uses. */
function useBadgeAnchors(box: { width: number; height: number }) {
  return useMemo(() => {
    const layout = computeLayout(box.width, box.height, badgeEntries);
    const unit = box.height / layout.visibleHeight;
    const { targets } = placeBadges(layout, badgeEntries.length, null);
    // Each sleeve's bottom edge hangs a rope's length, its pivot and half its height below the anchor (see layout.ts).
    const rope = SEGMENT_COUNT * SEGMENT_LENGTH - 0.5;
    return badgeEntries.map((badge, index) => {
      const { pivotY, holderHeight } = BADGE_DIMENSIONS[badge.orientation];
      return {
        x: box.width / 2 + targets[index][0] * unit,
        y: (rope + pivotY + holderHeight / 2) * unit,
      };
    });
  }, [box.width, box.height]);
}

function useWindowBox() {
  const [box, setBox] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));
  useEffect(() => {
    const update = () => setBox({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return box;
}

const WallCallouts: React.FC = () => {
  const box = useWindowBox();
  const anchors = useBadgeAnchors(box);
  const labelY = box.height - 150;
  const columns = badgeEntries.map((_, index) => (box.width * (index + 1)) / (badgeEntries.length + 1));
  if (box.width < 760) {
    return null;
  }
  return (
    <div className="nm-wall-callouts" aria-hidden="true">
      <svg viewBox={`0 0 ${box.width} ${box.height}`}>
        {anchors.map((anchor, index) => (
          <g key={badgeEntries[index].id}>
            <polyline
              points={`${anchor.x},${anchor.y + 6} ${anchor.x},${labelY - 40} ${columns[index]},${labelY - 18}`}
            />
            <circle cx={anchor.x} cy={anchor.y + 6} r={3} />
          </g>
        ))}
      </svg>
      {badgeEntries.map((badge, index) => (
        <div key={badge.id} className="nm-wall-label" style={{ left: columns[index], top: labelY - 12 }}>
          <p className="nm-strong">
            <span className="nm-accent">{CIRCLED[index]}</span> {up(badge.org)}
          </p>
          <p>{up(badge.experience.role)}</p>
          <p className="nm-dim">{up(shortPeriod(badge.experience.period))}</p>
        </div>
      ))}
    </div>
  );
};

const Work: React.FC = () => {
  useLabPage('lab-m', 'Work | Federico Brancasi');
  return (
    <div className="nm nm-work">
      <BadgeScene layout="all" overlay="none" name={null}>
        <div className="nm-wall-top">
          <HeaderItems sheet="SHEET 02 · WORK" />
        </div>
        <WallCallouts />
        <p className="nm-wall-hint">DRAG · CLICK TO SPIN · SCROLL FOR DETAILS ↓</p>
      </BadgeScene>
      <main className="nm-sheet nm-sheet--flow">
        <section className="nm-section">
          <h2 className="nm-section-title">
            <span className="nm-accent">§01</span> ROLES
          </h2>
          <table className="nm-table">
            <thead>
              <tr>
                <th>ITEM</th>
                <th>PERIOD</th>
                <th>ORGANIZATION / ROLE</th>
                <th>NOTES</th>
              </tr>
            </thead>
            <tbody>
              {experienceEntries.map((entry, index) => (
                <tr key={entry.company}>
                  <td className="nm-accent">{CIRCLED[index]}</td>
                  <td className="nm-nowrap">{yearSpan(entry.period, '—')}</td>
                  <td>
                    <p className="nm-strong">{up(entry.company)}</p>
                    <p className="nm-dim">{up(entry.role)}</p>
                  </td>
                  <td className="nm-notes">
                    {entry.summary.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="nm-section">
          <h2 className="nm-section-title">
            <span className="nm-accent">§02</span> PARTS LIST — PROJECTS
          </h2>
          <table className="nm-table">
            <thead>
              <tr>
                <th>ITEM</th>
                <th>PERIOD</th>
                <th>DESIGNATION</th>
                <th>NOTES</th>
              </tr>
            </thead>
            <tbody>
              {projectEntries.map((project, index) => (
                <tr key={project.slug}>
                  <td>{String.fromCharCode(65 + index)}</td>
                  <td className="nm-nowrap">{yearSpan(project.period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '—')}</td>
                  <td>
                    <p className="nm-strong">{up(project.title)}</p>
                    <p className="nm-dim">{up(project.category)}</p>
                  </td>
                  <td className="nm-notes">
                    <p>{project.summary}</p>
                    {project.links && (
                      <p className="nm-refs">
                        {project.links.map((link) => (
                          <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                            ↗ {up(link.label.replace('GitHub repository', 'repo'))}
                          </a>
                        ))}
                      </p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <footer className="nm-foot">
          <Contacts />
        </footer>
      </main>
    </div>
  );
};

// ------------------------------------------------------------------ films

const Films: React.FC = () => {
  useLabPage('lab-m', 'Films | Federico Brancasi');
  return <FilmsScene className="nm-films" header={<HeaderItems sheet="SHEET 03 · FILMS" />} />;
};

// ------------------------------------------------------------------ cv: the page, annotated

const CV_SECTIONS = [
  { id: 'nm-experience', label: 'EXPERIENCE', y: 22 },
  { id: 'nm-education', label: 'EDUCATION', y: 58 },
  { id: 'nm-projects', label: 'PROJECTS', y: 76 },
];

const CV: React.FC = () => {
  useLabPage('lab-m', 'CV | Federico Brancasi');
  return (
    <div className="nm nm-sheet">
      <Header sheet="SHEET 04 · CV" />
      <main className="nm-cv">
        <header className="nm-cv-head">
          <div>
            <p className="nm-dim">DOC. FB-CV · REV 2026</p>
            <h1 className="nm-name nm-name--cv">Curriculum vitae</h1>
            <p className="nm-cv-lede">{PERSONAL_INFO.description}</p>
            <div className="nm-downloads">
              <a href="/Federico_Brancasi_Resume_Professional.pdf" target="_blank" rel="noopener noreferrer">
                <span className="nm-accent">↓</span> PDF — DESIGNED
              </a>
              <a href="/Federico_Brancasi_Resume_Standard.pdf" target="_blank" rel="noopener noreferrer">
                <span className="nm-accent">↓</span> PDF — PLAIN
              </a>
              <a href={`mailto:${PERSONAL_INFO.email}`}>
                <span className="nm-accent">@</span> {up(PERSONAL_INFO.email)}
              </a>
            </div>
          </div>
          <figure className="nm-cv-figure">
            <img src="/resume-preview-professional.png" alt="" />
            {CV_SECTIONS.map((section, index) => (
              <a key={section.id} href={`#${section.id}`} className="nm-cv-callout" style={{ top: `${section.y}%` }}>
                <span className="nm-cv-callout-line" />
                <span className="nm-accent">{CIRCLED[index]}</span> {section.label}
              </a>
            ))}
          </figure>
        </header>

        <section id="nm-experience" className="nm-section">
          <h2 className="nm-section-title">
            <span className="nm-accent">① §01</span> EXPERIENCE
          </h2>
          {experienceEntries.map((entry) => (
            <article key={entry.company} className="nm-cv-entry">
              <p className="nm-dim nm-nowrap">{up(shortPeriod(entry.period))}</p>
              <div>
                <p className="nm-strong">
                  {up(entry.role)} — {up(entry.company)}
                </p>
                <p className="nm-dim">{up(entry.location)}</p>
                <ul className="nm-bullets">
                  {entry.summary.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </section>

        <section id="nm-education" className="nm-section">
          <h2 className="nm-section-title">
            <span className="nm-accent">② §02</span> EDUCATION
          </h2>
          {educationEntries.map((entry) => (
            <article key={`${entry.institution}-${entry.degree}`} className="nm-cv-entry">
              <p className="nm-dim nm-nowrap">{yearSpan(entry.period, '—')}</p>
              <div>
                <p className="nm-strong">{up(entry.institution)}</p>
                <p className="nm-dim">{up(entry.degree)}</p>
              </div>
            </article>
          ))}
        </section>

        <section id="nm-projects" className="nm-section">
          <h2 className="nm-section-title">
            <span className="nm-accent">③ §03</span> PROJECTS
          </h2>
          {projectEntries.map((project) => (
            <article key={project.slug} className="nm-cv-entry">
              <p className="nm-dim nm-nowrap">{yearSpan(project.period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '—')}</p>
              <div>
                <p className="nm-strong">{up(project.title)}</p>
                <p className="nm-text">{project.summary}</p>
              </div>
            </article>
          ))}
        </section>

        <section className="nm-section nm-cv-grid">
          <div>
            <h2 className="nm-section-title">
              <span className="nm-accent">§04</span> AWARDS
            </h2>
            {achievementHighlights.map((entry) => (
              <p key={entry.title} className="nm-text nm-award">
                <span className="nm-strong">{up(entry.title)}</span>
                <br />
                {entry.description}
              </p>
            ))}
          </div>
          <div>
            <h2 className="nm-section-title">
              <span className="nm-accent">§05</span> CERTIFICATIONS
            </h2>
            <table className="nm-table nm-table--small">
              <tbody>
                {certificationEntries.map((entry) => (
                  <tr key={entry.title}>
                    <td>{up(entry.title)}</td>
                    <td className="nm-dim nm-nowrap">{entry.issued?.match(/\d{4}/)?.[0] ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="nm-section">
          <h2 className="nm-section-title">
            <span className="nm-accent">§06</span> SKILLS &amp; LANGUAGES
          </h2>
          {resumeSkillGroups.map((group) => (
            <article key={group.title} className="nm-cv-entry">
              <p className="nm-dim">{up(group.title)}</p>
              <p className="nm-text">{group.items.join(' / ')}</p>
            </article>
          ))}
          <article className="nm-cv-entry">
            <p className="nm-dim">LANGUAGES</p>
            <p className="nm-text">{languageEntries.map((entry) => `${entry.language} (${entry.level})`).join(' / ')}</p>
          </article>
        </section>
        <footer className="nm-foot">
          <Contacts />
        </footer>
      </main>
    </div>
  );
};

const ExplorationM: React.FC = () => (
  <Routes>
    <Route index element={<Home />} />
    <Route path="work" element={<Work />} />
    <Route path="films" element={<Films />} />
    <Route path="cv" element={<CV />} />
  </Routes>
);

export default ExplorationM;
