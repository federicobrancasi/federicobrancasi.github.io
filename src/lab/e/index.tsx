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
import { PREVIEW_POSTERS, projectsFor, shortPeriod, useLabPage, useZurichTime, yearSpan } from '../shared';
import '../lab.css';
import './e.css';

const BASE = '/lab/e';

const ROOMS = [
  { no: 'I', path: 'work', title: 'Work', note: `${badgeEntries.length} badges, ${experienceEntries.length} roles` },
  { no: 'II', path: 'films', title: 'Films', note: `${FILM_COUNT} films on DVD` },
  { no: 'III', path: 'cv', title: 'CV', note: 'The catalogue' },
] as const;

/** The museum's lights: on by day, off after hours. */
const Lights: React.FC = () => {
  const [theme, setTheme] = useSiteTheme();
  return (
    <button type="button" className="le-lights" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      <span className="le-lights-dot" data-on={theme === 'light' || undefined} />
      {theme === 'light' ? 'Lights on' : 'After hours'}
    </button>
  );
};

const TopItems: React.FC = () => (
  <>
    <Link to={BASE} className="le-brand">
      Federico Brancasi
    </Link>
    <nav className="le-nav" aria-label="Rooms">
      {ROOMS.map((room) => (
        <NavLink key={room.path} to={`${BASE}/${room.path}`} className={({ isActive }) => (isActive ? 'is-active' : undefined)}>
          <span className="le-nav-no">{room.no}</span> {room.title}
        </NavLink>
      ))}
    </nav>
    <Lights />
  </>
);

const Top: React.FC<{ over?: boolean }> = ({ over }) => (
  <header className="le-top" data-over={over || undefined}>
    <TopItems />
  </header>
);

