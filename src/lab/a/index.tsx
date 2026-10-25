import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { BadgeScene } from '@/components/badges/BadgeScene';
import { HelloIntro } from '@/components/intro/HelloIntro';
import { useHelloIntro } from '@/components/intro/useHelloIntro';
import { FilmsScene } from '@/components/movies/FilmsScene';
import { N as FILM_COUNT } from '@/components/movies/engine/films';
import { PERSONAL_INFO, SOCIAL_LINKS } from '@/constants';
import type { BadgeEntry } from '@/content/badges';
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
import './a.css';

const BASE = '/lab/a';

/** Dark · Light, in words. */
const ThemeSwitch: React.FC = () => {
  const [theme, setTheme] = useSiteTheme();
  return (
    <div className="la-mode" role="group" aria-label="Color mode">
      {(['dark', 'light'] as const).map((mode, index) => (
        <React.Fragment key={mode}>
          {index > 0 && <span aria-hidden="true">·</span>}
          <button type="button" aria-pressed={theme === mode} onClick={() => setTheme(mode)}>
            {mode === 'dark' ? 'Dark' : 'Light'}
          </button>
        </React.Fragment>
      ))}
    </div>
  );
};

/** Name, the three pages, Dark · Light: the films page's header, on every page. */
const HeaderItems: React.FC = () => (
  <>
    <Link to={BASE} className="la-brand">
      Federico Brancasi
    </Link>
    <nav className="la-nav" aria-label="Pages">
      {[
        ['work', 'Work'],
        ['films', 'Films'],
        ['cv', 'CV'],
      ].map(([path, label]) => (
        <NavLink key={path} to={`${BASE}/${path}`} className={({ isActive }) => (isActive ? 'is-active' : undefined)}>
          {label}
        </NavLink>
      ))}
    </nav>
    <ThemeSwitch />
  </>
);

const Header: React.FC<{ solid?: boolean }> = ({ solid }) => (
  <header className="la-top" data-solid={solid || undefined}>
    <HeaderItems />
  </header>
);

const Socials: React.FC = () => (
  <ul className="la-socials">
    {SOCIAL_LINKS.map((link) => (
      <li key={link.name}>
        <a href={link.url} target={link.url.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
          {link.name}
        </a>
      </li>
    ))}
  </ul>
);

// ------------------------------------------------------------------ home

type Preview = { kind: 'image'; src: string; shape: 'portrait' | 'landscape' | 'page' } | { kind: 'posters' };

/** An inline link that shows a picture by the pointer while hovered. */
const HoverLink: React.FC<{
  to: string;
  preview: Preview;
  onPreview: (preview: Preview | null) => void;
  children: React.ReactNode;
}> = ({ to, preview, onPreview, children }) => (
  <Link
    to={to}
    className="la-word"
    onPointerEnter={(event) => event.pointerType === 'mouse' && onPreview(preview)}
    onPointerLeave={() => onPreview(null)}
    onFocus={() => onPreview(null)}
  >
    {children}
  </Link>
);

/** The picture that follows the pointer over the sentence's links: a badge, the CV, or posters flicking past. */
const Follower: React.FC<{ preview: Preview | null }> = ({ preview }) => {
  const element = useRef<HTMLDivElement>(null);
  const [poster, setPoster] = useState(0);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      element.current?.style.setProperty('transform', `translate(${event.clientX + 24}px, ${event.clientY - 40}px)`);
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);

  useEffect(() => {
    if (preview?.kind !== 'posters') {
      return;
    }
    const timer = window.setInterval(() => setPoster((value) => (value + 1) % PREVIEW_POSTERS.length), 260);
    return () => window.clearInterval(timer);
  }, [preview]);

  const src = preview?.kind === 'image' ? preview.src : PREVIEW_POSTERS[poster];
  const shape = preview?.kind === 'image' ? preview.shape : 'portrait';
  return (
    <div ref={element} className="la-follower" data-shown={Boolean(preview) || undefined} aria-hidden="true">
      <img src={src} alt="" data-shape={shape} />
    </div>
  );
};

