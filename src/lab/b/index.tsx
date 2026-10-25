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
import './b.css';

const BASE = '/lab/b';
const PAGES = [
  { path: '', no: '01', label: 'INDEX' },
  { path: 'work', no: '02', label: 'WORK' },
  { path: 'films', no: '03', label: 'FILMS' },
  { path: 'cv', no: '04', label: 'CV' },
] as const;

const pad = (value: number) => String(value).padStart(2, '0');
const upper = (text: string) => text.toUpperCase();

/** The four sheets, as tabs of a drawing set. */
const SheetNav: React.FC = () => (
  <nav className="lb-nav" aria-label="Pages">
    {PAGES.map((page) => (
      <NavLink
        key={page.no}
        end
        to={page.path ? `${BASE}/${page.path}` : BASE}
        className={({ isActive }) => (isActive ? 'is-active' : undefined)}
      >
        <span className="lb-nav-no">{page.no}</span>
        <span className="lb-nav-label">{page.label}</span>
      </NavLink>
    ))}
  </nav>
);

/** DARK · LIGHT, as on the badge wall's overlay. */
const ThemeSwitch: React.FC = () => {
  const [theme, setTheme] = useSiteTheme();
  return (
    <div className="lb-mode" role="group" aria-label="Color mode">
      {(['dark', 'light'] as const).map((mode, index) => (
        <React.Fragment key={mode}>
          {index > 0 && <span aria-hidden="true">·</span>}
          <button type="button" aria-pressed={theme === mode} onClick={() => setTheme(mode)}>
            {upper(mode)}
          </button>
        </React.Fragment>
      ))}
    </div>
  );
};

/** The drawing's border: hairline frame, crosshairs, ruler ticks along the top and left. */
const Frame: React.FC = () => (
  <div className="lb-frame" aria-hidden="true">
    <span className="lb-cross lb-cross--tl" />
    <span className="lb-cross lb-cross--tr" />
    <span className="lb-cross lb-cross--bl" />
    <span className="lb-cross lb-cross--br" />
    <span className="lb-ruler lb-ruler--top" />
    <span className="lb-ruler lb-ruler--left" />
  </div>
);

const TopItems: React.FC<{ sheet: string }> = ({ sheet }) => (
  <>
    <Link to={BASE} className="lb-id">
      <span className="lb-strong">F. BRANCASI</span>
      <span className="lb-dim">{sheet}</span>
    </Link>
    <SheetNav />
    <div className="lb-top-right">
      <ThemeSwitch />
    </div>
  </>
);

const Top: React.FC<{ sheet: string }> = ({ sheet }) => (
  <header className="lb-top">
    <TopItems sheet={sheet} />
  </header>
);