const Footer: React.FC = () => (
  <footer className="le-foot">
    <p>Federico Brancasi · Zürich</p>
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

/** A museum wall label: the object, the maker, the medium, the dates, a short text, the catalogue number. */
const WallLabel: React.FC<{
  title: React.ReactNode;
  maker: string;
  medium?: string;
  dates: string;
  text?: string;
  no: string;
  className?: string;
}> = ({ title, maker, medium, dates, text, no, className }) => (
  <div className={className ? `le-label ${className}` : 'le-label'}>
    <p className="le-label-maker">{maker}</p>
    <p className="le-label-title">
      {title}, <span>{dates}</span>
    </p>
    {medium && <p className="le-label-medium">{medium}</p>}
    {text && <p className="le-label-text">{text}</p>}
    <p className="le-label-no">{no}</p>
  </div>
);

// ------------------------------------------------------------------ entrance

/** The floor plan: three rooms off a hall, with the entrance at the bottom. */
const FloorPlan: React.FC = () => {
  const [hover, setHover] = useState<string | null>(null);
  const rooms = [
    { ...ROOMS[0], x: 20, y: 20, w: 300, h: 220, door: [150, 240] },
    { ...ROOMS[1], x: 320, y: 20, w: 260, h: 220, door: [430, 240] },
    { ...ROOMS[2], x: 580, y: 20, w: 200, h: 220, door: [660, 240] },
  ];
  return (
    <div className="le-plan">
      <svg viewBox="0 0 800 380" role="img" aria-label="Floor plan with three rooms: Work, Films and CV">
        <rect x="20" y="20" width="760" height="320" className="le-plan-wall" />
        <line x1="20" y1="240" x2="780" y2="240" className="le-plan-wall" />
        <line x1="320" y1="20" x2="320" y2="240" className="le-plan-wall" />
        <line x1="580" y1="20" x2="580" y2="240" className="le-plan-wall" />
        {rooms.map((room) => (
          <Link
            key={room.path}
            to={`${BASE}/${room.path}`}
            onPointerEnter={() => setHover(room.path)}
            onPointerLeave={() => setHover(null)}
            onFocus={() => setHover(room.path)}
            onBlur={() => setHover(null)}
            aria-label={`Room ${room.no}: ${room.title}`}
          >
            <rect
              x={room.x + 3}
              y={room.y + 3}
              width={room.w - 6}
              height={room.h - 6}
              className="le-plan-room"
              data-hover={hover === room.path || undefined}
            />
            <line x1={room.door[0] - 26} y1={240} x2={room.door[0] + 26} y2={240} className="le-plan-door" />
            <text x={room.x + 22} y={room.y + 44} className="le-plan-no">
              {room.no}
            </text>
            <text x={room.x + 22} y={room.y + 76} className="le-plan-title">
              {room.title}
            </text>
            <text x={room.x + 22} y={room.y + 100} className="le-plan-note">
              {room.note}
            </text>
          </Link>
        ))}
        <line x1="370" y1="340" x2="430" y2="340" className="le-plan-door" />
        <text x="400" y="372" textAnchor="middle" className="le-plan-note">
          Entrance · you are here
        </text>
        <circle cx="400" cy="300" r="6" className="le-plan-you" />
      </svg>
      <div className="le-plan-peek" data-shown={hover || undefined} aria-hidden="true">
        {hover === 'work' &&
          badgeEntries.map((badge) =>
            badge.artwork.kind === 'photo' ? <img key={badge.id} src={badge.artwork.front} alt="" data-landscape={badge.orientation === 'landscape' || undefined} /> : null,
          )}
        {hover === 'films' && PREVIEW_POSTERS.slice(0, 4).map((src) => <img key={src} src={src} alt="" />)}
        {hover === 'cv' && <img src="/resume-preview-professional.png" alt="" className="le-plan-page" />}
      </div>
    </div>
  );
};

const Entrance: React.FC = () => {
  useLabPage('lab-e', 'Federico Brancasi');
  const [intro, introDone] = useHelloIntro('hello:lab-e');
  const time = useZurichTime();
  return (
    <div className="le le-page">
      {intro && <HelloIntro variant="script" onDone={introDone} />}
      <Top />
      <main className="le-entrance">
        <section className="le-title-wall">
          <p className="le-kicker">Now showing · until further notice</p>
          <h1 className="le-display">Federico Brancasi</h1>
          <p className="le-subtitle">Work, films and a life so far, 2020 — {new Date().getFullYear()}</p>
        </section>
        <section className="le-entrance-grid">
          <div className="le-curator">
            <p className="le-kicker">Introduction</p>
            <p className="le-curator-text">
              Federico Brancasi is a research engineer at Microsoft in Zürich, where he works on AI in VS Code: the auto
              model router, model evaluation and new models in the editor. Before, he researched model compression at CERN
              and ETH Zürich.
            </p>
            <p className="le-curator-text le-dim">
              The exhibition is in three rooms. Room I shows the badges he has worn. Room II holds the {FILM_COUNT} films he
              keeps on DVD. Room III is the catalogue.
            </p>
            <dl className="le-hours">
              <dt>Location</dt>
              <dd>Zürich, Switzerland</dd>
              <dt>Local time</dt>
              <dd>{time}</dd>
              <dt>Admission</dt>
              <dd>Free</dd>
            </dl>
          </div>
          <FloorPlan />
        </section>
      </main>
      <Footer />
    </div>
  );
};

// ------------------------------------------------------------------ Room I · Work

const MEDIUM: Record<string, string> = {
  microsoft: 'Access badge. PVC card in a clear sleeve, woven lanyard.',
  cern: 'Access card. PVC card in a clear sleeve, woven lanyard.',
  eth: 'Student card (Legi). PVC card in a landscape sleeve, woven lanyard.',
};

const Work: React.FC = () => {
  useLabPage('lab-e', 'Room I: Work | Federico Brancasi');
  const [focus, setFocus] = useState<{ badge: BadgeEntry; index: number } | null>(null);
  const [past, setPast] = useState(false);
  const onFocusChange = useCallback((badge: BadgeEntry, index: number) => setFocus({ badge, index }), []);

  useEffect(() => {
    const update = () => setPast(window.scrollY > window.innerHeight * (badgeEntries.length - 1) + 80);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <div className="le le-work">
      <Top over={!past} />
      <BadgeScene
        layout="scroll"
        overlay="none"
        name={null}
        continueBelow
        logos={false}
        wall={{ dark: '#161514', light: '#f3f1ec' }}
        onFocusChange={onFocusChange}
      >
        <div className="le-spot" aria-hidden="true" />
        <p className="le-room-mark">
          Room I <span>Work</span>
        </p>
        {focus && (
          <WallLabel
            key={focus.badge.id}
            className="le-label--wall"
            maker={`${focus.badge.experience.company}, ${focus.badge.experience.location.split(',')[0]}`}
            title={focus.badge.experience.role}
            dates={yearSpan(focus.badge.experience.period, '–')}
            medium={MEDIUM[focus.badge.id]}
            text={focus.badge.experience.summary[0]}
            no={`Cat. I.${focus.index + 1} · Scroll for the next object`}
          />
        )}
      </BadgeScene>
      <main className="le-room le-page">
        <div className="le-room-head">
          <p className="le-kicker">Room I</p>
          <h1 className="le-display le-display--room">Work</h1>
          <p className="le-curator-text">
            Four places, from teaching computational logic in Trento to shipping AI features in VS Code. Each role is
            labelled with what was made there.
          </p>
        </div>
        <div className="le-labels">
          {experienceEntries.map((entry, index) => (
            <WallLabel
              key={entry.company}
              maker={`${entry.company}, ${entry.location.split(',')[0]}`}
              title={entry.role}
              dates={yearSpan(entry.period, '–')}
              text={entry.summary.join(' ')}
              medium={projectsFor(entry.company).length ? `Works: ${projectsFor(entry.company).map((project) => project.title).join('; ')}` : undefined}
              no={`Cat. I.${index + 1}`}
            />
          ))}
        </div>
        <div className="le-room-head">
          <p className="le-kicker">Works on paper and in code</p>
          <h2 className="le-h2">Projects</h2>
        </div>
        <ol className="le-works">
          {projectEntries.map((project, index) => (
            <li key={project.slug}>
              <span className="le-works-no">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h3>
                  {project.title}, <span>{yearSpan(project.period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '–')}</span>
                </h3>
                <p className="le-label-medium">{project.stack.slice(0, 5).join(', ')}</p>
                <p className="le-label-text">{project.summary}</p>
                {project.links && (
                  <p className="le-links">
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
        <Footer />
      </main>
    </div>
  );
};

// ------------------------------------------------------------------ Room II · Films

const Films: React.FC = () => {
  useLabPage('lab-e', 'Room II: Films | Federico Brancasi');
  return <FilmsScene className="le-films" header={<TopItems />} />;
};

// ------------------------------------------------------------------ Room III · the catalogue

const SECTIONS = ['Experience', 'Projects', 'Education', 'Awards', 'Certifications', 'Skills'] as const;
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];

const CV: React.FC = () => {
  useLabPage('lab-e', 'Room III: CV | Federico Brancasi');
  const anchor = (title: string) => `le-${title.toLowerCase()}`;
  return (
    <div className="le le-page">
      <Top />
      <main className="le-catalogue">
        <aside className="le-catalogue-side">
          <p className="le-kicker">Room III · Catalogue</p>
          <h1 className="le-display le-display--room">Curriculum vitae</h1>
          <p className="le-curator-text le-dim">{PERSONAL_INFO.description}</p>
          <ol className="le-toc">
            {SECTIONS.map((title, index) => (
              <li key={title}>
                <a href={`#${anchor(title)}`}>
                  <span>{ROMAN[index]}</span> {title}
                </a>
              </li>
            ))}
          </ol>
          <p className="le-links le-links--stack">
            <a href="/Federico_Brancasi_Resume_Professional.pdf" target="_blank" rel="noopener noreferrer">
              Catalogue, printed (PDF) ↓
            </a>
            <a href="/Federico_Brancasi_Resume_Standard.pdf" target="_blank" rel="noopener noreferrer">
              Plain text edition (PDF) ↓
            </a>
            <a href={`mailto:${PERSONAL_INFO.email}`}>{PERSONAL_INFO.email}</a>
          </p>
        </aside>
        <div className="le-catalogue-main">
          <section id={anchor('Experience')}>
            <h2 className="le-h2">
              <span>I</span> Experience
            </h2>
            {experienceEntries.map((entry, index) => (
              <article key={entry.company} className="le-entry">
                <p className="le-entry-no">Cat. {index + 1}</p>
                <div>
                  <h3>
                    {entry.role} <span>at {entry.company}</span>
                  </h3>
                  <p className="le-label-medium">
                    {entry.location} · {shortPeriod(entry.period)}
                  </p>
                  {entry.summary.map((line) => (
                    <p key={line} className="le-label-text">
                      {line}
                    </p>
                  ))}
                </div>
              </article>
            ))}
          </section>
          <section id={anchor('Projects')}>
            <h2 className="le-h2">
              <span>II</span> Projects
            </h2>
            {projectEntries.map((project, index) => (
              <article key={project.slug} className="le-entry">
                <p className="le-entry-no">Cat. {experienceEntries.length + index + 1}</p>
                <div>
                  <h3>
                    {project.links?.[0] ? (
                      <a href={project.links[0].url} target="_blank" rel="noopener noreferrer">
                        {project.title}
                      </a>
                    ) : (
                      project.title
                    )}
                  </h3>
                  <p className="le-label-medium">
                    {project.category} · {shortPeriod(project.period)}
                  </p>
                  <p className="le-label-text">{project.summary}</p>
                  <p className="le-label-text le-dim">{project.outcome.join(' ')}</p>
                </div>
              </article>
            ))}
          </section>
          <section id={anchor('Education')}>
            <h2 className="le-h2">
              <span>III</span> Education
            </h2>
            {educationEntries.map((entry) => (
              <article key={`${entry.institution}-${entry.degree}`} className="le-entry le-entry--tight">
                <p className="le-entry-no">{yearSpan(entry.period, '–')}</p>
                <div>
                  <h3>{entry.institution}</h3>
                  <p className="le-label-medium">
                    {entry.degree} · {entry.location}
                  </p>
                </div>
              </article>
            ))}
          </section>
          <section id={anchor('Awards')}>
            <h2 className="le-h2">
              <span>IV</span> Awards
            </h2>
            {achievementHighlights.map((entry) => (
              <article key={entry.title} className="le-entry le-entry--tight">
                <p className="le-entry-no" />
                <div>
                  <h3>
                    {entry.url ? (
                      <a href={entry.url} target="_blank" rel="noopener noreferrer">
                        {entry.title}
                      </a>
                    ) : (
                      entry.title
                    )}
                  </h3>
                  <p className="le-label-text">{entry.description}</p>
                </div>
              </article>
            ))}
          </section>
          <section id={anchor('Certifications')}>
            <h2 className="le-h2">
              <span>V</span> Certifications
            </h2>
            <ul className="le-plain">
              {certificationEntries.map((entry) => (
                <li key={entry.title}>
                  {entry.title} <span className="le-dim">· {entry.issuer}{entry.issued ? `, ${entry.issued}` : ''}</span>
                </li>
              ))}
            </ul>
          </section>
          <section id={anchor('Skills')}>
            <h2 className="le-h2">
              <span>VI</span> Skills
            </h2>
            {resumeSkillGroups.map((group) => (
              <p key={group.title} className="le-label-text">
                <strong>{group.title}.</strong> {group.items.join(', ')}.
              </p>
            ))}
            <p className="le-label-text">
              <strong>Languages.</strong> {languageEntries.map((entry) => `${entry.language} (${entry.level.toLowerCase()})`).join(', ')}.
            </p>
          </section>
          <section className="le-colophon">
            <p className="le-kicker">Colophon</p>
            <p className="le-label-text le-dim">
              Set in Inter. Badges photographed by the author and hung in three.js; films {YEARS[0]}–{YEARS[1]} from his
              shelf. Built with React in Zürich.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

const ExplorationE: React.FC = () => (
  <Routes>
    <Route index element={<Entrance />} />
    <Route path="work" element={<Work />} />
    <Route path="films" element={<Films />} />
    <Route path="cv" element={<CV />} />
  </Routes>
);

export default ExplorationE;
