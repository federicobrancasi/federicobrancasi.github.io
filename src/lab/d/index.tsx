import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Clapperboard,
  Eye,
  Code,
  Files,
  GitBranch,
  Search,
  SunMoon,
  UserRound,
  Bell,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { BadgeScene } from '@/components/badges/BadgeScene';
import { HelloIntro } from '@/components/intro/HelloIntro';
import { useHelloIntro } from '@/components/intro/useHelloIntro';
import { FilmsScene } from '@/components/movies/FilmsScene';
import { FILMS, N as FILM_COUNT, slug } from '@/components/movies/engine/films';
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
import { PREVIEW_POSTERS, shortPeriod, useLabPage, useZurichTime, yearSpan } from '../shared';
import '../lab.css';
import './d.css';

const BASE = '/lab/d';

type FileId = 'readme' | 'work' | 'films' | 'cv';

const FILES: { id: FileId; name: string; path: string; lang: string }[] = [
  { id: 'readme', name: 'README.md', path: BASE, lang: 'Markdown' },
  { id: 'work', name: 'work', path: `${BASE}/work`, lang: 'Badge' },
  { id: 'films', name: 'films.json', path: `${BASE}/films`, lang: 'JSON' },
  { id: 'cv', name: 'cv.md', path: `${BASE}/cv`, lang: 'Markdown' },
];

const BADGE_FILES: Record<string, string> = { microsoft: 'microsoft.badge', cern: 'cern.badge', eth: 'eth.badge' };

const SHORT: Record<string, string> = { 'University of Trento': 'unitn', 'ETH Zurich': 'eth', Microsoft: 'microsoft', CERN: 'cern' };

function fileFor(pathname: string): FileId {
  if (pathname.startsWith(`${BASE}/work`)) return 'work';
  if (pathname.startsWith(`${BASE}/films`)) return 'films';
  if (pathname.startsWith(`${BASE}/cv`)) return 'cv';
  return 'readme';
}

/** The little file-type glyphs the explorer and tabs show. */
const FileIcon: React.FC<{ kind: 'md' | 'json' | 'folder' | 'badge'; color?: string }> = ({ kind, color }) => {
  if (kind === 'md') return <span className="ld-icon ld-icon--md">M↓</span>;
  if (kind === 'json') return <span className="ld-icon ld-icon--json">{'{}'}</span>;
  if (kind === 'badge') return <span className="ld-icon ld-icon--badge" style={{ background: color }} />;
  return <span className="ld-icon ld-icon--folder" />;
};

const iconFor = (id: FileId) => (id === 'films' ? 'json' : id === 'work' ? 'folder' : 'md');

// ------------------------------------------------------------------ command palette

interface Command {
  id: string;
  label: string;
  detail?: string;
  group: string;
  run: () => void;
}

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/** Opens a film on the films page; if it's already up, the films engine picks it up from the address. */
function openFilm(navigate: ReturnType<typeof useNavigate>, hash: string) {
  if (window.location.pathname.startsWith(`${BASE}/films`)) {
    window.location.hash = hash;
  } else {
    navigate(`${BASE}/films#${hash}`);
  }
}