const Contacts: React.FC = () => (
  <ul className="lb-contacts">
    {SOCIAL_LINKS.map((link) => (
      <li key={link.name}>
        <a href={link.url} target={link.url.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
          [{upper(link.name)}]
        </a>
      </li>
    ))}
  </ul>
);

/** The engineering title block, bottom right of every sheet. */
const TitleBlock: React.FC<{ sheet: number; title: string }> = ({ sheet, title }) => (
  <table className="lb-titleblock">
    <tbody>
      <tr>
        <th>DRAWN</th>
        <td>F. BRANCASI</td>
        <th>SCALE</th>
        <td>1:1</td>
      </tr>
      <tr>
        <th>TITLE</th>
        <td>{title}</td>
        <th>SHEET</th>
        <td>
          {pad(sheet)} / {pad(PAGES.length)}
        </td>
      </tr>
      <tr>
        <th>SITE</th>
        <td>BRANCA.SI</td>
        <th>REV</th>
        <td>B</td>
      </tr>
    </tbody>
  </table>
);

// ------------------------------------------------------------------ index

const FigWork: React.FC = () => (
  <div className="lb-fig-art lb-fig-badges">
    {badgeEntries.map((badge, index) => (
      <figure
        key={badge.id}
        className={`lb-fig-badge lb-fig-badge--${badge.orientation}`}
        style={{ '--i': index } as React.CSSProperties}
      >
        {badge.artwork.kind === 'photo' && <img src={badge.artwork.front} alt="" />}
        <figcaption>{badge.code}</figcaption>
      </figure>
    ))}
  </div>
);

const FigFilms: React.FC = () => (
  <div className="lb-fig-art lb-fig-films">
    <div className="lb-fig-films-row">
      {PREVIEW_POSTERS.slice(0, 7).map((src, index) => (
        <img key={src} src={src} alt="" style={{ '--i': index } as React.CSSProperties} />
      ))}
    </div>
    <span className="lb-dimension lb-dimension--h">
      <span>×{FILM_COUNT}</span>
    </span>
  </div>
);

const FigCV: React.FC = () => (
  <div className="lb-fig-art lb-fig-cv">
    <div className="lb-fig-cv-page">
      <span className="lb-dimension lb-dimension--h">
        <span>210</span>
      </span>
      <span className="lb-dimension lb-dimension--v">
        <span>297</span>
      </span>
      <img src="/resume-preview-professional.png" alt="" />
    </div>
  </div>
);

const FIGURES = [
  { to: 'work', fig: 'FIG. 01', title: 'WORK', note: `${badgeEntries.length} BADGES · 2025 — NOW`, art: <FigWork /> },
  { to: 'films', fig: 'FIG. 02', title: 'FILMS', note: `${FILM_COUNT} UNITS · ${YEARS[0]} — ${YEARS[1]}`, art: <FigFilms /> },
  { to: 'cv', fig: 'FIG. 03', title: 'CV', note: 'A4 · PDF · HTML', art: <FigCV /> },
];

const Index: React.FC = () => {
  useLabPage('lab-b', 'Federico Brancasi');
  const [intro, introDone] = useHelloIntro('hello:lab-b');
  const time = useZurichTime();
  return (
    <div className="lb lb-sheet lb-index">
      {intro && <HelloIntro variant="typed" onDone={introDone} />}
      <Frame />
      <Top sheet="SHEET 01 / INDEX" />
      <main className="lb-index-main">
        <section className="lb-index-head">
          <h1 className="lb-name">
            Federico
            <br />
            Brancasi
          </h1>
          <dl className="lb-spec">
            <dt>ROLE</dt>
            <dd>RESEARCH ENGINEER</dd>
            <dt>ORG</dt>
            <dd>MICROSOFT / AI IN VS CODE</dd>
            <dt>PREV</dt>
            <dd>CERN · ETH ZÜRICH</dd>
            <dt>LOC</dt>
            <dd>ZÜRICH, CH · 47.3769° N 8.5417° E</dd>
            <dt>TIME</dt>
            <dd>{time} CET</dd>
          </dl>
        </section>
        <ol className="lb-figures">
          {FIGURES.map((figure) => (
            <li key={figure.to}>
              <Link to={`${BASE}/${figure.to}`} className="lb-figure">
                <span className="lb-figure-head">
                  <span className="lb-strong">
                    {figure.fig} — {figure.title}
                  </span>
                  <span className="lb-arrow" aria-hidden="true">
                    →
                  </span>
                </span>
                {figure.art}
                <span className="lb-figure-foot">{figure.note}</span>
              </Link>
            </li>
          ))}
        </ol>
      </main>
      <footer className="lb-foot">
        <Contacts />
        <TitleBlock sheet={1} title="INDEX" />
      </footer>
    </div>
  );
};

// ------------------------------------------------------------------ work

const Work: React.FC = () => {
  useLabPage('lab-b', 'Work | Federico Brancasi');
  return (
    <main className="lb lb-work">
      <BadgeScene layout="scroll" overlay="technical" name={null}>
        <div className="lb-work-nav">
          <SheetNav />
        </div>
      </BadgeScene>
    </main>
  );
};

// ------------------------------------------------------------------ films

const Films: React.FC = () => {
  useLabPage('lab-b', 'Films | Federico Brancasi');
  return <FilmsScene className="lb-films" header={<TopItems sheet="SHEET 03 / FILMS" />} />;
};

// ------------------------------------------------------------------ cv

const LEVELS: Record<string, number> = { Native: 5, 'Professional working proficiency': 4, B1: 3, A1: 1 };

const Section: React.FC<{ no: number; title: string; children: React.ReactNode }> = ({ no, title, children }) => (
  <section className="lb-section">
    <h2 className="lb-section-title">
      <span className="lb-accent">§{pad(no)}</span> {title}
    </h2>
    {children}
  </section>
);

const CV: React.FC = () => {
  useLabPage('lab-b', 'CV | Federico Brancasi');
  const [open, setOpen] = useState<string | null>(experienceEntries[0].company);

  return (
    <div className="lb lb-sheet lb-cv">
      <Frame />
      <Top sheet="SHEET 04 / CV" />
      <main className="lb-cv-main">
        <header className="lb-cv-head">
          <div>
            <p className="lb-dim">DOC. FB-CV-2026 · REV B</p>
            <h1 className="lb-name lb-name--cv">Curriculum vitae</h1>
            <p className="lb-cv-who">{PERSONAL_INFO.name} — RESEARCH ENGINEER, ZÜRICH</p>
          </div>
          <div className="lb-downloads">
            <a href="/Federico_Brancasi_Resume_Professional.pdf" target="_blank" rel="noopener noreferrer">
              <span className="lb-accent">↓</span> PDF-A / DESIGNED
            </a>
            <a href="/Federico_Brancasi_Resume_Standard.pdf" target="_blank" rel="noopener noreferrer">
              <span className="lb-accent">↓</span> PDF-B / ATS
            </a>
            <a href={`mailto:${PERSONAL_INFO.email}`}>
              <span className="lb-accent">@</span> {upper(PERSONAL_INFO.email)}
            </a>
          </div>
        </header>

        <Section no={1} title="NOTES">
          <p className="lb-notes">{PERSONAL_INFO.description}</p>
        </Section>

        <Section no={2} title="EXPERIENCE">
          <table className="lb-table lb-table--rows">
            <thead>
              <tr>
                <th>NO.</th>
                <th>PERIOD</th>
                <th>ORGANIZATION</th>
                <th>ROLE</th>
                <th className="lb-hide-sm">LOCATION</th>
              </tr>
            </thead>
            {experienceEntries.map((entry, index) => {
              const expanded = open === entry.company;
              return (
                <tbody key={entry.company} data-open={expanded || undefined}>
                  <tr className="lb-row" onClick={() => setOpen(expanded ? null : entry.company)}>
                    <td>{pad(index + 1)}</td>
                    <td className="lb-nowrap">{yearSpan(entry.period)}</td>
                    <td className="lb-strong">
                      <button type="button" aria-expanded={expanded}>
                        <span className="lb-toggle" aria-hidden="true">
                          {expanded ? '−' : '+'}
                        </span>
                        {upper(entry.company)}
                      </button>
                    </td>
                    <td>{upper(entry.role)}</td>
                    <td className="lb-hide-sm">{upper(entry.location)}</td>
                  </tr>
                  {expanded && (
                    <tr className="lb-row-detail">
                      <td />
                      <td className="lb-hide-sm" />
                      <td colSpan={3}>
                        <p className="lb-dim">{upper(shortPeriod(entry.period))}</p>
                        <ul>
                          {entry.summary.map((line) => (
                            <li key={line}>{line}</li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  )}
                </tbody>
              );
            })}
          </table>
        </Section>

        <Section no={3} title="PARTS LIST — PROJECTS">
          <table className="lb-table">
            <thead>
              <tr>
                <th>ITEM</th>
                <th>DESIGNATION</th>
                <th className="lb-hide-sm">STACK</th>
                <th>REF.</th>
              </tr>
            </thead>
            <tbody>
              {projectEntries.map((project, index) => (
                <tr key={project.slug}>
                  <td>{String.fromCharCode(65 + index)}</td>
                  <td>
                    <p className="lb-strong">{upper(project.title)}</p>
                    <p className="lb-cell-note">{project.summary}</p>
                    <p className="lb-cell-note lb-dim">
                      {upper(project.category)} · {upper(shortPeriod(project.period))}
                    </p>
                  </td>
                  <td className="lb-hide-sm lb-cell-note">{project.stack.slice(0, 4).join(' / ')}</td>
                  <td>
                    {project.links?.map((link) => (
                      <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="lb-ref">
                        ↗ {upper(link.label.replace('GitHub repository', 'repo'))}
                      </a>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        <div className="lb-two">
          <Section no={4} title="EDUCATION">
            <table className="lb-table">
              <tbody>
                {educationEntries.map((entry) => (
                  <tr key={`${entry.institution}-${entry.degree}`}>
                    <td className="lb-nowrap">{yearSpan(entry.period)}</td>
                    <td>
                      <p className="lb-strong">{upper(entry.institution)}</p>
                      <p className="lb-cell-note">{entry.degree}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>
          <Section no={5} title="AWARDS">
            <table className="lb-table">
              <tbody>
                {achievementHighlights.map((entry) => (
                  <tr key={entry.title}>
                    <td>
                      <p className="lb-strong">
                        {entry.url ? (
                          <a href={entry.url} target="_blank" rel="noopener noreferrer">
                            {upper(entry.title)} ↗
                          </a>
                        ) : (
                          upper(entry.title)
                        )}
                      </p>
                      <p className="lb-cell-note">{entry.description}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>
        </div>

        <Section no={6} title="CERTIFICATIONS">
          <table className="lb-table">
            <thead>
              <tr>
                <th>CERTIFICATE</th>
                <th>ISSUER</th>
                <th className="lb-hide-sm">ISSUED</th>
                <th className="lb-hide-sm">EXPIRES</th>
              </tr>
            </thead>
            <tbody>
              {certificationEntries.map((entry) => (
                <tr key={entry.title}>
                  <td className="lb-strong">{upper(entry.title)}</td>
                  <td>{upper(entry.issuer)}</td>
                  <td className="lb-hide-sm">{entry.issued ? upper(entry.issued) : '—'}</td>
                  <td className="lb-hide-sm">{entry.expires ? upper(entry.expires) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        <div className="lb-two">
          <Section no={7} title="MATERIALS — SKILLS">
            <div className="lb-skills">
              {resumeSkillGroups.map((group) => (
                <div key={group.title}>
                  <p className="lb-strong">{upper(group.title)}</p>
                  <ul>
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Section>
          <Section no={8} title="LANGUAGES">
            <table className="lb-table">
              <tbody>
                {languageEntries.map((entry) => (
                  <tr key={entry.language}>
                    <td className="lb-strong">{upper(entry.language)}</td>
                    <td className="lb-level" aria-label={entry.level}>
                      {Array.from({ length: 5 }, (_, index) => (
                        <span key={index} data-on={index < (LEVELS[entry.level] ?? 0) || undefined} />
                      ))}
                    </td>
                    <td className="lb-dim">{upper(entry.level.replace(' working proficiency', ''))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>
        </div>
      </main>
      <footer className="lb-foot lb-foot--flow">
        <Contacts />
        <TitleBlock sheet={4} title="CV" />
      </footer>
    </div>
  );
};

const ExplorationB: React.FC = () => (
  <Routes>
    <Route index element={<Index />} />
    <Route path="work" element={<Work />} />
    <Route path="films" element={<Films />} />
    <Route path="cv" element={<CV />} />
  </Routes>
);

export default ExplorationB;
