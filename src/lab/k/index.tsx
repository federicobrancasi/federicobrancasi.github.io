import React, { useState } from 'react';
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
import { PREVIEW_POSTERS, shortPeriod, useLabPage, useZurichTime, yearSpan } from '../shared';
import '../lab.css';
import './k.css';

const BASE = '/lab/k';
const pad = (value: number) => String(value).padStart(2, '0');
const up = (text: string) => text.toUpperCase();

const ThemeSwitch: React.FC = () => {
  const [theme, setTheme] = useSiteTheme();
  return (
    <div className="nk-mode" role="group" aria-label="Color mode">
      {(['dark', 'light'] as const).map((mode, index) => (
        <React.Fragment key={mode}>
          {index > 0 && <span aria-hidden="true">/</span>}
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

const HeaderItems: React.FC = () => (
  <>
    <Link to={BASE} className="nk-brand">
      F. BRANCASI
    </Link>
    <nav className="nk-nav" aria-label="Pages">
      {NAV.map(([path, label], index) => (
        <NavLink key={path} to={`${BASE}/${path}`} className={({ isActive }) => (isActive ? 'is-active' : undefined)}>
          {pad(index + 1)} {label}
        </NavLink>
      ))}
    </nav>
    <ThemeSwitch />
  </>
);

const Header: React.FC = () => (
  <header className="nk-top">
    <HeaderItems />
  </header>
);

const Contacts: React.FC = () => (
  <ul className="nk-contacts">
    {SOCIAL_LINKS.map((link) => (
      <li key={link.name}>
        <a href={link.url} target={link.url.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
          {up(link.name)} ↗
        </a>
      </li>
    ))}
  </ul>
);

/** A picture in a thin box with crosshairs at its corners. */
const Plate: React.FC<{ children: React.ReactNode; caption?: string }> = ({ children, caption }) => (
  <figure className="nk-plate">
    <span className="nk-plate-mark nk-plate-mark--tl" />
    <span className="nk-plate-mark nk-plate-mark--tr" />
    <span className="nk-plate-mark nk-plate-mark--bl" />
    <span className="nk-plate-mark nk-plate-mark--br" />
    <div className="nk-plate-body">{children}</div>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
);

// ------------------------------------------------------------------ index

const ROWS = [
  { to: 'work', label: 'WORK', value: pad(badgeEntries.length), unit: 'BADGES', caption: 'FIG. 01 · MSFT / CERN / ETH' },
  { to: 'films', label: 'FILMS', value: String(FILM_COUNT), unit: 'ON DVD', caption: `FIG. 02 · ${YEARS[0]} — ${YEARS[1]}` },
  { to: 'cv', label: 'CV', value: 'A4', unit: 'PDF', caption: 'FIG. 03 · CURRICULUM VITAE' },
] as const;

const Preview: React.FC<{ row: (typeof ROWS)[number]['to'] | null }> = ({ row }) => {
  if (row === 'work') {
    return (
      <div className="nk-preview nk-preview--badges">
        {badgeEntries.map((badge) =>
          badge.artwork.kind === 'photo' ? (
            <img key={badge.id} src={badge.artwork.front} alt="" data-wide={badge.orientation === 'landscape' || undefined} />
          ) : null,
        )}
      </div>
    );
  }
  if (row === 'films') {
    return (
      <div className="nk-preview nk-preview--films">
        {PREVIEW_POSTERS.slice(0, 6).map((src) => (
          <img key={src} src={src} alt="" />
        ))}
      </div>
    );
  }
  if (row === 'cv') {
    return (
      <div className="nk-preview">
        <img src="/resume-preview-professional.png" alt="" className="nk-preview-page" />
      </div>
    );
  }
  return (
    <div className="nk-preview nk-preview--empty">
      <span>HOVER AN ENTRY</span>
    </div>
  );
};

const Index: React.FC = () => {
  useLabPage('lab-k', 'Federico Brancasi');
  const [intro, introDone] = useHelloIntro('hello:lab-k');
  const [hover, setHover] = useState<(typeof ROWS)[number]['to'] | null>(null);
  const time = useZurichTime();
  const caption = ROWS.find((row) => row.to === hover)?.caption ?? 'FIG. 00 · INDEX';

  return (
    <div className="nk nk-page nk-index">
      {intro && <HelloIntro variant="typed" meta="F. BRANCASI · ZÜRICH" onDone={introDone} />}
      <Header />
      <main className="nk-index-main">
        <section className="nk-index-left">
          <dl className="nk-spec">
            <dt>NAME</dt>
            <dd>FEDERICO BRANCASI</dd>
            <dt>ROLE</dt>
            <dd>RESEARCH ENGINEER</dd>
            <dt>ORG</dt>
            <dd>MICROSOFT — AI IN VS CODE</dd>
            <dt>PREV</dt>
            <dd>CERN, ETH ZÜRICH</dd>
            <dt>LOC</dt>
            <dd>ZÜRICH, CH · {time}</dd>
          </dl>
          <ol className="nk-rows" onPointerLeave={() => setHover(null)}>
            {ROWS.map((row, index) => (
              <li key={row.to}>
                <Link
                  to={`${BASE}/${row.to}`}
                  className="nk-row"
                  onPointerEnter={() => setHover(row.to)}
                  onFocus={() => setHover(row.to)}
                  onBlur={() => setHover(null)}
                  data-active={hover === row.to || undefined}
                >
                  <span className="nk-row-no">{pad(index + 1)}</span>
                  <span className="nk-row-label">{row.label}</span>
                  <span className="nk-leader" aria-hidden="true" />
                  <span className="nk-row-value">{row.value}</span>
                  <span className="nk-row-unit">{row.unit}</span>
                </Link>
              </li>
            ))}
          </ol>
          <Contacts />
        </section>
        <section className="nk-index-right" aria-hidden="true">
          <Plate caption={caption}>
            <Preview row={hover} />
          </Plate>
        </section>
      </main>
    </div>
  );
};

// ------------------------------------------------------------------ work

const Work: React.FC = () => {
  useLabPage('lab-k', 'Work | Federico Brancasi');
  return (
    <div className="nk nk-work">
      <BadgeScene
        layout="scroll"
        overlay="technical"
        themeSwitch={false}
        name={null}
        continueBelow
        logos={false}
        wall={{ dark: '#000000', light: '#ffffff' }}
      >
        <div className="nk-wall-nav">
          <HeaderItems />
        </div>
      </BadgeScene>
      <main className="nk-page nk-sheet">
        <header className="nk-sheet-head">
          <p className="nk-dim">FIG. 01 / WORK</p>
          <h1 className="nk-h1">ROLES &amp; PROJECTS</h1>
        </header>
        <table className="nk-table">
          <thead>
            <tr>
              <th>NO.</th>
              <th>PERIOD</th>
              <th>ORGANIZATION / ROLE</th>
              <th>NOTES</th>
            </tr>
          </thead>
          <tbody>
            {experienceEntries.map((entry, index) => (
              <tr key={entry.company}>
                <td>1.{index + 1}</td>
                <td className="nk-nowrap">{yearSpan(entry.period, '—')}</td>
                <td>
                  <p className="nk-strong">{up(entry.company)}</p>
                  <p className="nk-dim">
                    {up(entry.role)} · {up(entry.location.split(',')[0])}
                  </p>
                </td>
                <td className="nk-notes">
                  {entry.summary.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <table className="nk-table">
          <thead>
            <tr>
              <th>NO.</th>
              <th>PERIOD</th>
              <th>PROJECT</th>
              <th>NOTES</th>
            </tr>
          </thead>
          <tbody>
            {projectEntries.map((project, index) => (
              <tr key={project.slug}>
                <td>P.{pad(index + 1)}</td>
                <td className="nk-nowrap">{yearSpan(project.period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '—')}</td>
                <td>
                  <p className="nk-strong">{up(project.title)}</p>
                  <p className="nk-dim">{up(project.category)}</p>
                </td>
                <td className="nk-notes">
                  <p>{project.summary}</p>
                  {project.links && (
                    <p className="nk-links">
                      {project.links.map((link) => (
                        <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                          {up(link.label)} ↗
                        </a>
                      ))}
                    </p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <footer className="nk-foot">
          <Contacts />
        </footer>
      </main>
    </div>
  );
};

// ------------------------------------------------------------------ films

const Films: React.FC = () => {
  useLabPage('lab-k', 'Films | Federico Brancasi');
  return <FilmsScene className="nk-films" header={<HeaderItems />} />;
};

// ------------------------------------------------------------------ cv

const Block: React.FC<{ no: number; title: string; children: React.ReactNode }> = ({ no, title, children }) => (
  <section className="nk-block">
    <h2 className="nk-block-title">
      <span>§{pad(no)}</span> {title}
    </h2>
    <div>{children}</div>
  </section>
);

const CV: React.FC = () => {
  useLabPage('lab-k', 'CV | Federico Brancasi');
  return (
    <div className="nk nk-page">
      <Header />
      <main className="nk-sheet nk-cv">
        <header className="nk-sheet-head nk-cv-head">
          <div>
            <p className="nk-dim">FIG. 03 / CURRICULUM VITAE</p>
            <h1 className="nk-h1">FEDERICO BRANCASI</h1>
            <p className="nk-cv-lede">{PERSONAL_INFO.description}</p>
          </div>
          <ul className="nk-downloads">
            <li>
              <a href="/Federico_Brancasi_Resume_Professional.pdf" target="_blank" rel="noopener noreferrer">
                ↓ PDF
              </a>
            </li>
            <li>
              <a href="/Federico_Brancasi_Resume_Standard.pdf" target="_blank" rel="noopener noreferrer">
                ↓ PLAIN PDF
              </a>
            </li>
            <li>
              <a href={`mailto:${PERSONAL_INFO.email}`}>@ {up(PERSONAL_INFO.email)}</a>
            </li>
          </ul>
        </header>

        <Block no={1} title="EXPERIENCE">
          {experienceEntries.map((entry) => (
            <article key={entry.company} className="nk-cv-entry">
              <p className="nk-dim nk-nowrap">{up(shortPeriod(entry.period))}</p>
              <div>
                <p className="nk-strong">
                  {up(entry.role)} — {up(entry.company)}
                </p>
                <p className="nk-dim">{up(entry.location)}</p>
                <ul className="nk-bullets">
                  {entry.summary.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </Block>

        <Block no={2} title="EDUCATION">
          {educationEntries.map((entry) => (
            <article key={`${entry.institution}-${entry.degree}`} className="nk-cv-entry">
              <p className="nk-dim nk-nowrap">{yearSpan(entry.period, '—')}</p>
              <div>
                <p className="nk-strong">{up(entry.institution)}</p>
                <p className="nk-dim">{up(entry.degree)}</p>
              </div>
            </article>
          ))}
        </Block>

        <Block no={3} title="PROJECTS">
          {projectEntries.map((project) => (
            <article key={project.slug} className="nk-cv-entry">
              <p className="nk-dim nk-nowrap">{yearSpan(project.period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '—')}</p>
              <div>
                <p className="nk-strong">
                  {project.links?.[0] ? (
                    <a href={project.links[0].url} target="_blank" rel="noopener noreferrer">
                      {up(project.title)} ↗
                    </a>
                  ) : (
                    up(project.title)
                  )}
                </p>
                <p className="nk-text">{project.summary}</p>
              </div>
            </article>
          ))}
        </Block>

        <Block no={4} title="AWARDS">
          {achievementHighlights.map((entry) => (
            <article key={entry.title} className="nk-cv-entry">
              <p className="nk-dim" />
              <div>
                <p className="nk-strong">{up(entry.title)}</p>
                <p className="nk-text">{entry.description}</p>
              </div>
            </article>
          ))}
        </Block>

        <Block no={5} title="CERTIFICATIONS">
          {certificationEntries.map((entry) => (
            <article key={entry.title} className="nk-cv-entry nk-cv-entry--line">
              <p className="nk-dim nk-nowrap">{entry.issued?.match(/\d{4}/)?.[0] ?? '—'}</p>
              <p>
                {up(entry.title)} <span className="nk-dim">· {up(entry.issuer)}</span>
              </p>
            </article>
          ))}
        </Block>

        <Block no={6} title="SKILLS">
          {resumeSkillGroups.map((group) => (
            <article key={group.title} className="nk-cv-entry">
              <p className="nk-dim">{up(group.title)}</p>
              <p className="nk-text">{group.items.join(' / ')}</p>
            </article>
          ))}
          <article className="nk-cv-entry">
            <p className="nk-dim">LANGUAGES</p>
            <p className="nk-text">{languageEntries.map((entry) => `${entry.language} (${entry.level})`).join(' / ')}</p>
          </article>
        </Block>

        <footer className="nk-foot">
          <Contacts />
        </footer>
      </main>
    </div>
  );
};

const ExplorationK: React.FC = () => (
  <Routes>
    <Route index element={<Index />} />
    <Route path="work" element={<Work />} />
    <Route path="films" element={<Films />} />
    <Route path="cv" element={<CV />} />
  </Routes>
);

export default ExplorationK;
