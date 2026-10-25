import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { ArrowUpRight, Download, Github, Linkedin, Mail, Moon, Sun } from 'lucide-react';
import { BadgeScene } from '@/components/badges/BadgeScene';
import { HelloIntro } from '@/components/intro/HelloIntro';
import { useHelloIntro } from '@/components/intro/useHelloIntro';
import { FilmsScene } from '@/components/movies/FilmsScene';
import { FILMS, N as FILM_COUNT } from '@/components/movies/engine/films';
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
  vscodeReleaseLinks,
} from '@/content/profile';
import { useSiteTheme } from '@/lib/theme';
import { logoFor, projectsFor, shortPeriod, useLabPage, useZurichTime, yearSpan } from '../shared';
import '../lab.css';
import './h.css';

const BASE = '/lab/h';

const XIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const SOCIAL_ICONS: Record<string, React.ReactNode> = {
  LinkedIn: <Linkedin size={18} />,
  GitHub: <Github size={18} />,
  X: <XIcon />,
  Email: <Mail size={18} />,
};

const ThemeToggle: React.FC = () => {
  const [theme, setTheme] = useSiteTheme();
  return (
    <div className="lh-toggle" role="group" aria-label="Color mode">
      <button type="button" aria-pressed={theme === 'light'} aria-label="Light" onClick={() => setTheme('light')}>
        <Sun size={14} />
      </button>
      <button type="button" aria-pressed={theme === 'dark'} aria-label="Dark" onClick={() => setTheme('dark')}>
        <Moon size={14} />
      </button>
    </div>
  );
};

const PillItems: React.FC = () => (
  <div className="lh-pill">
    <Link to={BASE} className="lh-pill-name">
      Federico Brancasi
    </Link>
    <nav aria-label="Pages">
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
    <ThemeToggle />
  </div>
);

const Pill: React.FC = () => (
  <header className="lh-top">
    <PillItems />
  </header>
);

const Tile: React.FC<{ to?: string; className?: string; i: number; children: React.ReactNode; label?: string }> = ({
  to,
  className,
  i,
  children,
  label,
}) => {
  const props = { className: `lh-tile ${className ?? ''}`, style: { '--i': i } as React.CSSProperties };
  return to ? (
    <Link to={to} aria-label={label} {...props}>
      {children}
    </Link>
  ) : (
    <div {...props}>{children}</div>
  );
};

// ------------------------------------------------------------------ home

/** A poster that changes every few seconds, crossfading. */
const PosterCycle: React.FC = () => {
  const [index, setIndex] = useState(0);
  const order = useRef(FILMS.filter((film) => film.poster).map((film) => film.poster));
  useEffect(() => {
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % order.current.length), 2600);
    return () => window.clearInterval(timer);
  }, []);
  const list = order.current;
  return (
    <div className="lh-posters" aria-hidden="true">
      {[list[(index + list.length - 1) % list.length], list[index]].map((src, layer) => (
        <img key={src} src={src} alt="" data-layer={layer} />
      ))}
    </div>
  );
};

const Home: React.FC = () => {
  useLabPage('lab-h', 'Federico Brancasi');
  const [intro, introDone] = useHelloIntro('hello:lab-h');
  const time = useZurichTime();
  return (
    <div className="lh lh-page">
      {intro && <HelloIntro variant="tiles" onDone={introDone} />}
      <Pill />
      <main className="lh-bento lh-home">
        <Tile i={0} className="lh-name-tile">
          <span className="lh-chip">
            <span className="lh-live" /> Zürich, Switzerland
          </span>
          <div>
            <h1 className="lh-name">Federico Brancasi</h1>
            <p className="lh-lede">
              Research engineer at Microsoft, working on AI in VS Code: the auto model router, model evaluation and new
              models in the editor. Before that, machine learning research at CERN and ETH Zürich.
            </p>
          </div>
          <div className="lh-logos">
            {badgeEntries.map((badge) => (
              <img key={badge.id} src={badge.backdrop.logo} alt={badge.org} />
            ))}
          </div>
        </Tile>

        <Tile i={1} to={`${BASE}/work`} className="lh-work-tile" label="Work">
          <div className="lh-tile-text">
            <p className="lh-kicker">Work</p>
            <p className="lh-big">3 badges</p>
            <p className="lh-dim">
              {experienceEntries.length} roles · {projectEntries.length} projects
            </p>
          </div>
          <div className="lh-fan" aria-hidden="true">
            {badgeEntries.map((badge, index) =>
              badge.artwork.kind === 'photo' ? (
                <img key={badge.id} src={badge.artwork.front} alt="" data-i={index} data-landscape={badge.orientation === 'landscape' || undefined} />
              ) : null,
            )}
          </div>
          <ArrowUpRight className="lh-arrow" size={20} />
        </Tile>

        <Tile i={2} to={`${BASE}/films`} className="lh-films-tile" label="Films">
          <PosterCycle />
          <div className="lh-films-text">
            <p className="lh-huge">{FILM_COUNT}</p>
            <p>films on DVD, with trailers</p>
          </div>
          <ArrowUpRight className="lh-arrow" size={20} />
        </Tile>

        <Tile i={3} className="lh-time-tile">
          <p className="lh-kicker">Local time</p>
          <p className="lh-time">{time}</p>
          <div className="lh-map" aria-hidden="true">
            <span className="lh-map-dot" />
          </div>
          <p className="lh-dim">Zürich · CET</p>
        </Tile>

        <Tile i={4} to={`${BASE}/cv`} className="lh-cv-tile" label="CV">
          <p className="lh-kicker">CV</p>
          <img src="/resume-preview-professional.png" alt="" className="lh-page-peek" />
          <ArrowUpRight className="lh-arrow" size={20} />
        </Tile>

        <Tile i={5} className="lh-ship-tile">
          <p className="lh-kicker">Recently shipped</p>
          <div className="lh-chips">
            {vscodeReleaseLinks.map((link) => (
              <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="lh-chip lh-chip--link">
                {link.label}
                <ArrowUpRight size={13} />
              </a>
            ))}
          </div>
        </Tile>

        <Tile i={6} className="lh-links-tile">
          <p className="lh-kicker">Say hi</p>
          <div className="lh-socials">
            {SOCIAL_LINKS.map((link) => (
              <a
                key={link.name}
                href={link.url}
                target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                rel="noopener noreferrer"
                aria-label={link.ariaLabel}
              >
                {SOCIAL_ICONS[link.name]}
              </a>
            ))}
          </div>
        </Tile>
      </main>
    </div>
  );
};