const Palette: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const navigate = useNavigate();
  const [, setTheme] = useSiteTheme();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);

  const commands = useMemo<Command[]>(() => {
    const go = (path: string) => () => navigate(path);
    const external = (url: string) => () => window.open(url, url.startsWith('mailto:') ? '_self' : '_blank', 'noopener');
    return [
      ...FILES.map((file) => ({ id: file.id, label: file.name, detail: 'branca.si', group: 'Go to file', run: go(file.path) })),
      ...badgeEntries.map((badge) => ({
        id: badge.id,
        label: BADGE_FILES[badge.id],
        detail: `work · ${badge.experience.role}`,
        group: 'Go to file',
        run: go(`${BASE}/work?badge=${badge.id}`),
      })),
      { id: 'dark', label: 'Preferences: Dark Modern', group: 'Commands', run: () => setTheme('dark') },
      { id: 'light', label: 'Preferences: Light Modern', group: 'Commands', run: () => setTheme('light') },
      { id: 'pdf', label: 'CV: Download PDF', group: 'Commands', run: external('/Federico_Brancasi_Resume_Professional.pdf') },
      { id: 'ats', label: 'CV: Download plain PDF', group: 'Commands', run: external('/Federico_Brancasi_Resume_Standard.pdf') },
      { id: 'shuffle', label: 'Films: Open a random film', group: 'Commands', run: () => openFilm(navigate, slug(FILMS[Math.floor(Math.random() * FILMS.length)])) },
      ...SOCIAL_LINKS.map((link) => ({ id: link.name, label: `Open ${link.name}`, detail: link.url.replace(/^(mailto:|https?:\/\/)/, ''), group: 'Commands', run: external(link.url) })),
      ...FILMS.map((film) => ({
        id: `film-${film.index}`,
        label: film.title,
        detail: [film.year, film.directors?.join(', ')].filter(Boolean).join(' · '),
        group: 'films.json',
        run: () => openFilm(navigate, slug(film)),
      })),
    ];
  }, [navigate, setTheme]);

  const results = useMemo(() => {
    const words = normalize(query).split(/\s+/).filter(Boolean);
    if (!words.length) {
      return commands.filter((command) => command.group !== 'films.json');
    }
    return commands.filter((command) => words.every((word) => normalize(`${command.label} ${command.detail ?? ''} ${command.group}`).includes(word))).slice(0, 40);
  }, [commands, query]);

  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    list.current?.querySelector('[data-active]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const run = (command: Command | undefined) => {
    if (!command) return;
    onClose();
    command.run();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((index) => Math.min(results.length - 1, index + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) => Math.max(0, index - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      run(results[active]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    }
  };

  let lastGroup = '';
  return (
    <div className="ld-palette-scrim" onPointerDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="ld-palette" role="dialog" aria-label="Command palette">
        <input
          autoFocus
          className="ld-palette-input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={`Search files, commands and ${FILM_COUNT} films`}
          aria-label="Search"
          role="combobox"
          aria-expanded="true"
          aria-controls="ld-palette-list"
        />
        <ul ref={list} id="ld-palette-list" className="ld-palette-list" role="listbox">
          {results.map((command, index) => {
            const header = command.group !== lastGroup ? command.group : null;
            lastGroup = command.group;
            return (
              <React.Fragment key={command.id}>
                {header && <li className="ld-palette-group">{header}</li>}
                <li
                  role="option"
                  aria-selected={index === active}
                  data-active={index === active || undefined}
                  className="ld-palette-item"
                  onPointerMove={() => setActive(index)}
                  onClick={() => run(command)}
                >
                  <span>{command.label}</span>
                  {command.detail && <span className="ld-palette-detail">{command.detail}</span>}
                </li>
              </React.Fragment>
            );
          })}
          {results.length === 0 && <li className="ld-palette-empty">No matching results</li>}
        </ul>
      </div>
    </div>
  );
};

/** ⌘K, ⌘P or Ctrl+K anywhere opens the palette. */
function usePalette(): [boolean, (open: boolean) => void] {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && (event.key === 'k' || event.key === 'p')) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return [open, setOpen];
}

// ------------------------------------------------------------------ the shell

