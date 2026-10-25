import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { useDesignTheme, useSiteTheme } from '@/lib/theme';
import { PREVIEW_POSTERS, shortPeriod, useLabPage, useZurichTime, yearSpan } from '../shared';
import '../lab.css';
import './j.css';

const BASE = '/lab/j';

const ThemeSwitch: React.FC = () => {
  const [theme, setTheme] = useSiteTheme();
  return (
    <button type="button" className="nj-mode" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
      {theme === 'light' ? 'Dark' : 'Light'}
    </button>
  );
};

const NAV = [
  ['work', 'Work'],
  ['films', 'Films'],
  ['cv', 'CV'],
] as const;

const HeaderItems: React.FC = () => (
  <>
    <Link to={BASE} className="nj-brand">
      Federico Brancasi
    </Link>
    <nav className="nj-nav" aria-label="Pages">
      {NAV.map(([path, label]) => (
        <NavLink key={path} to={`${BASE}/${path}`} className={({ isActive }) => (isActive ? 'is-active' : undefined)}>
          {label}
        </NavLink>
      ))}
    </nav>
    <ThemeSwitch />
  </>
);

const Header: React.FC<{ solid?: boolean }> = ({ solid }) => (
  <header className="nj-top" data-solid={solid || undefined}>
    <HeaderItems />
  </header>
);

