import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { BadgeScene } from '@/components/badges/BadgeScene';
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
import { PREVIEW_POSTERS, projectsFor, shortPeriod, useLabPage, useZurichTime, yearSpan } from '../shared';
import '../lab.css';
import './i.css';

const BASE = '/lab/i';
const pad = (value: number) => String(value).padStart(2, '0');

const ThemeSwitch: React.FC = () => {
  const [theme, setTheme] = useSiteTheme();
  return (
    <div className="ni-mode" role="group" aria-label="Color mode">
      {(['dark', 'light'] as const).map((mode, index) => (
        <React.Fragment key={mode}>
          {index > 0 && <span aria-hidden="true">·</span>}
          <button type="button" aria-pressed={theme === mode} onClick={() => setTheme(mode)}>
            {mode.toUpperCase()}
          </button>
        </React.Fragment>
      ))}
    </div>
  );
};

const NAV = [
  ['work', 'Work'],
  ['films', 'Films'],
  ['cv', 'CV'],
] as const;

const Nav: React.FC = () => (
  <nav className="ni-nav" aria-label="Pages">
    {NAV.map(([path, label]) => (
      <NavLink key={path} to={`${BASE}/${path}`} className={({ isActive }) => (isActive ? 'is-active' : undefined)}>
        {label}
      </NavLink>
    ))}
  </nav>
);

const HeaderItems: React.FC = () => (
  <>
    <Link to={BASE} className="ni-brand">
      Federico Brancasi
    </Link>
    <Nav />
    <ThemeSwitch />
  </>
);

const Header: React.FC<{ hidden?: boolean; solid?: boolean }> = ({ hidden, solid }) => (
  <header className="ni-top" data-hidden={hidden || undefined} data-solid={solid || undefined}>
    <HeaderItems />
  </header>
);

