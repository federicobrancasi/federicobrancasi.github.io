import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { BadgeScene } from '@/components/badges/BadgeScene';
import { HelloIntro } from '@/components/intro/HelloIntro';
import { useHelloIntro } from '@/components/intro/useHelloIntro';
import { FilmsScene } from '@/components/movies/FilmsScene';
import { N as FILM_COUNT } from '@/components/movies/engine/films';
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
import './g.css';

const BASE = '/lab/g';
const DESIGN = { width: 1440, height: 900 };

/** The desk under everything: oak by day, walnut under a lamp at night. */
const Surface: React.FC = () => <div className="lg-surface" aria-hidden="true" />;

const Lamp: React.FC = () => {
  const [theme, setTheme] = useSiteTheme();
  return (
    <button type="button" className="lg-lamp" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      {theme === 'dark' ? 'Open the blinds' : 'Lamp on'}
    </button>
  );
};

/** A strip of masking tape with the pages written on it. */
const Tape: React.FC<{ home?: boolean }> = ({ home }) => (
  <div className="lg-tape">
    {!home && (
      <Link to={BASE} className="lg-tape-home">
        Federico Brancasi
      </Link>
    )}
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
    <Lamp />
  </div>
);

// ------------------------------------------------------------------ the desk

/** The scale that fits the desk's design box in the window. */
function useDeskScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const update = () =>
      setScale(Math.min(window.innerWidth / DESIGN.width, window.innerHeight / DESIGN.height) * 1.02);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return scale;
}

interface DeskObjectProps {
  id: string;
  x: number;
  y: number;
  rotate: number;
  to?: string;
  label?: string;
  scale: number;
  top: string;
  onRaise: (id: string) => void;
  className?: string;
  children: React.ReactNode;
}

/** Something on the desk: it lifts on hover, can be nudged by dragging, and a click (not a drag) opens its page. */
const DeskObject: React.FC<DeskObjectProps> = ({ id, x, y, rotate, to, label, scale, top, onRaise, className, children }) => {
  const navigate = useNavigate();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number; moved: boolean } | null>(null);

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.button !== 0 || event.pointerType === 'touch') return;
    onRaise(id);
    drag.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent) => {
    const state = drag.current;
    if (!state) return;
    const dx = (event.clientX - state.x) / scale;
    const dy = (event.clientY - state.y) / scale;
    if (!state.moved && Math.hypot(dx, dy) > 5) {
      state.moved = true;
      setDragging(true);
    }
    if (state.moved) setOffset({ x: state.ox + dx, y: state.oy + dy });
  };
  const onPointerUp = () => {
    const state = drag.current;
    drag.current = null;
    setDragging(false);
    if (state && !state.moved && to) navigate(to);
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (to && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      navigate(to);
    }
  };

  return (
    <div
      className={`lg-obj ${className ?? ''}`}
      data-link={to ? true : undefined}
      data-dragging={dragging || undefined}
      style={
        {
          left: x,
          top: y,
          zIndex: top === id ? 20 : undefined,
          '--r': `${rotate}deg`,
          '--dx': `${offset.x}px`,
          '--dy': `${offset.y}px`,
        } as React.CSSProperties
      }
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      role={to ? 'link' : undefined}
      tabIndex={to ? 0 : undefined}
      aria-label={label}
      onKeyDown={onKeyDown}
      onClick={(event) => {
        // Touch has no drag: a tap opens the page.
        if (to && (event.nativeEvent as PointerEvent).pointerType === 'touch') navigate(to);
      }}
    >
      {children}
    </div>
  );
};

const Strap: React.FC<{ print: string; length?: number }> = ({ print, length = 220 }) => (
  <span className="lg-strap" style={{ '--print': `url(${print})`, width: length } as React.CSSProperties} />
);