const Home: React.FC = () => {
  useLabPage('lab-a', 'Federico Brancasi');
  const [intro, introDone] = useHelloIntro('hello:lab-a');
  const [preview, setPreview] = useState<Preview | null>(null);
  const time = useZurichTime();
  const onPreview = useCallback((next: Preview | null) => setPreview(next), []);

  return (
    <div className="la la-home">
      {intro && <HelloIntro variant="script" onDone={introDone} />}
      <div className="lab-grain" />
      <Header />
      <main className="la-home-main">
        <h1 className="la-statement">
          I'm Federico, a research engineer at{' '}
          <HoverLink to={`${BASE}/work`} preview={{ kind: 'image', src: '/badges/microsoft-front.webp', shape: 'portrait' }} onPreview={onPreview}>
            Microsoft
          </HoverLink>{' '}
          in Zürich, working on AI in VS Code. Before that, machine learning research at{' '}
          <HoverLink to={`${BASE}/work`} preview={{ kind: 'image', src: '/badges/cern-front.webp', shape: 'portrait' }} onPreview={onPreview}>
            CERN
          </HoverLink>{' '}
          and{' '}
          <HoverLink to={`${BASE}/work`} preview={{ kind: 'image', src: '/badges/eth-front.webp', shape: 'landscape' }} onPreview={onPreview}>
            ETH Zürich
          </HoverLink>
          .
        </h1>
        <p className="la-statement la-statement--second">
          I keep{' '}
          <HoverLink to={`${BASE}/films`} preview={{ kind: 'posters' }} onPreview={onPreview}>
            {FILM_COUNT} films
          </HoverLink>{' '}
          on DVD, and a{' '}
          <HoverLink to={`${BASE}/cv`} preview={{ kind: 'image', src: '/resume-preview-professional.png', shape: 'page' }} onPreview={onPreview}>
            CV
          </HoverLink>
          .
        </p>
      </main>
      <footer className="la-home-foot">
        <p>
          Zürich <span className="la-dim">{time}</span>
        </p>
        <Socials />
      </footer>
      <Follower preview={preview} />
    </div>
  );
};

// ------------------------------------------------------------------ work

const WorkCaption: React.FC<{ badge: BadgeEntry; index: number; total: number }> = ({ badge, index, total }) => (
  <div className="la-caption" key={badge.id}>
    <div className="la-caption-main">
      <p className="la-caption-org">{badge.org}</p>
      <p className="la-caption-role">
        {badge.experience.role} · {badge.experience.location.split(',')[0]} · {shortPeriod(badge.experience.period)}
      </p>
    </div>
    <p className="la-caption-count">
      {String(index + 1).padStart(2, '0')} <span>/ {String(total).padStart(2, '0')}</span>
    </p>
  </div>
);

