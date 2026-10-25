import React, { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { BadgeScene } from '@/components/badges/BadgeScene';
import { HelloIntro } from '@/components/intro/HelloIntro';
import { useHelloIntro } from '@/components/intro/useHelloIntro';
import { FilmsScene } from '@/components/movies/FilmsScene';
import { N as FILM_COUNT, YEARS } from '@/components/movies/engine/films';
import { PERSONAL_INFO, SOCIAL_LINKS } from '@/constants';
import { badgeEntries, type BadgeEntry } from '@/content/badges';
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
import './f.css';

const BASE = '/lab/f';
const pad = (value: number) => String(value).padStart(2, '0');

/** The 12 columns, drawn faintly behind every page; G shows or hides them. */
const Columns: React.FC = () => {
  const [shown, setShown] = useState(true);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'g' && !(event.target instanceof HTMLInputElement)) {
        setShown((value) => !value);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (
    <div className="lf-columns" data-shown={shown || undefined} aria-hidden="true">
      {Array.from({ length: 12 }, (_, index) => (
        <span key={index} />
      ))}
    </div>
  );
};

const ThemeSwitch: React.FC = () => {
  const [theme, setTheme] = useSiteTheme();
  return (
    <div className="lf-mode" role="group" aria-label="Color mode">
      {(['light', 'dark'] as const).map((mode) => (
        <button key={mode} type="button" aria-pressed={theme === mode} onClick={() => setTheme(mode)}>
          {mode === 'light' ? 'Day' : 'Night'}
        </button>
      ))}
    </div>
  );
};

const NAV = [
  ['work', 'Work'],
  ['films', 'Films'],
  ['cv', 'CV'],
] as const;

const TopItems: React.FC = () => {
  const time = useZurichTime();
  return (
    <>
      <Link to={BASE} className="lf-top-name">
        Federico Brancasi
      </Link>
      <p className="lf-top-role">
        Research Engineer
        <br />
        Microsoft, Zürich
      </p>
      <p className="lf-top-time">
        47°22′N 8°32′E
        <br />
        {time}
      </p>
      <nav className="lf-top-nav" aria-label="Pages">
        {NAV.map(([path, label], index) => (
          <NavLink key={path} to={`${BASE}/${path}`} className={({ isActive }) => (isActive ? 'is-active' : undefined)}>
            <span>{index + 1}</span>
            {label}
          </NavLink>
        ))}
      </nav>
      <ThemeSwitch />
    </>
  );
};

const Top: React.FC<{ fixed?: boolean }> = ({ fixed }) => (
  <header className="lf-top lf-grid" data-fixed={fixed || undefined}>
    <TopItems />
  </header>
);

const Foot: React.FC = () => (
  <footer className="lf-foot lf-grid">
    <p className="lf-foot-name">Federico Brancasi</p>
    <ul>
      {SOCIAL_LINKS.map((link) => (
        <li key={link.name}>
          <a href={link.url} target={link.url.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
            {link.name} ↗
          </a>
        </li>
      ))}
    </ul>
    <p className="lf-foot-note">Press G for the grid</p>
  </footer>
);

// ------------------------------------------------------------------ home: a poster

const BLOCKS = [
  { to: 'work', no: '1', label: 'Work', figure: pad(badgeEntries.length), note: 'Places with a badge: Microsoft, CERN, ETH Zürich' },
  { to: 'films', no: '2', label: 'Films', figure: String(FILM_COUNT), note: `Films on DVD, ${YEARS[0]} to ${YEARS[1]}, with trailers` },
  { to: 'cv', no: '3', label: 'CV', figure: 'A4', note: 'Curriculum vitae, on the web or as a PDF' },
];

const Home: React.FC = () => {
  useLabPage('lab-f', 'Federico Brancasi');
  const [intro, introDone] = useHelloIntro('hello:lab-f');
  return (
    <div className="lf lf-page lf-home">
      {intro && <HelloIntro variant="slab" onDone={introDone} />}
      <Columns />
      <Top />
      <main className="lf-home-main">
        <h1 className="lf-name lf-grid">
          <span>Federico</span>
          <span>
            Brancasi<i className="lf-dot" />
          </span>
        </h1>
        <p className="lf-statement lf-grid">
          <span>
            Research engineer working on AI in VS Code. Before: machine learning research at CERN and ETH Zürich.
          </span>
        </p>
        <nav className="lf-blocks lf-grid" aria-label="Pages">
          {BLOCKS.map((block) => (
            <Link key={block.to} to={`${BASE}/${block.to}`} className="lf-block">
              <span className="lf-block-head">
                <span>{block.no}</span>
                <span>{block.label}</span>
                <span className="lf-block-arrow">→</span>
              </span>
              <span className="lf-block-figure">{block.figure}</span>
              <span className="lf-block-note">{block.note}</span>
            </Link>
          ))}
        </nav>
      </main>
    </div>
  );
};

// ------------------------------------------------------------------ work

const Work: React.FC = () => {
  useLabPage('lab-f', 'Work | Federico Brancasi');
  const [focus, setFocus] = useState<{ badge: BadgeEntry; index: number } | null>(null);
  const onFocusChange = useCallback((badge: BadgeEntry, index: number) => setFocus({ badge, index }), []);
  return (
    <div className="lf lf-work">
      <Top fixed />
      <BadgeScene
        layout="scroll"
        overlay="none"
        name={null}
        continueBelow
        logos={false}
        wall={{ dark: '#0e0e0e', light: '#f2f1ed' }}
        onFocusChange={onFocusChange}
      >
        {focus && (
          <div className="lf-work-caption lf-grid" key={focus.badge.id}>
            <p className="lf-work-figure">
              {pad(focus.index + 1)}
              <span>/{pad(badgeEntries.length)}</span>
            </p>
            <div className="lf-work-text">
              <p className="lf-work-org">{focus.badge.org}</p>
              <p>{focus.badge.experience.role}</p>
              <p>
                {focus.badge.experience.location.split(',')[0]}, {shortPeriod(focus.badge.experience.period)}
              </p>
            </div>
          </div>
        )}
      </BadgeScene>
      <main className="lf-page lf-sheet">
        <section className="lf-section lf-grid">
          <h2 className="lf-section-title">
            <span>1.1</span>Roles
          </h2>
          <div className="lf-rows">
            {experienceEntries.map((entry) => (
              <article key={entry.company} className="lf-row">
                <p className="lf-row-date">{yearSpan(entry.period, '–')}</p>
                <div className="lf-row-main">
                  <h3>{entry.company}</h3>
                  <p className="lf-row-sub">
                    {entry.role}, {entry.location.split(',')[0]}
                  </p>
                  {entry.summary.map((line) => (
                    <p key={line} className="lf-body">
                      {line}
                    </p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
        <section className="lf-section lf-grid">
          <h2 className="lf-section-title">
            <span>1.2</span>Projects
          </h2>
          <div className="lf-rows">
            {projectEntries.map((project) => (
              <article key={project.slug} className="lf-row">
                <p className="lf-row-date">{yearSpan(project.period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '–')}</p>
                <div className="lf-row-main">
                  <h3>{project.title}</h3>
                  <p className="lf-row-sub">{project.category}</p>
                  <p className="lf-body">{project.summary}</p>
                  {project.links && (
                    <p className="lf-links">
                      {project.links.map((link) => (
                        <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                          {link.label} ↗
                        </a>
                      ))}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
        <Foot />
      </main>
    </div>
  );
};

// ------------------------------------------------------------------ films

const Films: React.FC = () => {
  useLabPage('lab-f', 'Films | Federico Brancasi');
  return <FilmsScene className="lf-films" header={<TopItems />} />;
};

// ------------------------------------------------------------------ cv

const Section: React.FC<{ no: string; title: string; children: React.ReactNode }> = ({ no, title, children }) => (
  <section className="lf-section lf-grid">
    <h2 className="lf-section-title">
      <span>{no}</span>
      {title}
    </h2>
    <div className="lf-rows">{children}</div>
  </section>
);

const CV: React.FC = () => {
  useLabPage('lab-f', 'CV | Federico Brancasi');
  return (
    <div className="lf lf-page">
      <Columns />
      <Top />
      <main className="lf-sheet">
        <h1 className="lf-name lf-name--cv lf-grid">
          <span>Curriculum</span>
          <span>
            Vitae<i className="lf-dot" />
          </span>
        </h1>
        <div className="lf-cv-intro lf-grid">
          <p className="lf-statement-text">{PERSONAL_INFO.description}</p>
          <div className="lf-downloads">
            <a href="/Federico_Brancasi_Resume_Professional.pdf" target="_blank" rel="noopener noreferrer">
              PDF ↓
            </a>
            <a href="/Federico_Brancasi_Resume_Standard.pdf" target="_blank" rel="noopener noreferrer">
              Plain PDF ↓
            </a>
            <a href={`mailto:${PERSONAL_INFO.email}`}>Email ↗</a>
          </div>
        </div>
        <Section no="3.1" title="Experience">
          {experienceEntries.map((entry) => (
            <article key={entry.company} className="lf-row">
              <p className="lf-row-date">{yearSpan(entry.period, '–')}</p>
              <div className="lf-row-main">
                <h3>{entry.role}</h3>
                <p className="lf-row-sub">
                  {entry.company}, {entry.location}
                </p>
                <ul className="lf-list">
                  {entry.summary.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </Section>
        <Section no="3.2" title="Education">
          {educationEntries.map((entry) => (
            <article key={`${entry.institution}-${entry.degree}`} className="lf-row lf-row--tight">
              <p className="lf-row-date">{yearSpan(entry.period, '–')}</p>
              <div className="lf-row-main">
                <h3>{entry.institution}</h3>
                <p className="lf-row-sub">
                  {entry.degree}, {entry.location}
                </p>
              </div>
            </article>
          ))}
        </Section>
        <Section no="3.3" title="Projects">
          {projectEntries.map((project) => (
            <article key={project.slug} className="lf-row lf-row--tight">
              <p className="lf-row-date">{yearSpan(project.period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '–')}</p>
              <div className="lf-row-main">
                <h3>
                  {project.links?.[0] ? (
                    <a href={project.links[0].url} target="_blank" rel="noopener noreferrer">
                      {project.title} ↗
                    </a>
                  ) : (
                    project.title
                  )}
                </h3>
                <p className="lf-body">{project.summary}</p>
              </div>
            </article>
          ))}
        </Section>
        <Section no="3.4" title="Awards">
          {achievementHighlights.map((entry) => (
            <article key={entry.title} className="lf-row lf-row--tight">
              <p className="lf-row-date" />
              <div className="lf-row-main">
                <h3>{entry.title}</h3>
                <p className="lf-body">{entry.description}</p>
              </div>
            </article>
          ))}
        </Section>
        <Section no="3.5" title="Certificates">
          {certificationEntries.map((entry) => (
            <article key={entry.title} className="lf-row lf-row--line">
              <p className="lf-row-date">{entry.issued?.match(/\d{4}/)?.[0] ?? '—'}</p>
              <div className="lf-row-main lf-row-inline">
                <h3>{entry.title}</h3>
                <p className="lf-row-sub">{entry.issuer}</p>
              </div>
            </article>
          ))}
        </Section>
        <Section no="3.6" title="Skills">
          {resumeSkillGroups.map((group) => (
            <article key={group.title} className="lf-row lf-row--tight">
              <p className="lf-row-date">{group.title}</p>
              <p className="lf-row-main lf-body">{group.items.join(', ')}</p>
            </article>
          ))}
          <article className="lf-row lf-row--tight">
            <p className="lf-row-date">Languages</p>
            <p className="lf-row-main lf-body">
              {languageEntries.map((entry) => `${entry.language} (${entry.level === 'Professional working proficiency' ? 'C1' : entry.level})`).join(', ')}
            </p>
          </article>
        </Section>
        <Foot />
      </main>
    </div>
  );
};

const ExplorationF: React.FC = () => (
  <Routes>
    <Route index element={<Home />} />
    <Route path="work" element={<Work />} />
    <Route path="films" element={<Films />} />
    <Route path="cv" element={<CV />} />
  </Routes>
);

export default ExplorationF;