const Home: React.FC = () => {
  useLabPage('lab-g', 'Federico Brancasi');
  const [intro, introDone] = useHelloIntro('hello:lab-g');
  const scale = useDeskScale();
  const time = useZurichTime();
  const [top, setTop] = useState('');
  const raise = useCallback((id: string) => setTop(id), []);
  const common = { scale, top, onRaise: raise };

  return (
    <div className="lg lg-home">
      {intro && <HelloIntro variant="script" onDone={introDone} />}
      <Surface />
      <Tape home />
      <main className="lg-desk" style={{ '--s': scale } as React.CSSProperties}>
        <div className="lg-canvas">
          <div className="lg-ring" style={{ left: 1210, top: 70 }} aria-hidden="true" />

          <DeskObject id="card" x={80} y={110} rotate={-2.5} {...common} className="lg-card-obj">
            <div className="lg-card">
              <p className="lg-card-name">Federico Brancasi</p>
              <p className="lg-card-text">
                Research engineer at Microsoft, Zürich.
                <br />
                AI in VS Code: model routing, evals,
                <br />
                new models in the editor.
                <br />
                Before: ML research at CERN + ETH.
              </p>
            </div>
          </DeskObject>

          <DeskObject id="note" x={150} y={460} rotate={4} {...common}>
            <div className="lg-note">
              <p className="lg-note-head">Zürich, {time}</p>
              <ul>
                {SOCIAL_LINKS.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.url}
                      target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                      rel="noopener noreferrer"
                      onPointerDown={(event) => event.stopPropagation()}
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </DeskObject>

          <DeskObject id="badges" x={600} y={60} rotate={0} to={`${BASE}/work`} label="Work: my badges" {...common} className="lg-badges">
            {badgeEntries.map((badge, index) =>
              badge.artwork.kind === 'photo' ? (
                <span key={badge.id} className={`lg-badge lg-badge--${badge.orientation} lg-badge--${index}`}>
                  {badge.lanyard.print && <Strap print={badge.lanyard.print} />}
                  <img src={badge.artwork.front} alt="" draggable={false} />
                </span>
              ) : null,
            )}
            <span className="lg-tag lg-tag--badges">Work →</span>
          </DeskObject>

          <DeskObject id="dvds" x={1075} y={395} rotate={0} to={`${BASE}/films`} label={`Films: ${FILM_COUNT} on DVD`} {...common} className="lg-dvds">
            {PREVIEW_POSTERS.slice(0, 5).map((src, index) => (
              <span key={src} className="lg-dvd" style={{ '--i': index } as React.CSSProperties}>
                <img src={src} alt="" draggable={false} />
              </span>
            ))}
            <span className="lg-tag lg-tag--dvds">{FILM_COUNT} films →</span>
          </DeskObject>

          <DeskObject id="cv" x={560} y={500} rotate={-5} to={`${BASE}/cv`} label="CV" {...common} className="lg-cv-obj">
            <span className="lg-paper">
              <img src="/resume-preview-professional.png" alt="" draggable={false} />
              <span className="lg-clip" />
            </span>
            <span className="lg-tag lg-tag--cv">CV →</span>
          </DeskObject>

          <DeskObject id="pen" x={330} y={790} rotate={-24} {...common}>
            <span className="lg-pen" aria-hidden="true" />
          </DeskObject>
        </div>
      </main>
      <p className="lg-hint">Drag things around. Click one to open it.</p>
    </div>
  );
};

// ------------------------------------------------------------------ work

const Work: React.FC = () => {
  useLabPage('lab-g', 'Work | Federico Brancasi');
  const [focus, setFocus] = useState<BadgeEntry | null>(null);
  const onFocusChange = useCallback((badge: BadgeEntry) => setFocus(badge), []);
  return (
    <div className="lg lg-work">
      <Surface />
      <Tape />
      <BadgeScene
        layout="scroll"
        overlay="none"
        name={null}
        continueBelow
        logos={false}
        wall={{ dark: 'transparent', light: 'transparent' }}
        onFocusChange={onFocusChange}
      >
        {focus && (
          <div className="lg-label" key={focus.id}>
            <p className="lg-label-org">{focus.org}</p>
            <p>{focus.experience.role}</p>
            <p className="lg-label-dim">
              {focus.experience.location.split(',')[0]} · {shortPeriod(focus.experience.period)}
            </p>
          </div>
        )}
      </BadgeScene>
      <main className="lg-notes">
        <h1 className="lg-hand">Where I've worked</h1>
        <div className="lg-notes-grid">
          {experienceEntries.map((entry, index) => (
            <article key={entry.company} className="lg-paper-note" style={{ '--r': `${[-1.2, 0.8, -0.6, 1.1][index % 4]}deg` } as React.CSSProperties}>
              <p className="lg-paper-meta">{yearSpan(entry.period, '–')}</p>
              <h2>{entry.company}</h2>
              <p className="lg-paper-role">
                {entry.role}, {entry.location.split(',')[0]}
              </p>
              {entry.summary.map((line) => (
                <p key={line}>{line}</p>
              ))}
              {projectsFor(entry.company).length > 0 && (
                <p className="lg-paper-meta">See: {projectsFor(entry.company).map((project) => project.title).join(', ')}</p>
              )}
            </article>
          ))}
        </div>
        <h2 className="lg-hand">Things I've made</h2>
        <div className="lg-notes-grid lg-notes-grid--cards">
          {projectEntries.map((project, index) => (
            <article key={project.slug} className="lg-index-card" style={{ '--r': `${[0.9, -1, 0.5, -0.7, 1.2][index % 5]}deg` } as React.CSSProperties}>
              <p className="lg-paper-meta">{project.category}</p>
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              {project.links && (
                <p className="lg-links">
                  {project.links.map((link) => (
                    <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                      {link.label} ↗
                    </a>
                  ))}
                </p>
              )}
            </article>
          ))}
        </div>
      </main>
    </div>
  );
};