const Footer: React.FC = () => {
  const time = useZurichTime();
  return (
    <footer className="ni-foot">
      <p className="ni-label">
        ZÜRICH · {time} · 47.37° N 8.54° E
      </p>
      <ul>
        {SOCIAL_LINKS.map((link) => (
          <li key={link.name}>
            <a href={link.url} target={link.url.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
              {link.name}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
};

// ------------------------------------------------------------------ home

const FIGURES = [
  {
    to: 'work',
    title: 'Work',
    note: `${pad(badgeEntries.length)} BADGES · 2025 — NOW`,
    preview: badgeEntries.flatMap((badge) =>
      badge.artwork.kind === 'photo' ? [{ src: badge.artwork.front, wide: badge.orientation === 'landscape' }] : [],
    ),
  },
  {
    to: 'films',
    title: 'Films',
    note: `${FILM_COUNT} ON DVD · ${YEARS[0]} — ${YEARS[1]}`,
    preview: PREVIEW_POSTERS.slice(0, 5).map((src) => ({ src, wide: false })),
  },
  {
    to: 'cv',
    title: 'CV',
    note: 'A4 · PDF · WEB',
    preview: [{ src: '/resume-preview-professional.png', wide: false }],
  },
];

const Home: React.FC = () => {
  useLabPage('lab-i', 'Federico Brancasi');
  const [intro, introDone] = useHelloIntro('hello:lab-i');
  return (
    <div className="ni ni-page ni-home">
      {intro && <HelloIntro variant="script" onDone={introDone} />}
      <div className="lab-grain" />
      <Header />
      <main className="ni-home-main">
        <p className="ni-label ni-rise">RESEARCH ENGINEER · MICROSOFT, ZÜRICH</p>
        <h1 className="ni-display ni-rise">Federico Brancasi</h1>
        <p className="ni-lede ni-rise">
          I work on AI in VS Code: the auto model router, model evaluation and bringing new models into the editor.
          Before that, machine learning research at CERN and ETH Zürich.
        </p>
        <ol className="ni-figures">
          {FIGURES.map((figure, index) => (
            <li key={figure.to} className="ni-rise" style={{ '--d': `${0.3 + index * 0.08}s` } as React.CSSProperties}>
              <Link to={`${BASE}/${figure.to}`} className="ni-figure">
                <span className="ni-label ni-figure-no">FIG. {pad(index + 1)}</span>
                <span className="ni-figure-title">{figure.title}</span>
                <span className="ni-figure-preview" aria-hidden="true">
                  {figure.preview.map((image, layer) => (
                    <img
                      key={image.src}
                      src={image.src}
                      alt=""
                      data-wide={image.wide || undefined}
                      style={{ '--n': layer } as React.CSSProperties}
                    />
                  ))}
                </span>
                <span className="ni-label ni-figure-note">{figure.note}</span>
                <span className="ni-figure-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </main>
      <Footer />
    </div>
  );
};

// ------------------------------------------------------------------ work

const Work: React.FC = () => {
  useLabPage('lab-i', 'Work | Federico Brancasi');
  const [pastWall, setPastWall] = useState(false);
  const sheet = useRef<HTMLElement>(null);
  useEffect(() => {
    const update = () => setPastWall((sheet.current?.getBoundingClientRect().top ?? Infinity) < 70);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <div className="ni ni-work">
      <Header hidden={!pastWall} solid />
      <BadgeScene layout="scroll" overlay="technical" themeSwitch={false} name={null} continueBelow>
        <div className="ni-wall-nav">
          <Link to={BASE} className="ni-brand">
            Federico Brancasi
          </Link>
          <Nav />
        </div>
      </BadgeScene>
      <section ref={sheet} className="ni-sheet" aria-labelledby="ni-work-title">
        <div className="lab-grain" />
        <div className="ni-column">
          <p className="ni-label">FIG. 01 — WORK</p>
          <h1 id="ni-work-title" className="ni-h1">
            Work
          </h1>
          <p className="ni-lede">{PERSONAL_INFO.description}</p>

          {experienceEntries.map((entry, index) => (
            <article key={entry.company} className="ni-entry">
              <p className="ni-label ni-entry-margin">
                1.{index + 1}
                <br />
                {yearSpan(entry.period, '—').toUpperCase()}
              </p>
              <div>
                <h2 className="ni-entry-title">{entry.company}</h2>
                <p className="ni-label ni-entry-meta">
                  {entry.role.toUpperCase()} · {entry.location.split(',')[0].toUpperCase()}
                </p>
                {entry.summary.map((line) => (
                  <p key={line} className="ni-body">
                    {line}
                  </p>
                ))}
                {projectsFor(entry.company).length > 0 && (
                  <p className="ni-refs">
                    <span className="ni-label">SEE</span>
                    {projectsFor(entry.company).map((project) => (
                      <a key={project.slug} href={`#${project.slug}`}>
                        {project.title}
                      </a>
                    ))}
                  </p>
                )}
              </div>
            </article>
          ))}

          <p className="ni-label ni-section-label">FIG. 01.B — PROJECTS</p>
          {projectEntries.map((project, index) => (
            <article key={project.slug} id={project.slug} className="ni-entry">
              <p className="ni-label ni-entry-margin">
                P.{pad(index + 1)}
                <br />
                {yearSpan(project.period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '—')}
              </p>
              <div>
                <h3 className="ni-entry-title ni-entry-title--small">{project.title}</h3>
                <p className="ni-label ni-entry-meta">{project.category.toUpperCase()}</p>
                <p className="ni-body">{project.summary}</p>
                <p className="ni-body ni-dim">{project.outcome[0]}</p>
                {project.links && (
                  <p className="ni-links">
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
          <Footer />
        </div>
      </section>
    </div>
  );
};

// ------------------------------------------------------------------ films

const Films: React.FC = () => {
  useLabPage('lab-i', 'Films | Federico Brancasi');
  return <FilmsScene className="ni-films" header={<HeaderItems />} />;
};

// ------------------------------------------------------------------ cv

const Section: React.FC<{ no: number; title: string; children: React.ReactNode }> = ({ no, title, children }) => (
  <section className="ni-cv-section">
    <h2 className="ni-label ni-section-label">
      §{pad(no)} — {title}
    </h2>
    {children}
  </section>
);

const CV: React.FC = () => {
  useLabPage('lab-i', 'CV | Federico Brancasi');
  return (
    <div className="ni ni-page">
      <div className="lab-grain" />
      <Header solid />
      <main className="ni-column ni-cv">
        <p className="ni-label">FIG. 03 — CURRICULUM VITAE</p>
        <h1 className="ni-h1">Federico Brancasi</h1>
        <p className="ni-lede">
          Research engineer in Zürich. AI in VS Code at Microsoft; before that, machine learning research at CERN and ETH
          Zürich.
        </p>
        <div className="ni-actions">
          <a className="ni-button" href="/Federico_Brancasi_Resume_Professional.pdf" target="_blank" rel="noopener noreferrer">
            Download PDF
          </a>
          <a className="ni-button ni-button--line" href="/Federico_Brancasi_Resume_Standard.pdf" target="_blank" rel="noopener noreferrer">
            Plain PDF
          </a>
          <a className="ni-label ni-mail" href={`mailto:${PERSONAL_INFO.email}`}>
            {PERSONAL_INFO.email.toUpperCase()}
          </a>
        </div>

        <Section no={1} title="EXPERIENCE">
          {experienceEntries.map((entry) => (
            <article key={entry.company} className="ni-entry">
              <p className="ni-label ni-entry-margin">{yearSpan(entry.period, '—').toUpperCase()}</p>
              <div>
                <h3 className="ni-cv-title">
                  {entry.role}, <em>{entry.company}</em>
                </h3>
                <p className="ni-label ni-entry-meta">
                  {entry.location.toUpperCase()} · {shortPeriod(entry.period).toUpperCase()}
                </p>
                <ul className="ni-bullets">
                  {entry.summary.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </Section>

        <Section no={2} title="EDUCATION">
          {educationEntries.map((entry) => (
            <article key={`${entry.institution}-${entry.degree}`} className="ni-entry ni-entry--tight">
              <p className="ni-label ni-entry-margin">{yearSpan(entry.period, '—')}</p>
              <div>
                <h3 className="ni-cv-title">
                  {entry.degree}, <em>{entry.institution}</em>
                </h3>
                <p className="ni-label ni-entry-meta">{entry.location.toUpperCase()}</p>
              </div>
            </article>
          ))}
        </Section>

        <Section no={3} title="PROJECTS">
          {projectEntries.map((project) => (
            <article key={project.slug} className="ni-entry ni-entry--tight">
              <p className="ni-label ni-entry-margin">{yearSpan(project.period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '—')}</p>
              <div>
                <h3 className="ni-cv-title">
                  {project.links?.[0] ? (
                    <a href={project.links[0].url} target="_blank" rel="noopener noreferrer">
                      {project.title}
                    </a>
                  ) : (
                    project.title
                  )}
                </h3>
                <p className="ni-body">{project.summary}</p>
              </div>
            </article>
          ))}
        </Section>

        <Section no={4} title="AWARDS">
          {achievementHighlights.map((entry) => (
            <article key={entry.title} className="ni-entry ni-entry--tight">
              <p className="ni-label ni-entry-margin" />
              <div>
                <h3 className="ni-cv-title">
                  {entry.url ? (
                    <a href={entry.url} target="_blank" rel="noopener noreferrer">
                      {entry.title}
                    </a>
                  ) : (
                    entry.title
                  )}
                </h3>
                <p className="ni-body">{entry.description}</p>
              </div>
            </article>
          ))}
        </Section>

        <Section no={5} title="CERTIFICATIONS">
          <table className="ni-table">
            <tbody>
              {certificationEntries.map((entry) => (
                <tr key={entry.title}>
                  <td>{entry.title}</td>
                  <td className="ni-label">{entry.issuer.toUpperCase()}</td>
                  <td className="ni-label">{entry.issued?.match(/\d{4}/)?.[0] ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        <Section no={6} title="SKILLS & LANGUAGES">
          {resumeSkillGroups.map((group) => (
            <article key={group.title} className="ni-entry ni-entry--tight">
              <p className="ni-label ni-entry-margin">{group.title.toUpperCase()}</p>
              <p className="ni-body">{group.items.join(', ')}</p>
            </article>
          ))}
          <article className="ni-entry ni-entry--tight">
            <p className="ni-label ni-entry-margin">LANGUAGES</p>
            <p className="ni-body">
              {languageEntries.map((entry) => `${entry.language} (${entry.level.toLowerCase()})`).join(', ')}
            </p>
          </article>
        </Section>
        <Footer />
      </main>
    </div>
  );
};

const ExplorationI: React.FC = () => (
  <Routes>
    <Route index element={<Home />} />
    <Route path="work" element={<Work />} />
    <Route path="films" element={<Films />} />
    <Route path="cv" element={<CV />} />
  </Routes>
);

export default ExplorationI;