const Work: React.FC = () => {
  useLabPage('lab-a', 'Work | Federico Brancasi');
  const [focus, setFocus] = useState<{ badge: BadgeEntry; index: number } | null>(null);
  const [pastWall, setPastWall] = useState(false);
  const list = useRef<HTMLElement>(null);
  const onFocusChange = useCallback((badge: BadgeEntry, index: number) => setFocus({ badge, index }), []);

  useEffect(() => {
    const update = () => setPastWall((list.current?.getBoundingClientRect().top ?? Infinity) < 80);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <div className="la la-work">
      <Header solid={pastWall} />
      <BadgeScene layout="scroll" overlay="none" name={null} continueBelow onFocusChange={onFocusChange}>
        {focus && <WorkCaption badge={focus.badge} index={focus.index} total={3} />}
      </BadgeScene>
      <section ref={list} className="la-sheet" aria-labelledby="la-roles">
        <div className="lab-grain" />
        <div className="la-column">
          <h1 id="la-roles" className="la-h1">
            Work
          </h1>
          <p className="la-lede">{PERSONAL_INFO.description}</p>

          <ol className="la-roles">
            {experienceEntries.map((entry) => (
              <li key={entry.company} className="la-role">
                <p className="la-years">{yearSpan(entry.period)}</p>
                <div>
                  <h2 className="la-role-org">{entry.company}</h2>
                  <p className="la-role-title">
                    {entry.role}, {entry.location.split(',')[0]}
                  </p>
                  {entry.summary.map((line) => (
                    <p key={line} className="la-body">
                      {line}
                    </p>
                  ))}
                  {projectsFor(entry.company).length > 0 && (
                    <p className="la-role-projects">
                      {projectsFor(entry.company).map((project, index) => (
                        <React.Fragment key={project.slug}>
                          {index > 0 && ', '}
                          <a href={`#${project.slug}`}>{project.title}</a>
                        </React.Fragment>
                      ))}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>

          <h2 className="la-h2">Selected projects</h2>
          <ol className="la-projects">
            {projectEntries.map((project) => (
              <li key={project.slug} id={project.slug} className="la-project">
                <p className="la-years">{project.period.replace(/[A-Za-z]+ /g, '').replace(' - ', ' — ')}</p>
                <div>
                  <h3 className="la-project-title">{project.title}</h3>
                  <p className="la-project-meta">{project.category}</p>
                  <p className="la-body">{project.summary}</p>
                  <p className="la-body la-dim">{project.outcome[0]}</p>
                  {project.links && (
                    <p className="la-links">
                      {project.links.map((link) => (
                        <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                          {link.label} ↗
                        </a>
                      ))}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <footer className="la-sheet-foot">
            <Socials />
            <Link to={`${BASE}/cv`}>The full CV →</Link>
          </footer>
        </div>
      </section>
    </div>
  );
};

// ------------------------------------------------------------------ films

const Films: React.FC = () => {
  useLabPage('lab-a', 'Films | Federico Brancasi');
  return <FilmsScene header={<HeaderItems />} className="la-films" />;
};

// ------------------------------------------------------------------ cv

const CV: React.FC = () => {
  useLabPage('lab-a', 'CV | Federico Brancasi');
  return (
    <div className="la la-cv">
      <div className="lab-grain" />
      <Header solid />
      <main className="la-column la-cv-main">
        <h1 className="la-h1">Federico Brancasi</h1>
        <p className="la-lede">
          Research engineer in Zürich. AI for VS Code at Microsoft; before that, machine learning research at CERN and
          ETH Zürich.
        </p>
        <p className="la-links la-cv-links">
          <a href="/Federico_Brancasi_Resume_Professional.pdf" target="_blank" rel="noopener noreferrer">
            PDF ↓
          </a>
          <a href="/Federico_Brancasi_Resume_Standard.pdf" target="_blank" rel="noopener noreferrer">
            Plain PDF, for applications ↓
          </a>
          <a href={`mailto:${PERSONAL_INFO.email}`}>{PERSONAL_INFO.email}</a>
        </p>

        <section className="la-cv-section">
          <h2 className="la-h2">Experience</h2>
          {experienceEntries.map((entry) => (
            <div key={entry.company} className="la-role">
              <p className="la-years">{yearSpan(entry.period)}</p>
              <div>
                <h3 className="la-cv-title">
                  {entry.role}, <em>{entry.company}</em>
                </h3>
                <p className="la-project-meta">
                  {entry.location} · {shortPeriod(entry.period)}
                </p>
                <ul className="la-bullets">
                  {entry.summary.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </section>

        <section className="la-cv-section">
          <h2 className="la-h2">Education</h2>
          {educationEntries.map((entry) => (
            <div key={`${entry.institution}-${entry.degree}`} className="la-role la-role--tight">
              <p className="la-years">{yearSpan(entry.period)}</p>
              <div>
                <h3 className="la-cv-title">
                  {entry.degree}, <em>{entry.institution}</em>
                </h3>
                <p className="la-project-meta">{entry.location}</p>
              </div>
            </div>
          ))}
        </section>

        <section className="la-cv-section">
          <h2 className="la-h2">Awards</h2>
          {achievementHighlights.map((entry) => (
            <div key={entry.title} className="la-role la-role--tight">
              <p className="la-years" />
              <div>
                <h3 className="la-cv-title">
                  {entry.url ? (
                    <a href={entry.url} target="_blank" rel="noopener noreferrer">
                      {entry.title}
                    </a>
                  ) : (
                    entry.title
                  )}
                </h3>
                <p className="la-body">{entry.description}</p>
              </div>
            </div>
          ))}
        </section>

        <section className="la-cv-section">
          <h2 className="la-h2">Certifications</h2>
          <ul className="la-plain">
            {certificationEntries.map((entry) => (
              <li key={entry.title}>
                {entry.title} <span className="la-dim">· {entry.issuer}{entry.issued ? `, ${entry.issued}` : ''}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="la-cv-section">
          <h2 className="la-h2">Skills</h2>
          {resumeSkillGroups.map((group) => (
            <p key={group.title} className="la-body">
              <span className="la-skill-group">{group.title}.</span> {group.items.join(', ')}.
            </p>
          ))}
          <p className="la-body">
            <span className="la-skill-group">Languages.</span>{' '}
            {languageEntries.map((entry) => `${entry.language} (${entry.level.toLowerCase()})`).join(', ')}.
          </p>
        </section>
        <footer className="la-sheet-foot">
          <Socials />
        </footer>
      </main>
    </div>
  );
};

const ExplorationA: React.FC = () => (
  <Routes>
    <Route index element={<Home />} />
    <Route path="work" element={<Work />} />
    <Route path="films" element={<Films />} />
    <Route path="cv" element={<CV />} />
  </Routes>
);

export default ExplorationA;
