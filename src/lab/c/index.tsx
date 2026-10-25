import React, { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { BadgeScene } from '@/components/badges/BadgeScene';
import { HelloIntro } from '@/components/intro/HelloIntro';
import { useHelloIntro } from '@/components/intro/useHelloIntro';
import { FilmsScene } from '@/components/movies/FilmsScene';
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
import { logoFor, projectsFor, shortPeriod, useLabPage, yearSpan } from '../shared';
import '../lab.css';
import './c.css';

const BASE = '/lab/c';

const ThemeSwitch: React.FC = () => {
  const [theme, setTheme] = useSiteTheme();
  return (
    <div className="lc-mode" role="group" aria-label="Color mode">
      {(['dark', 'light'] as const).map((mode, index) => (
        <React.Fragment key={mode}>
          {index > 0 && <span aria-hidden="true">/</span>}
          <button type="button" aria-pressed={theme === mode} onClick={() => setTheme(mode)}>
            {mode === 'dark' ? 'Night' : 'Day'}
          </button>
        </React.Fragment>
      ))}
    </div>
  );
};

/** Name (left), the pages in italics, Night / Day. */
const HeaderItems: React.FC<{ brand?: boolean }> = ({ brand = true }) => (
  <>
    {brand ? (
      <Link to={BASE} className="lc-brand">
        Federico Brancasi
      </Link>
    ) : (
      <span className="lc-brand lc-brand--quiet">Zürich</span>
    )}
    <nav className="lc-nav" aria-label="Pages">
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

// ------------------------------------------------------------------ home: the badge wall, with the roles behind it

/** A role's story, opened by touching its badge. */
const RolePanel: React.FC<{ index: number; onChange: (index: number) => void; onClose: () => void }> = ({
  index,
  onChange,
  onClose,
}) => {
  const badge = badgeEntries[index];
  const entry = badge.experience;
  const projects = projectsFor(entry.company);
  const previous = badgeEntries[(index + badgeEntries.length - 1) % badgeEntries.length];
  const next = badgeEntries[(index + 1) % badgeEntries.length];

  return (
    <motion.aside
      className="lc-panel"
      aria-label={`${badge.org}: ${entry.role}`}
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ duration: 0.55, ease: [0.7, 0, 0.2, 1] }}
    >
      <div className="lc-panel-head">
        <p className="lc-meta">
          {badge.code} · {badge.title}
        </p>
        <button type="button" className="lc-close" onClick={onClose} aria-label="Close">
          Close
        </button>
      </div>
      <motion.div
        key={badge.id}
        className="lc-panel-body"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1 }}
      >
        <div className="lc-panel-org">
          <img src={badge.backdrop.logo} alt="" className="lc-logo" />
          <span>{badge.org}</span>
        </div>
        <h2 className="lc-panel-role">{entry.role}</h2>
        <p className="lc-meta">
          {entry.location} · {shortPeriod(entry.period)}
        </p>
        {entry.summary.map((line) => (
          <p key={line} className="lc-text">
            {line}
          </p>
        ))}
        {entry.company === 'Microsoft' && (
          <div className="lc-panel-section">
            <p className="lc-meta">Shipped in</p>
            <p className="lc-links">
              {vscodeReleaseLinks.map((link) => (
                <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.label} ↗
                </a>
              ))}
            </p>
          </div>
        )}
        {projects.length > 0 && (
          <div className="lc-panel-section">
            <p className="lc-meta">Projects</p>
            {projects.map((project) => (
              <div key={project.slug} className="lc-panel-project">
                <h3>{project.title}</h3>
                <p className="lc-text">{project.summary}</p>
                {project.links && (
                  <p className="lc-links">
                    {project.links.map((link) => (
                      <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                        {link.label} ↗
                      </a>
                    ))}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </motion.div>
      <div className="lc-panel-foot">
        <button type="button" onClick={() => onChange(badgeEntries.indexOf(previous))}>
          ← {previous.org}
        </button>
        <button type="button" onClick={() => onChange(badgeEntries.indexOf(next))}>
          {next.org} →
        </button>
      </div>
    </motion.aside>
  );
};

/** The home page and /work are the same stage, so the wall stays up between them; /work opens Microsoft's story. */
const Stage: React.FC = () => {
  const work = useLocation().pathname.endsWith('/work');
  useLabPage('lab-c', work ? 'Work | Federico Brancasi' : 'Federico Brancasi');
  const [intro, introDone] = useHelloIntro('hello:lab-c');
  const [open, setOpen] = useState<number | null>(work ? 0 : null);
  const onTouch = useCallback((_badge: BadgeEntry, index: number) => setOpen(index), []);

  useEffect(() => {
    if (work) {
      setOpen((current) => current ?? 0);
    }
  }, [work]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <main className="lc lc-stage" data-panel={open !== null || undefined}>
      {intro && !work && <HelloIntro variant="curtain" onDone={introDone} />}
      <BadgeScene layout="all" overlay="none" name="Federico Brancasi" onTouch={onTouch} />
      <div className="lc-bar lc-bar--top">
        <HeaderItems brand={false} />
      </div>
      <div className="lc-bar lc-bar--bottom">
        <p className="lc-meta lc-credits">
          {badgeEntries.map((badge, index) => (
            <React.Fragment key={badge.id}>
              {index > 0 && <span aria-hidden="true"> · </span>}
              <button type="button" onClick={() => setOpen(index)}>
                {badge.org}
              </button>
            </React.Fragment>
          ))}
        </p>
        <p className="lc-hint">Research engineer, Zürich. Touch a badge for its story.</p>
      </div>
      <AnimatePresence>
        {open !== null && <RolePanel index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </main>
  );
};

// ------------------------------------------------------------------ films

const Films: React.FC = () => {
  useLabPage('lab-c', 'Films | Federico Brancasi');
  return <FilmsScene className="lc-films" header={<HeaderItems />} />;
};

// ------------------------------------------------------------------ cv

const Monogram: React.FC<{ name: string }> = ({ name }) => (
  <span className="lc-monogram" aria-hidden="true">
    {name
      .split(' ')
      .filter((word) => /^[A-Z]/.test(word))
      .map((word) => word[0])
      .join('')
      .slice(0, 2)}
  </span>
);

const CV: React.FC = () => {
  useLabPage('lab-c', 'CV | Federico Brancasi');
  return (
    <div className="lc lc-cv">
      <div className="lab-grain" />
      <header className="lc-top">
        <HeaderItems />
      </header>
      <div className="lc-cv-grid">
        <aside className="lc-cv-side">
          <p className="lc-meta">Curriculum vitae</p>
          <h1 className="lc-cv-name">
            Federico
            <br />
            <em>Brancasi</em>
          </h1>
          <p className="lc-text">{PERSONAL_INFO.description}</p>
          <div className="lc-cv-buttons">
            <a className="lc-button" href="/Federico_Brancasi_Resume_Professional.pdf" target="_blank" rel="noopener noreferrer">
              Download PDF
            </a>
            <a className="lc-button lc-button--line" href="/Federico_Brancasi_Resume_Standard.pdf" target="_blank" rel="noopener noreferrer">
              Plain version
            </a>
          </div>
          <ul className="lc-cv-contacts">
            {SOCIAL_LINKS.map((link) => (
              <li key={link.name}>
                <span className="lc-meta">{link.name}</span>
                <a href={link.url} target={link.url.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
                  {link.url.replace(/^(mailto:|https?:\/\/)/, '')}
                </a>
              </li>
            ))}
          </ul>
          <p className="lc-meta lc-cv-languages">
            {languageEntries.map((entry) => `${entry.language} ${entry.level === 'Professional working proficiency' ? 'C1' : entry.level}`).join(' · ')}
          </p>
        </aside>

        <main className="lc-cv-main">
          <section>
            <h2 className="lc-h2">Experience</h2>
            <ol className="lc-timeline">
              {experienceEntries.map((entry) => {
                const logo = logoFor(entry.company);
                return (
                  <li key={entry.company}>
                    <div className="lc-timeline-mark">
                      {logo ? <img src={logo} alt="" className="lc-logo" /> : <Monogram name={entry.company} />}
                    </div>
                    <div>
                      <p className="lc-meta">
                        {yearSpan(entry.period, '–')} · {entry.location}
                      </p>
                      <h3 className="lc-role">
                        {entry.role} <em>at {entry.company}</em>
                      </h3>
                      {entry.summary.map((line) => (
                        <p key={line} className="lc-text">
                          {line}
                        </p>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          <section>
            <h2 className="lc-h2">Selected works</h2>
            <ol className="lc-credits-list">
              {projectEntries.map((project) => (
                <li key={project.slug}>
                  <span className="lc-meta">{yearSpan(project.period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '–')}</span>
                  <a href={project.links?.[0]?.url} target="_blank" rel="noopener noreferrer">
                    {project.title}
                  </a>
                  <span className="lc-leader" aria-hidden="true" />
                  <span className="lc-meta">{project.category}</span>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2 className="lc-h2">Education</h2>
            <ol className="lc-credits-list">
              {educationEntries.map((entry) => (
                <li key={`${entry.institution}-${entry.degree}`}>
                  <span className="lc-meta">{yearSpan(entry.period, '–')}</span>
                  <span>{entry.institution}</span>
                  <span className="lc-leader" aria-hidden="true" />
                  <span className="lc-meta">{entry.degree.replace(' in Computer Science', '')}</span>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2 className="lc-h2">Awards</h2>
            <div className="lc-awards">
              {achievementHighlights.map((entry) => (
                <a key={entry.title} href={entry.url} target="_blank" rel="noopener noreferrer" className="lc-award">
                  <h3>{entry.title}</h3>
                  <p className="lc-text">{entry.description}</p>
                </a>
              ))}
            </div>
          </section>

          <section>
            <h2 className="lc-h2">Certifications &amp; skills</h2>
            <p className="lc-text lc-text--wide">
              {certificationEntries.map((entry) => entry.title).join(' · ')}
            </p>
            {resumeSkillGroups.map((group) => (
              <p key={group.title} className="lc-text lc-text--wide">
                <span className="lc-meta">{group.title}</span> {group.items.join(', ')}
              </p>
            ))}
          </section>
        </main>
      </div>
    </div>
  );
};

const ExplorationC: React.FC = () => (
  <Routes>
    <Route index element={<Stage />} />
    <Route path="work" element={<Stage />} />
    <Route path="films" element={<Films />} />
    <Route path="cv" element={<CV />} />
  </Routes>
);

export default ExplorationC;