const Explorer: React.FC<{ current: FileId }> = ({ current }) => {
  const [workOpen, setWorkOpen] = useState(true);
  const [params] = useSearchParams();
  const badgeParam = params.get('badge');
  return (
    <aside className="ld-side" aria-label="Explorer">
      <p className="ld-side-title">Explorer</p>
      <p className="ld-side-section">
        <ChevronDown size={14} /> BRANCA.SI
      </p>
      <ul className="ld-tree">
        <li>
          <Link to={BASE} className="ld-row" data-active={current === 'readme' || undefined}>
            <FileIcon kind="md" /> README.md
          </Link>
        </li>
        <li>
          <button type="button" className="ld-row" onClick={() => setWorkOpen((value) => !value)} aria-expanded={workOpen}>
            {workOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />} work
          </button>
          {workOpen && (
            <ul>
              {badgeEntries.map((badge) => (
                <li key={badge.id}>
                  <Link
                    to={`${BASE}/work?badge=${badge.id}`}
                    className="ld-row ld-row--nested"
                    data-active={(current === 'work' && (badgeParam ?? 'microsoft') === badge.id) || undefined}
                  >
                    <FileIcon kind="badge" color={badge.accent} /> {BADGE_FILES[badge.id]}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </li>
        <li>
          <Link to={`${BASE}/films`} className="ld-row">
            <FileIcon kind="json" /> films.json
          </Link>
        </li>
        <li>
          <Link to={`${BASE}/cv`} className="ld-row" data-active={current === 'cv' || undefined}>
            <FileIcon kind="md" /> cv.md
          </Link>
        </li>
      </ul>
      <div className="ld-side-foot">
        <p className="ld-side-section">
          <ChevronRight size={14} /> OUTLINE
        </p>
        <p className="ld-side-section">
          <ChevronRight size={14} /> TIMELINE
        </p>
      </div>
    </aside>
  );
};

const Tabs: React.FC<{ current: FileId; actions?: React.ReactNode }> = ({ current, actions }) => (
  <div className="ld-tabs" role="tablist">
    {FILES.map((file) => (
      <NavLink
        key={file.id}
        to={file.path}
        end
        role="tab"
        aria-selected={file.id === current}
        className="ld-tab"
        data-active={file.id === current || undefined}
      >
        <FileIcon kind={iconFor(file.id)} />
        {file.name}
      </NavLink>
    ))}
    <div className="ld-tab-actions">{actions}</div>
  </div>
);

const ThemeName: React.FC = () => {
  const [theme, setTheme] = useSiteTheme();
  return (
    <button type="button" className="ld-status-item" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title="Switch color theme">
      <SunMoon size={13} /> {theme === 'dark' ? 'Dark Modern' : 'Light Modern'}
    </button>
  );
};

const StatusBar: React.FC<{ current: FileId; onPalette: () => void }> = ({ current, onPalette }) => {
  const time = useZurichTime();
  return (
    <footer className="ld-status">
      <span className="ld-status-item ld-status-remote">&gt;&lt;</span>
      <span className="ld-status-item">
        <GitBranch size={13} /> main
      </span>
      <span className="ld-status-item ld-hide-sm">
        <CheckCircle2 size={13} /> 0 <AlertTriangle size={13} /> 0
      </span>
      <button type="button" className="ld-status-item ld-hide-sm" onClick={onPalette}>
        ⌘K Commands
      </button>
      <span className="ld-status-spacer" />
      <span className="ld-status-item">Zürich {time}</span>
      <span className="ld-status-item ld-hide-sm">Ln 1, Col 1</span>
      <span className="ld-status-item ld-hide-sm">UTF-8</span>
      <span className="ld-status-item ld-hide-sm">{FILES.find((file) => file.id === current)?.lang}</span>
      <ThemeName />
      <span className="ld-status-item ld-hide-sm">
        <Bell size={13} />
      </span>
    </footer>
  );
};

const Shell: React.FC = () => {
  const { pathname } = useLocation();
  const current = fileFor(pathname);
  const [palette, setPalette] = usePalette();
  const [intro, introDone] = useHelloIntro('hello:lab-d');
  useLabPage('lab-d', `${FILES.find((file) => file.id === current)?.name} — branca.si`);

  return (
    <div className="ld">
      {intro && current === 'readme' && <HelloIntro variant="typed" meta="branca.si — main — Ln 1, Col 1" onDone={introDone} />}
      <header className="ld-title">
        <span className="ld-lights" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <button type="button" className="ld-command-center" onClick={() => setPalette(true)}>
          <Search size={13} /> branca.si <kbd>⌘K</kbd>
        </button>
      </header>
      <nav className="ld-activity" aria-label="Views">
        <Link to={BASE} title="Explorer" data-active>
          <Files size={22} strokeWidth={1.5} />
        </Link>
        <button type="button" title="Search (⌘K)" onClick={() => setPalette(true)}>
          <Search size={22} strokeWidth={1.5} />
        </button>
        <Link to={`${BASE}/films`} title="Films">
          <Clapperboard size={22} strokeWidth={1.5} />
        </Link>
        <span className="ld-activity-spacer" />
        <Link to={`${BASE}/cv`} title="CV">
          <UserRound size={22} strokeWidth={1.5} />
        </Link>
      </nav>
      <Explorer current={current} />
      <main className="ld-main">
        <Outlet context={{ current }} />
      </main>
      <StatusBar current={current} onPalette={() => setPalette(true)} />
      {palette && <Palette onClose={() => setPalette(false)} />}
    </div>
  );
};

const Crumbs: React.FC<{ parts: string[] }> = ({ parts }) => (
  <p className="ld-crumbs">
    {['branca.si', ...parts].map((part, index) => (
      <React.Fragment key={part}>
        {index > 0 && <ChevronRight size={12} />}
        <span>{part}</span>
      </React.Fragment>
    ))}
  </p>
);

// ------------------------------------------------------------------ README.md

type Peek = 'work' | 'films' | 'cv';

const PeekCard: React.FC<{ kind: Peek }> = ({ kind }) => (
  <span className="ld-peek" aria-hidden="true">
    {kind === 'work' &&
      badgeEntries.map((badge) =>
        badge.artwork.kind === 'photo' ? <img key={badge.id} src={badge.artwork.front} alt="" data-landscape={badge.orientation === 'landscape' || undefined} /> : null,
      )}
    {kind === 'films' && PREVIEW_POSTERS.slice(0, 5).map((src) => <img key={src} src={src} alt="" />)}
    {kind === 'cv' && <img src="/resume-preview-professional.png" alt="" className="ld-peek-page" />}
  </span>
);

const PeekLink: React.FC<{ to: string; kind: Peek; children: React.ReactNode }> = ({ to, kind, children }) => (
  <Link to={to} className="ld-peek-link">
    {children}
    <PeekCard kind={kind} />
  </Link>
);

const Readme: React.FC = () => (
  <div className="ld-editor">
    <Tabs
      current="readme"
      actions={
        <span className="ld-tab-action" title="Preview">
          <Eye size={15} />
        </span>
      }
    />
    <Crumbs parts={['README.md']} />
    <article className="ld-scroll ld-md">
      <div className="ld-md-inner">
        <h1>Federico Brancasi</h1>
        <p className="ld-lead">
          Research engineer at <PeekLink to={`${BASE}/work?badge=microsoft`} kind="work">Microsoft</PeekLink> in Zürich, working on
          AI in VS Code: the auto model router, model evaluation and bringing new models into the editor. Before that, machine
          learning research at <PeekLink to={`${BASE}/work?badge=cern`} kind="work">CERN</PeekLink> and{' '}
          <PeekLink to={`${BASE}/work?badge=eth`} kind="work">ETH Zürich</PeekLink>, on quantization and model optimization.
        </p>

        <h2>Contents</h2>
        <table>
          <thead>
            <tr>
              <th>File</th>
              <th>What's inside</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <PeekLink to={`${BASE}/work`} kind="work">
                  <code>work/</code>
                </PeekLink>
              </td>
              <td>{badgeEntries.length} badges on lanyards, {experienceEntries.length} roles, {projectEntries.length} projects</td>
            </tr>
            <tr>
              <td>
                <PeekLink to={`${BASE}/films`} kind="films">
                  <code>films.json</code>
                </PeekLink>
              </td>
              <td>The {FILM_COUNT} films I own on DVD, with trailers</td>
            </tr>
            <tr>
              <td>
                <PeekLink to={`${BASE}/cv`} kind="cv">
                  <code>cv.md</code>
                </PeekLink>
              </td>
              <td>The full CV, or as a PDF</td>
            </tr>
          </tbody>
        </table>

        <h2>Recently shipped</h2>
        <ul>
          {vscodeReleaseLinks.map((link) => (
            <li key={link.url}>
              <a href={link.url} target="_blank" rel="noopener noreferrer">
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <h2>Elsewhere</h2>
        <p className="ld-md-links">
          {SOCIAL_LINKS.map((link) => (
            <a key={link.name} href={link.url} target={link.url.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
              {link.name}
            </a>
          ))}
        </p>
        <blockquote>
          Tip: press <kbd>⌘K</kbd> to jump to any page or any of the {FILM_COUNT} films.
        </blockquote>
      </div>
    </article>
  </div>
);

// ------------------------------------------------------------------ work

const Work: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const selected = params.get('badge') ?? 'microsoft';
  const [panel, setPanel] = useState<'terminal' | 'projects'>('terminal');
  const onTouch = useCallback((badge: BadgeEntry) => setParams({ badge: badge.id }, { replace: true }), [setParams]);
  const selectedCompany = badgeEntries.find((badge) => badge.id === selected)?.experience.company;

  return (
    <div className="ld-editor">
      <Tabs current="work" />
      <Crumbs parts={['work', BADGE_FILES[selected] ?? 'microsoft.badge']} />
      <div className="ld-work">
        <div className="ld-work-wall">
          <BadgeScene
            contained
            layout="all"
            overlay="none"
            name={null}
            wall={{ dark: '#1f1f1f', light: '#ffffff' }}
            onTouch={onTouch}
          />
          <p className="ld-work-hint">Drag a badge · click to spin and select</p>
        </div>
        <section className="ld-panel" aria-label="Panel">
          <div className="ld-panel-tabs" role="tablist">
            {(['terminal', 'projects'] as const).map((name) => (
              <button key={name} type="button" role="tab" aria-selected={panel === name} onClick={() => setPanel(name)}>
                {name === 'terminal' ? 'Terminal' : `Projects (${projectEntries.length})`}
              </button>
            ))}
          </div>
          {panel === 'terminal' ? (
            <div className="ld-terminal ld-scroll">
              <p>
                <span className="ld-prompt">fede@zurich</span> <span className="ld-path">~/branca.si</span>{' '}
                <span className="ld-git">(main)</span> $ git log --career
              </p>
              {experienceEntries.map((entry, index) => {
                const short = SHORT[entry.company] ?? entry.company.toLowerCase();
                const open = entry.company === selectedCompany;
                const badge = badgeEntries.find((candidate) => candidate.experience.company === entry.company);
                return (
                  <div key={entry.company} className="ld-commit" data-open={open || undefined}>
                    <button
                      type="button"
                      className="ld-commit-line"
                      onClick={() => badge && setParams({ badge: badge.id }, { replace: true })}
                      disabled={!badge}
                    >
                      <span className="ld-graph">*</span>{' '}
                      <span className="ld-hash">{(0x9a3f17 * (index + 3)).toString(16).slice(-7)}</span>{' '}
                      <span className="ld-ref">
                        ({index === 0 ? 'HEAD -> ' : ''}
                        {short})
                      </span>{' '}
                      <span className="ld-dim">{yearSpan(entry.period, '–')}</span> {entry.role} · {entry.company} ·{' '}
                      {entry.location.split(',')[0]}
                    </button>
                    {(open || !badge) &&
                      entry.summary.map((line) => (
                        <p key={line} className="ld-commit-body">
                          <span className="ld-graph">|</span> {line}
                        </p>
                      ))}
                  </div>
                );
              })}
              <p>
                <span className="ld-prompt">fede@zurich</span> <span className="ld-path">~/branca.si</span>{' '}
                <span className="ld-git">(main)</span> $ <span className="ld-cursor" />
              </p>
            </div>
          ) : (
            <ul className="ld-problems ld-scroll">
              {projectEntries.map((project) => (
                <li key={project.slug}>
                  <a href={project.links?.[0]?.url} target="_blank" rel="noopener noreferrer">
                    <Code size={14} />
                    <span className="ld-problem-title">{project.title}</span>
                    <span className="ld-dim">{project.summary}</span>
                    <span className="ld-problem-meta">
                      {project.category} · {shortPeriod(project.period)}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ cv.md

type Line = { kind: 'h1' | 'h2' | 'h3' | 'p' | 'li' | 'blank' | 'meta'; text: string; href?: string };

function cvLines(): Line[] {
  const lines: Line[] = [
    { kind: 'h1', text: 'Federico Brancasi' },
    { kind: 'blank', text: '' },
    { kind: 'p', text: PERSONAL_INFO.description },
    { kind: 'blank', text: '' },
    { kind: 'li', text: 'PDF', href: '/Federico_Brancasi_Resume_Professional.pdf' },
    { kind: 'li', text: 'Plain PDF, for applications', href: '/Federico_Brancasi_Resume_Standard.pdf' },
    { kind: 'li', text: PERSONAL_INFO.email, href: `mailto:${PERSONAL_INFO.email}` },
    { kind: 'blank', text: '' },
    { kind: 'h2', text: 'Experience' },
  ];
  for (const entry of experienceEntries) {
    lines.push({ kind: 'blank', text: '' }, { kind: 'h3', text: `${entry.role}, ${entry.company}` }, { kind: 'meta', text: `${entry.location} · ${shortPeriod(entry.period)}` });
    entry.summary.forEach((text) => lines.push({ kind: 'li', text }));
  }
  lines.push({ kind: 'blank', text: '' }, { kind: 'h2', text: 'Projects' });
  for (const project of projectEntries) {
    lines.push({ kind: 'blank', text: '' }, { kind: 'h3', text: project.title, href: project.links?.[0]?.url }, { kind: 'meta', text: `${project.category} · ${shortPeriod(project.period)}` }, { kind: 'p', text: project.summary });
  }
  lines.push({ kind: 'blank', text: '' }, { kind: 'h2', text: 'Education' }, { kind: 'blank', text: '' });
  educationEntries.forEach((entry) => lines.push({ kind: 'li', text: `${entry.degree}, ${entry.institution} (${yearSpan(entry.period, '–')})` }));
  lines.push({ kind: 'blank', text: '' }, { kind: 'h2', text: 'Awards' }, { kind: 'blank', text: '' });
  achievementHighlights.forEach((entry) => lines.push({ kind: 'li', text: `${entry.title}: ${entry.description}`, href: entry.url }));
  lines.push({ kind: 'blank', text: '' }, { kind: 'h2', text: 'Certifications' }, { kind: 'blank', text: '' });
  certificationEntries.forEach((entry) => lines.push({ kind: 'li', text: `${entry.title} (${entry.issuer}${entry.issued ? `, ${entry.issued}` : ''})` }));
  lines.push({ kind: 'blank', text: '' }, { kind: 'h2', text: 'Skills' }, { kind: 'blank', text: '' });
  resumeSkillGroups.forEach((group) => lines.push({ kind: 'li', text: `${group.title}: ${group.items.join(', ')}` }));
  lines.push({ kind: 'li', text: `Languages: ${languageEntries.map((entry) => `${entry.language} (${entry.level})`).join(', ')}` });
  return lines;
}

const SourceLine: React.FC<{ line: Line }> = ({ line }) => {
  switch (line.kind) {
    case 'h1':
    case 'h2':
    case 'h3':
      return (
        <span className="ld-tok-heading">
          <span className="ld-tok-punct">{'#'.repeat(Number(line.kind[1]))} </span>
          {line.href ? (
            <>
              <span className="ld-tok-punct">[</span>
              {line.text}
              <span className="ld-tok-punct">](</span>
              <span className="ld-tok-url">{line.href}</span>
              <span className="ld-tok-punct">)</span>
            </>
          ) : (
            line.text
          )}
        </span>
      );
    case 'li':
      return (
        <>
          <span className="ld-tok-bullet">- </span>
          {line.href ? (
            <>
              <span className="ld-tok-punct">[</span>
              <span className="ld-tok-link">{line.text}</span>
              <span className="ld-tok-punct">](</span>
              <span className="ld-tok-url">{line.href}</span>
              <span className="ld-tok-punct">)</span>
            </>
          ) : (
            line.text
          )}
        </>
      );
    case 'meta':
      return <span className="ld-tok-em">_{line.text}_</span>;
    default:
      return <>{line.text}</>;
  }
};

const Rendered: React.FC<{ lines: Line[] }> = ({ lines }) => {
  const out: React.ReactNode[] = [];
  let bullets: Line[] = [];
  const flush = () => {
    if (bullets.length) {
      out.push(
        <ul key={`ul-${out.length}`}>
          {bullets.map((line) => (
            <li key={line.text}>
              {line.href ? (
                <a href={line.href} target={line.href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
                  {line.text}
                </a>
              ) : (
                line.text
              )}
            </li>
          ))}
        </ul>,
      );
      bullets = [];
    }
  };
  lines.forEach((line, index) => {
    if (line.kind === 'li') {
      bullets.push(line);
      return;
    }
    flush();
    const key = `${line.kind}-${index}`;
    const content = line.href ? (
      <a href={line.href} target="_blank" rel="noopener noreferrer">
        {line.text}
      </a>
    ) : (
      line.text
    );
    if (line.kind === 'h1') out.push(<h1 key={key}>{content}</h1>);
    else if (line.kind === 'h2') out.push(<h2 key={key}>{content}</h2>);
    else if (line.kind === 'h3') out.push(<h3 key={key}>{content}</h3>);
    else if (line.kind === 'meta') out.push(<p key={key} className="ld-md-meta">{line.text}</p>);
    else if (line.kind === 'p') out.push(<p key={key}>{content}</p>);
  });
  flush();
  return <>{out}</>;
};

const CV: React.FC = () => {
  const [source, setSource] = useState(false);
  const lines = useMemo(cvLines, []);
  return (
    <div className="ld-editor">
      <Tabs
        current="cv"
        actions={
          <button
            type="button"
            className="ld-tab-action"
            onClick={() => setSource((value) => !value)}
            title={source ? 'Open preview' : 'Show source'}
            aria-pressed={source}
          >
            {source ? <Eye size={15} /> : <Code size={15} />}
            <span>{source ? 'Preview' : 'Source'}</span>
          </button>
        }
      />
      <Crumbs parts={['cv.md', source ? 'source' : 'preview']} />
      {source ? (
        <div className="ld-scroll ld-source">
          <ol className="ld-code">
            {lines.map((line, index) => (
              <li key={index} data-kind={line.kind}>
                <SourceLine line={line} />
              </li>
            ))}
          </ol>
          <div className="ld-minimap" aria-hidden="true">
            {lines.map((line, index) => (
              <i key={index} data-kind={line.kind} style={{ width: `${Math.min(100, 8 + line.text.length / 2)}%` }} />
            ))}
          </div>
        </div>
      ) : (
        <article className="ld-scroll ld-md">
          <div className="ld-md-inner">
            <Rendered lines={lines} />
          </div>
        </article>
      )}
    </div>
  );
};

// ------------------------------------------------------------------ films.json, in zen mode

const Films: React.FC = () => {
  useLabPage('lab-d', 'films.json — branca.si');
  const [palette, setPalette] = usePalette();
  const [theme, setTheme] = useSiteTheme();
  return (
    <>
      <FilmsScene
        className="ld-films"
        header={
          <>
            <nav className="ld-zen-tabs" aria-label="Files">
              {FILES.map((file) => (
                <Link key={file.id} to={file.path} data-active={file.id === 'films' || undefined}>
                  <FileIcon kind={iconFor(file.id)} />
                  {file.name}
                </Link>
              ))}
            </nav>
            <button type="button" className="ld-zen-button" onClick={() => setPalette(true)}>
              <Search size={13} /> <kbd>⌘K</kbd>
            </button>
            <button type="button" className="ld-zen-button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              <SunMoon size={13} /> {theme === 'dark' ? 'Dark Modern' : 'Light Modern'}
            </button>
          </>
        }
      />
      {palette && (
        <div className="ld-on-films">
          <Palette onClose={() => setPalette(false)} />
        </div>
      )}
    </>
  );
};

const ExplorationD: React.FC = () => (
  <Routes>
    <Route element={<Shell />}>
      <Route index element={<Readme />} />
      <Route path="work" element={<Work />} />
      <Route path="cv" element={<CV />} />
    </Route>
    <Route path="films" element={<Films />} />
  </Routes>
);

export default ExplorationD;