// ------------------------------------------------------------------ work

const Monogram: React.FC<{ name: string }> = ({ name }) => (
  <span className="lh-monogram">
    {name
      .split(' ')
      .filter((word) => /^[A-Z]/.test(word))
      .map((word) => word[0])
      .join('')
      .slice(0, 2)}
  </span>
);

const Work: React.FC = () => {
  useLabPage('lab-h', 'Work | Federico Brancasi');
  const [highlight, setHighlight] = useState<string | null>(null);
  const onTouch = useCallback((badge: BadgeEntry) => {
    setHighlight(badge.experience.company);
    document.getElementById(`lh-role-${badge.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  return (
    <div className="lh lh-page">
      <Pill />
      <main className="lh-bento lh-work">
        <div className="lh-tile lh-wall-tile" style={{ '--i': 0 } as React.CSSProperties}>
          <BadgeScene contained layout="all" overlay="none" name={null} onTouch={onTouch} />
          <p className="lh-wall-hint">Drag a badge · tap one to read about it</p>
        </div>
        {experienceEntries.map((entry, index) => {
          const badge = badgeEntries.find((candidate) => candidate.experience.company === entry.company);
          const logo = logoFor(entry.company);
          return (
            <article
              key={entry.company}
              id={badge ? `lh-role-${badge.id}` : undefined}
              className="lh-tile lh-role"
              data-highlight={highlight === entry.company || undefined}
              style={{ '--i': index + 1, '--accent': badge?.accent ?? 'transparent' } as React.CSSProperties}
            >
              <div className="lh-role-head">
                {logo ? <img src={logo} alt="" className="lh-role-logo" /> : <Monogram name={entry.company} />}
                <span className="lh-chip">{yearSpan(entry.period, '–')}</span>
              </div>
              <h2>{entry.role}</h2>
              <p className="lh-dim">
                {entry.company} · {entry.location.split(',')[0]}
              </p>
              {entry.summary.map((line) => (
                <p key={line} className="lh-text">
                  {line}
                </p>
              ))}
              {projectsFor(entry.company).length > 0 && (
                <div className="lh-chips">
                  {projectsFor(entry.company).map((project) => (
                    <a key={project.slug} href={`#${project.slug}`} className="lh-chip lh-chip--link">
                      {project.title}
                    </a>
                  ))}
                </div>
              )}
            </article>
          );
        })}
        {projectEntries.map((project, index) => (
          <article key={project.slug} id={project.slug} className="lh-tile lh-project" style={{ '--i': index + 5 } as React.CSSProperties}>
            <p className="lh-kicker">{project.category}</p>
            <h3>{project.title}</h3>
            <p className="lh-text">{project.summary}</p>
            <p className="lh-text lh-dim">{project.outcome[0]}</p>
            <div className="lh-chips lh-chips--small">
              {project.stack.slice(0, 4).map((item) => (
                <span key={item} className="lh-chip">
                  {item}
                </span>
              ))}
            </div>
            {project.links && (
              <div className="lh-project-links">
                {project.links.map((link) => (
                  <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.label} <ArrowUpRight size={14} />
                  </a>
                ))}
              </div>
            )}
          </article>
        ))}
      </main>
    </div>
  );
};

// ------------------------------------------------------------------ films

const Films: React.FC = () => {
  useLabPage('lab-h', 'Films | Federico Brancasi');
  return <FilmsScene className="lh-films" header={<PillItems />} />;
};

// ------------------------------------------------------------------ cv