// ------------------------------------------------------------------ films

const Films: React.FC = () => {
  useLabPage('lab-g', 'Films | Federico Brancasi');
  return <FilmsScene className="lg-films" header={<Tape />} />;
};

// ------------------------------------------------------------------ cv

const CV: React.FC = () => {
  useLabPage('lab-g', 'CV | Federico Brancasi');
  return (
    <div className="lg lg-cv">
      <Surface />
      <Tape />
      <main className="lg-sheet-wrap">
        <div className="lg-tabs">
          <a href="/Federico_Brancasi_Resume_Professional.pdf" target="_blank" rel="noopener noreferrer">
            PDF
          </a>
          <a href="/Federico_Brancasi_Resume_Standard.pdf" target="_blank" rel="noopener noreferrer">
            Plain PDF
          </a>
          <a href={`mailto:${PERSONAL_INFO.email}`}>Email</a>
        </div>
        <article className="lg-sheet">
          <header className="lg-sheet-head">
            <h1>Federico Brancasi</h1>
            <p>
              Research Engineer · Zürich · <a href={`mailto:${PERSONAL_INFO.email}`}>{PERSONAL_INFO.email}</a>
            </p>
          </header>
          <p className="lg-sheet-lede">{PERSONAL_INFO.description}</p>

          <h2>Experience</h2>
          {experienceEntries.map((entry) => (
            <section key={entry.company} className="lg-sheet-entry">
              <p className="lg-sheet-date">{shortPeriod(entry.period)}</p>
              <div>
                <h3>
                  {entry.role}, {entry.company}
                </h3>
                <p className="lg-sheet-dim">{entry.location}</p>
                <ul>
                  {entry.summary.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </section>
          ))}

          <h2>Projects</h2>
          {projectEntries.map((project) => (
            <section key={project.slug} className="lg-sheet-entry">
              <p className="lg-sheet-date">{shortPeriod(project.period)}</p>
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
                <p>{project.summary}</p>
              </div>
            </section>
          ))}

          <h2>Education</h2>
          {educationEntries.map((entry) => (
            <section key={`${entry.institution}-${entry.degree}`} className="lg-sheet-entry lg-sheet-entry--tight">
              <p className="lg-sheet-date">{yearSpan(entry.period, '–')}</p>
              <div>
                <h3>{entry.institution}</h3>
                <p className="lg-sheet-dim">{entry.degree}</p>
              </div>
            </section>
          ))}

          <h2>Awards</h2>
          <ul>
            {achievementHighlights.map((entry) => (
              <li key={entry.title}>
                <strong>{entry.title}.</strong> {entry.description}
              </li>
            ))}
          </ul>

          <h2>Certifications</h2>
          <ul>
            {certificationEntries.map((entry) => (
              <li key={entry.title}>
                {entry.title} <span className="lg-sheet-dim">({entry.issuer}{entry.issued ? `, ${entry.issued}` : ''})</span>
              </li>
            ))}
          </ul>

          <h2>Skills</h2>
          {resumeSkillGroups.map((group) => (
            <p key={group.title}>
              <strong>{group.title}:</strong> {group.items.join(', ')}
            </p>
          ))}
          <p>
            <strong>Languages:</strong> {languageEntries.map((entry) => `${entry.language} (${entry.level})`).join(', ')}
          </p>
        </article>
      </main>
    </div>
  );
};

const ExplorationG: React.FC = () => (
  <Routes>
    <Route index element={<Home />} />
    <Route path="work" element={<Work />} />
    <Route path="films" element={<Films />} />
    <Route path="cv" element={<CV />} />
  </Routes>
);

export default ExplorationG;
