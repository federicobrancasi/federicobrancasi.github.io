import React, { useCallback, useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { BadgeScene } from '@/components/badges/BadgeScene';
import { HelloIntro } from '@/components/intro/HelloIntro';
import { useHelloIntro } from '@/components/intro/useHelloIntro';
import { FilmsScene } from '@/components/movies/FilmsScene';
import { FILMS, N as FILM_COUNT, YEARS, slug } from '@/components/movies/engine/films';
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
import './l.css';

const BASE = '/lab/l';
const SECTIONS = ['work', 'films', 'cv'] as const;
type Section = (typeof SECTIONS)[number];

const ThemeSwitch: React.FC = () => {
  const [theme, setTheme] = useSiteTheme();
  return (
    <div className="nl-mode" role="group" aria-label="Color mode">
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

/** The section in view, by which section's top has passed a third of the way down the window. */
function useCurrentSection(): Section | null {
  const [current, setCurrent] = useState<Section | null>(null);
  useEffect(() => {
    const update = () => {
      let found: Section | null = null;
      for (const id of SECTIONS) {
        const element = document.getElementById(`nl-${id}`);
        if (element && element.getBoundingClientRect().top < window.innerHeight / 3) {
          found = id;
        }
      }
      setCurrent(found);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return current;
}

const Header: React.FC<{ current: Section | null; over: boolean }> = ({ current, over }) => (
  <header className="nl-top" data-over={over || undefined}>
    <Link to={BASE} className="nl-brand">
      Federico Brancasi
    </Link>
    <nav className="nl-nav" aria-label="Sections">
      {SECTIONS.map((id) => (
        <Link key={id} to={`${BASE}/${id}`} data-active={current === id || undefined}>
          {id === 'cv' ? 'CV' : id[0].toUpperCase() + id.slice(1)}
        </Link>
      ))}
    </nav>
    <ThemeSwitch />
  </header>
);

/** The page scrolls to the section its address names: /lab/l/work, /lab/l/cv, /lab/l/films#strip. */
function useScrollToSection() {
  const { pathname } = useLocation();
  useEffect(() => {
    const id = pathname.slice(BASE.length + 1);
    const element = id ? document.getElementById(`nl-${id}`) : null;
    if (!id) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    element?.scrollIntoView({ behavior: 'smooth' });
  }, [pathname]);
}

const OnePage: React.FC = () => {
  useLabPage('lab-l', 'Federico Brancasi');
  useScrollToSection();
  const [intro, introDone] = useHelloIntro('hello:lab-l');
  const current = useCurrentSection();
  const time = useZurichTime();
  const navigate = useNavigate();
  const [focus, setFocus] = useState<{ badge: BadgeEntry; index: number } | null>(null);
  const onFocusChange = useCallback((badge: BadgeEntry, index: number) => setFocus({ badge, index }), []);
  const strip = FILMS.filter((_, index) => index % 9 === 4).slice(0, 12);

  return (
    <div className="nl">
      {intro && <HelloIntro variant="script" onDone={introDone} />}
      <div className="lab-grain" />
      <Header current={current} over={current === 'work'} />

      <section className="nl-intro" aria-label="Introduction">
        <h1 className="nl-statement">
          Federico Brancasi is a research engineer at Microsoft in Zürich, working on AI in VS Code. Before that, machine
          learning research at CERN and ETH Zürich.
        </h1>
        <p className="nl-intro-foot">
          <span>Zürich, {time}</span>
          <a href="#nl-work" onClick={(event) => (event.preventDefault(), navigate(`${BASE}/work`))}>
            Scroll ↓
          </a>
        </p>
      </section>

      <section id="nl-work" className="nl-work" aria-label="Work">
        <BadgeScene
          layout="scroll"
          overlay="none"
          name={null}
          continueAbove
          continueBelow
          paintPage={false}
          onFocusChange={onFocusChange}
        >
          <p className="nl-section-mark">01 Work</p>
          {focus && (
            <div className="nl-caption" key={focus.badge.id}>
              <p className="nl-caption-org">{focus.badge.org}</p>
              <p>
                {focus.badge.experience.role} · {focus.badge.experience.location.split(',')[0]} ·{' '}
                {shortPeriod(focus.badge.experience.period)}
              </p>
            </div>
          )}
        </BadgeScene>
        <div className="nl-column nl-roles">
          {experienceEntries.map((entry) => (
            <article key={entry.company} className="nl-row">
              <p className="nl-years">{yearSpan(entry.period, '—')}</p>
              <div>
                <h2 className="nl-row-title">{entry.company}</h2>
                <p className="nl-row-sub">
                  {entry.role}, {entry.location.split(',')[0]}
                </p>
                <p className="nl-body">{entry.summary[0]}</p>
              </div>
            </article>
          ))}
          <h3 className="nl-subhead">Projects</h3>
          {projectEntries.map((project) => (
            <article key={project.slug} className="nl-row nl-row--tight">
              <p className="nl-years">{yearSpan(project.period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '—')}</p>
              <div>
                <h4 className="nl-row-title nl-row-title--small">
                  {project.links?.[0] ? (
                    <a href={project.links[0].url} target="_blank" rel="noopener noreferrer">
                      {project.title}
                    </a>
                  ) : (
                    project.title
                  )}
                </h4>
                <p className="nl-body">{project.summary}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="nl-films" className="nl-films" aria-label="Films">
        <div className="nl-column nl-films-head">
          <p className="nl-section-mark nl-section-mark--static">02 Films</p>
          <h2 className="nl-h2">
            {FILM_COUNT} films on DVD, {YEARS[0]} to {YEARS[1]}.
          </h2>
        </div>
        <ol className="nl-strip">
          {strip.map((film) => (
            <li key={film.index}>
              <Link to={`${BASE}/films#${slug(film)}`} title={`${film.title}${film.year ? ` (${film.year})` : ''}`}>
                <img src={film.thumb} alt={film.title} loading="lazy" />
              </Link>
            </li>
          ))}
        </ol>
        <div className="nl-column">
          <Link to={`${BASE}/films`} className="nl-more">
            See all {FILM_COUNT}, with trailers →
          </Link>
        </div>
      </section>

      <section id="nl-cv" className="nl-cv" aria-label="CV">
        <div className="nl-column">
          <p className="nl-section-mark nl-section-mark--static">03 CV</p>
          <h2 className="nl-h2">Curriculum vitae</h2>
          <p className="nl-links">
            <a href="/Federico_Brancasi_Resume_Professional.pdf" target="_blank" rel="noopener noreferrer">
              PDF ↓
            </a>
            <a href="/Federico_Brancasi_Resume_Standard.pdf" target="_blank" rel="noopener noreferrer">
              Plain PDF ↓
            </a>
            <a href={`mailto:${PERSONAL_INFO.email}`}>{PERSONAL_INFO.email}</a>
          </p>

          <h3 className="nl-subhead">Experience</h3>
          {experienceEntries.map((entry) => (
            <article key={entry.company} className="nl-row">
              <p className="nl-years">{shortPeriod(entry.period)}</p>
              <div>
                <h4 className="nl-cv-title">
                  {entry.role}, <em>{entry.company}</em>
                </h4>
                <ul className="nl-bullets">
                  {entry.summary.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}

          <h3 className="nl-subhead">Education</h3>
          {educationEntries.map((entry) => (
            <article key={`${entry.institution}-${entry.degree}`} className="nl-row nl-row--tight">
              <p className="nl-years">{yearSpan(entry.period, '—')}</p>
              <h4 className="nl-cv-title">
                {entry.degree}, <em>{entry.institution}</em>
              </h4>
            </article>
          ))}

          <h3 className="nl-subhead">Awards</h3>
          {achievementHighlights.map((entry) => (
            <article key={entry.title} className="nl-row nl-row--tight">
              <p className="nl-years" />
              <div>
                <h4 className="nl-cv-title">{entry.title}</h4>
                <p className="nl-body">{entry.description}</p>
              </div>
            </article>
          ))}

          <h3 className="nl-subhead">Certifications &amp; skills</h3>
          <p className="nl-body">{certificationEntries.map((entry) => entry.title).join(' · ')}</p>
          {resumeSkillGroups.map((group) => (
            <p key={group.title} className="nl-body">
              <em className="nl-em">{group.title}.</em> {group.items.join(', ')}.
            </p>
          ))}
          <p className="nl-body">
            <em className="nl-em">Languages.</em>{' '}
            {languageEntries.map((entry) => `${entry.language} (${entry.level.toLowerCase()})`).join(', ')}.
          </p>

          <footer className="nl-foot">
            <ul>
              {SOCIAL_LINKS.map((link) => (
                <li key={link.name}>
                  <a href={link.url} target={link.url.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
            <a href="#top" onClick={(event) => (event.preventDefault(), navigate(BASE))}>
              Back to top ↑
            </a>
          </footer>
        </div>
      </section>
    </div>
  );
};

// ------------------------------------------------------------------ the full films page

const Films: React.FC = () => {
  useLabPage('lab-l', 'Films | Federico Brancasi');
  return (
    <FilmsScene
      className="nl-films-page"
      header={
        <>
          <Link to={BASE} className="nl-brand">
            Federico Brancasi
          </Link>
          <nav className="nl-nav" aria-label="Sections">
            <Link to={`${BASE}/work`}>Work</Link>
            <span data-active>Films</span>
            <Link to={`${BASE}/cv`}>CV</Link>
          </nav>
          <ThemeSwitch />
        </>
      }
    />
  );
};

const ExplorationL: React.FC = () => (
  <Routes>
    <Route path="films" element={<Films />} />
    <Route path="*" element={<OnePage />} />
  </Routes>
);

export default ExplorationL;