const Socials: React.FC = () => (
  <ul className="nj-socials">
    {SOCIAL_LINKS.map((link) => (
      <li key={link.name}>
        <a href={link.url} target={link.url.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
          {link.name}
        </a>
      </li>
    ))}
  </ul>
);

/** A design's pages: its light by default, its class on html, its title. */
function useDesignPage(title: string) {
  useDesignTheme('light');
  useLabPage('lab-j', title);
}

// ------------------------------------------------------------------ home

type Picture = { src: string; shape: 'portrait' | 'landscape' | 'page' };

/** A small picture that floats by the pointer while a word is hovered. */
const Follower: React.FC<{ picture: Picture | null }> = ({ picture }) => {
  const element = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const move = (event: PointerEvent) => {
      element.current?.style.setProperty('transform', `translate(${event.clientX + 18}px, ${event.clientY + 18}px)`);
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);
  return (
    <div ref={element} className="nj-follower" data-shown={Boolean(picture) || undefined} aria-hidden="true">
      {picture && <img src={picture.src} alt="" data-shape={picture.shape} />}
    </div>
  );
};

const Word: React.FC<{ to: string; picture: Picture; onPicture: (picture: Picture | null) => void; children: React.ReactNode }> = ({
  to,
  picture,
  onPicture,
  children,
}) => (
  <Link
    to={to}
    className="nj-word"
    onPointerEnter={(event) => event.pointerType === 'mouse' && onPicture(picture)}
    onPointerLeave={() => onPicture(null)}
  >
    {children}
  </Link>
);

const INDEX = [
  { to: 'work', label: 'Work', note: `${badgeEntries.length} badges, ${experienceEntries.length} roles` },
  { to: 'films', label: 'Films', note: `${FILM_COUNT} on DVD, ${YEARS[0]}–${YEARS[1]}` },
  { to: 'cv', label: 'CV', note: 'On the web, or as a PDF' },
];

const Home: React.FC = () => {
  useDesignPage('Federico Brancasi');
  const [intro, introDone] = useHelloIntro('hello:lab-j');
  const [picture, setPicture] = useState<Picture | null>(null);
  const onPicture = useCallback((next: Picture | null) => setPicture(next), []);
  const time = useZurichTime();
  const badge = (id: string) => {
    const entry = badgeEntries.find((candidate) => candidate.id === id);
    return entry?.artwork.kind === 'photo'
      ? { src: entry.artwork.front, shape: entry.orientation === 'landscape' ? ('landscape' as const) : ('portrait' as const) }
      : { src: '', shape: 'portrait' as const };
  };

  return (
    <div className="nj nj-page nj-home">
      {intro && <HelloIntro variant="script" onDone={introDone} />}
      <div className="lab-grain" />
      <main className="nj-letter">
        <header className="nj-letter-head">
          <h1 className="nj-name">Federico Brancasi</h1>
          <p className="nj-dim">Research engineer · Zürich, {time}</p>
        </header>
        <p className="nj-prose">
          I work on AI in VS Code at{' '}
          <Word to={`${BASE}/work`} picture={badge('microsoft')} onPicture={onPicture}>
            Microsoft
          </Word>
          : routing between models, evaluating them, and bringing new ones into the editor. Before that I did machine
          learning research at{' '}
          <Word to={`${BASE}/work`} picture={badge('cern')} onPicture={onPicture}>
            CERN
          </Word>{' '}
          and{' '}
          <Word to={`${BASE}/work`} picture={badge('eth')} onPicture={onPicture}>
            ETH Zürich
          </Word>
          . I also keep{' '}
          <Word to={`${BASE}/films`} picture={{ src: PREVIEW_POSTERS[0], shape: 'portrait' }} onPicture={onPicture}>
            a shelf of {FILM_COUNT} films
          </Word>
          .
        </p>
        <ol className="nj-index">
          {INDEX.map((item) => (
            <li key={item.to}>
              <Link to={`${BASE}/${item.to}`}>
                <span className="nj-index-label">{item.label}</span>
                <span className="nj-index-note">{item.note}</span>
                <span className="nj-index-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <footer className="nj-letter-foot">
          <Socials />
          <ThemeSwitch />
        </footer>
      </main>
      <Follower picture={picture} />
    </div>
  );
};

// ------------------------------------------------------------------ work

const Work: React.FC = () => {
  useDesignPage('Work | Federico Brancasi');
  const [focus, setFocus] = useState<{ badge: BadgeEntry; index: number } | null>(null);
  const [past, setPast] = useState(false);
  const sheet = useRef<HTMLElement>(null);
  const onFocusChange = useCallback((badge: BadgeEntry, index: number) => setFocus({ badge, index }), []);
  useEffect(() => {
    const update = () => setPast((sheet.current?.getBoundingClientRect().top ?? Infinity) < 60);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <div className="nj nj-work">
      <Header solid={past} />
      <BadgeScene layout="scroll" overlay="none" name={null} continueBelow onFocusChange={onFocusChange}>
        {focus && (
          <p className="nj-caption" key={focus.badge.id}>
            <span>{focus.badge.org}</span> {focus.badge.experience.role}, {shortPeriod(focus.badge.experience.period)}
            <span className="nj-caption-count">
              {focus.index + 1} of {badgeEntries.length}
            </span>
          </p>
        )}
      </BadgeScene>
      <section ref={sheet} className="nj-sheet">
        <div className="lab-grain" />
        <div className="nj-column">
          <h1 className="nj-title">Work</h1>
          {experienceEntries.map((entry) => (
            <article key={entry.company} className="nj-item">
              <h2>
                {entry.company} <span className="nj-dim">{yearSpan(entry.period, '–')}</span>
              </h2>
              <p className="nj-item-sub">
                {entry.role}, {entry.location.split(',')[0]}
              </p>
              {entry.summary.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </article>
          ))}
          <h2 className="nj-title nj-title--second">Projects</h2>
          {projectEntries.map((project) => (
            <article key={project.slug} className="nj-item">
              <h3>
                {project.links?.[0] ? (
                  <a href={project.links[0].url} target="_blank" rel="noopener noreferrer">
                    {project.title}
                  </a>
                ) : (
                  project.title
                )}
              </h3>
              <p className="nj-item-sub">
                {project.category}, {yearSpan(project.period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '–')}
              </p>
              <p>{project.summary}</p>
            </article>
          ))}
          <footer className="nj-column-foot">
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
  useDesignPage('Films | Federico Brancasi');
  return <FilmsScene className="nj-films" header={<HeaderItems />} />;
};

// ------------------------------------------------------------------ cv

const CV: React.FC = () => {
  useDesignPage('CV | Federico Brancasi');
  return (
    <div className="nj nj-page">
      <div className="lab-grain" />
      <Header solid />
      <main className="nj-column nj-cv">
        <header className="nj-cv-head">
          <h1 className="nj-name nj-name--cv">Federico Brancasi</h1>
          <p className="nj-dim">
            Research Engineer · Zürich · <a href={`mailto:${PERSONAL_INFO.email}`}>{PERSONAL_INFO.email}</a>
          </p>
          <p className="nj-cv-links">
            <a href="/Federico_Brancasi_Resume_Professional.pdf" target="_blank" rel="noopener noreferrer">
              PDF
            </a>
            <a href="/Federico_Brancasi_Resume_Standard.pdf" target="_blank" rel="noopener noreferrer">
              Plain PDF
            </a>
          </p>
        </header>
        <p className="nj-cv-lede">{PERSONAL_INFO.description}</p>

        <h2 className="nj-smallcaps">Experience</h2>
        {experienceEntries.map((entry) => (
          <article key={entry.company} className="nj-cv-row">
            <p className="nj-cv-date">{shortPeriod(entry.period)}</p>
            <div>
              <h3>
                {entry.role}, <em>{entry.company}</em>
              </h3>
              <p className="nj-dim">{entry.location}</p>
              <ul>
                {entry.summary.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}

        <h2 className="nj-smallcaps">Education</h2>
        {educationEntries.map((entry) => (
          <article key={`${entry.institution}-${entry.degree}`} className="nj-cv-row nj-cv-row--tight">
            <p className="nj-cv-date">{yearSpan(entry.period, '–')}</p>
            <div>
              <h3>
                {entry.degree}, <em>{entry.institution}</em>
              </h3>
            </div>
          </article>
        ))}

        <h2 className="nj-smallcaps">Projects</h2>
        {projectEntries.map((project) => (
          <article key={project.slug} className="nj-cv-row nj-cv-row--tight">
            <p className="nj-cv-date">{yearSpan(project.period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '–')}</p>
            <div>
              <h3>{project.title}</h3>
              <p className="nj-dim">{project.summary}</p>
            </div>
          </article>
        ))}

        <h2 className="nj-smallcaps">Awards</h2>
        {achievementHighlights.map((entry) => (
          <article key={entry.title} className="nj-cv-row nj-cv-row--tight">
            <p className="nj-cv-date" />
            <div>
              <h3>{entry.title}</h3>
              <p className="nj-dim">{entry.description}</p>
            </div>
          </article>
        ))}

        <h2 className="nj-smallcaps">Certifications</h2>
        <p className="nj-cv-flow">
          {certificationEntries.map((entry) => `${entry.title} (${entry.issuer})`).join(' · ')}
        </p>

        <h2 className="nj-smallcaps">Skills</h2>
        {resumeSkillGroups.map((group) => (
          <p key={group.title} className="nj-cv-flow">
            <em>{group.title}.</em> {group.items.join(', ')}.
          </p>
        ))}
        <p className="nj-cv-flow">
          <em>Languages.</em> {languageEntries.map((entry) => `${entry.language} (${entry.level.toLowerCase()})`).join(', ')}.
        </p>
        <footer className="nj-column-foot">
          <Socials />
        </footer>
      </main>
    </div>
  );
};

const ExplorationJ: React.FC = () => (
  <Routes>
    <Route index element={<Home />} />
    <Route path="work" element={<Work />} />
    <Route path="films" element={<Films />} />
    <Route path="cv" element={<CV />} />
  </Routes>
);

export default ExplorationJ;