const LEVEL: Record<string, number> = { Native: 100, 'Professional working proficiency': 85, B1: 55, A1: 20 };

const CV: React.FC = () => {
  useLabPage('lab-h', 'CV | Federico Brancasi');
  return (
    <div className="lh lh-page">
      <Pill />
      <main className="lh-bento lh-cv">
        <section className="lh-tile lh-cv-intro" style={{ '--i': 0 } as React.CSSProperties}>
          <p className="lh-kicker">Curriculum vitae</p>
          <h1 className="lh-name lh-name--cv">Federico Brancasi</h1>
          <p className="lh-lede">{PERSONAL_INFO.description}</p>
          <div className="lh-buttons">
            <a href="/Federico_Brancasi_Resume_Professional.pdf" target="_blank" rel="noopener noreferrer" className="lh-button">
              <Download size={16} /> Download PDF
            </a>
            <a href="/Federico_Brancasi_Resume_Standard.pdf" target="_blank" rel="noopener noreferrer" className="lh-button lh-button--soft">
              Plain PDF
            </a>
            <a href={`mailto:${PERSONAL_INFO.email}`} className="lh-button lh-button--soft">
              <Mail size={16} /> Email
            </a>
          </div>
        </section>

        <section className="lh-tile lh-cv-langs" style={{ '--i': 1 } as React.CSSProperties}>
          <p className="lh-kicker">Languages</p>
          {languageEntries.map((entry) => (
            <div key={entry.language} className="lh-lang">
              <p>
                {entry.language} <span className="lh-dim">{entry.level === 'Professional working proficiency' ? 'Fluent' : entry.level}</span>
              </p>
              <span className="lh-bar">
                <span style={{ width: `${LEVEL[entry.level] ?? 30}%` }} />
              </span>
            </div>
          ))}
        </section>

        <section className="lh-tile lh-cv-exp" style={{ '--i': 2 } as React.CSSProperties}>
          <p className="lh-kicker">Experience</p>
          <ol className="lh-timeline">
            {experienceEntries.map((entry) => {
              const logo = logoFor(entry.company);
              return (
                <li key={entry.company}>
                  <span className="lh-timeline-mark">{logo ? <img src={logo} alt="" /> : <Monogram name={entry.company} />}</span>
                  <div>
                    <h3>{entry.role}</h3>
                    <p className="lh-dim">
                      {entry.company} · {entry.location} · {shortPeriod(entry.period)}
                    </p>
                    {entry.summary.map((line) => (
                      <p key={line} className="lh-text">
                        {line}
                      </p>
                    ))}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="lh-tile lh-cv-edu" style={{ '--i': 3 } as React.CSSProperties}>
          <p className="lh-kicker">Education</p>
          <ul className="lh-list">
            {educationEntries.map((entry) => (
              <li key={`${entry.institution}-${entry.degree}`}>
                <p>{entry.institution}</p>
                <p className="lh-dim">
                  {entry.degree.replace(' in Computer Science', ', CS')} · {yearSpan(entry.period, '–')}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="lh-tile lh-cv-awards" style={{ '--i': 4 } as React.CSSProperties}>
          <p className="lh-kicker">Awards</p>
          <ul className="lh-list">
            {achievementHighlights.map((entry) => (
              <li key={entry.title}>
                <a href={entry.url} target="_blank" rel="noopener noreferrer">
                  {entry.title} <ArrowUpRight size={13} />
                </a>
                <p className="lh-dim">{entry.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="lh-tile lh-cv-projects" style={{ '--i': 5 } as React.CSSProperties}>
          <p className="lh-kicker">Projects</p>
          <ul className="lh-list lh-list--two">
            {projectEntries.map((project) => (
              <li key={project.slug}>
                <a href={project.links?.[0]?.url} target="_blank" rel="noopener noreferrer">
                  {project.title} <ArrowUpRight size={13} />
                </a>
                <p className="lh-dim">{project.summary}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="lh-tile lh-cv-certs" style={{ '--i': 6 } as React.CSSProperties}>
          <p className="lh-kicker">Certifications</p>
          <ul className="lh-list">
            {certificationEntries.map((entry) => (
              <li key={entry.title}>
                <p>{entry.title}</p>
                <p className="lh-dim">
                  {entry.issuer}
                  {entry.issued ? ` · ${entry.issued}` : ''}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="lh-tile lh-cv-skills" style={{ '--i': 7 } as React.CSSProperties}>
          <p className="lh-kicker">Skills</p>
          {resumeSkillGroups.map((group) => (
            <div key={group.title} className="lh-skill-group">
              <p>{group.title}</p>
              <div className="lh-chips lh-chips--small">
                {group.items.map((item) => (
                  <span key={item} className="lh-chip">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
};

const ExplorationH: React.FC = () => (
  <Routes>
    <Route index element={<Home />} />
    <Route path="work" element={<Work />} />
    <Route path="films" element={<Films />} />
    <Route path="cv" element={<CV />} />
  </Routes>
);

export default ExplorationH;
