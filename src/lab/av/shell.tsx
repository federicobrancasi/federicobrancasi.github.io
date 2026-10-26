import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useSearchParams } from 'react-router-dom';
import { FilmsScene } from '@/components/movies/FilmsScene';
import { PERSONAL_INFO, SOCIAL_LINKS } from '@/constants';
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
import { shortPeriod, useZurichTime, yearSpan } from '../shared';
import { CV_FILES, useAvPage, useMedia, type CvFile, type Picture } from './data';
import { CvLogo } from './cvlogo';
import { CV_TEXT_VARIATIONS } from './cvtext';
import { readVariation } from './variation';
import { logosForAward, logosForName, logosForProject } from './cvlogos';
import '../lab.css';
import './av.css';

export const ThemeSwitch: React.FC = () => {
  const [theme, setTheme] = useSiteTheme();
  return (
    <div className="av-mode" role="group" aria-label="Color mode">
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

/** Name, the three pages and Dark · Light, as on the films page. */
export const HeaderItems: React.FC<{ base: string }> = ({ base }) => (
  <>
    <Link to={base} className="av-brand">
      Federico Brancasi
    </Link>
    <nav className="av-nav" aria-label="Pages">
      {[
        ['work', 'Work'],
        ['films', 'Films'],
        ['cv', 'CV'],
      ].map(([path, label]) => (
        <NavLink key={path} to={`${base}/${path}`} className={({ isActive }) => (isActive ? 'is-active' : undefined)}>
          {label}
        </NavLink>
      ))}
    </nav>
    <ThemeSwitch />
  </>
);

export const Header: React.FC<{ base: string; solid?: boolean; over?: boolean }> = ({ base, solid, over }) => (
  <header className="av-top" data-solid={solid || undefined} data-over={over || undefined}>
    <HeaderItems base={base} />
  </header>
);

export const Socials: React.FC = () => (
  <ul className="av-socials">
    {SOCIAL_LINKS.map((link) => (
      <li key={link.name}>
        <a href={link.url} target={link.url.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
          {link.name}
        </a>
      </li>
    ))}
  </ul>
);

export const Footer: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const time = useZurichTime();
  return (
    <footer className="av-foot">
      <p>
        Zürich <span className="av-dim">{time}</span>
      </p>
      <Socials />
      {children}
    </footer>
  );
};

// ------------------------------------------------------------------ pictures for the home page

/** The picture that follows the pointer while a linked word is hovered (desktop only). */
/** How each print lands on the stack: a small turn and shift, never the same twice in a row. */
const PRINT_POSES = [
  [-6, -10, 4],
  [5, 12, -6],
  [-2, -4, -10],
  [8, 16, 6],
  [-9, -14, -2],
  [3, 6, 10],
  [-4, 10, -8],
  [7, -12, 2],
  [-7, 4, 8],
].map(([turn, x, y]) => ({ '--turn': `${turn}deg`, '--x': `${x}px`, '--y': `${y}px` }) as React.CSSProperties);

export const Follower: React.FC<{ picture: Picture | null; posters: string[] }> = ({ picture: hovered, posters }) => {
  const element = useRef<HTMLDivElement>(null);
  // While it fades out, the follower keeps showing the picture it had, not the posters it shows by default.
  const [last, setLast] = useState<Picture | null>(hovered);
  if (hovered && hovered !== last) setLast(hovered);
  const picture = hovered ?? last;
  const [poster, setPoster] = useState(0);
  useEffect(() => {
    const move = (event: PointerEvent) => {
      const node = element.current;
      if (!node) return;
      // Beside the pointer, and kept on the screen: to its left near the right edge, above it near the bottom.
      const width = node.offsetWidth || 200;
      const height = node.offsetHeight || 200;
      const x = event.clientX + 24 + width > window.innerWidth - 12 ? event.clientX - 24 - width : event.clientX + 24;
      const y = Math.min(Math.max(12, event.clientY - height - 18), window.innerHeight - height - 12);
      node.style.setProperty('transform', `translate(${x}px, ${y}px)`);
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);
  const cycling = Boolean(picture && 'posters' in picture);
  useEffect(() => {
    if (!cycling) return;
    const timer = window.setInterval(() => setPoster((value) => (value + 1) % posters.length), 260);
    return () => window.clearInterval(timer);
  }, [cycling, posters.length]);
  // A gallery: screenshots (VS Code) fade into each other; photos (Zürich) land on top of each other like prints, each
  // a little askew, at most three at a time, the oldest fading as the next one lands. It starts from the first each time.
  const gallery = picture && 'gallery' in picture ? picture.gallery : null;
  const stacked = Boolean(gallery && !(picture && 'shape' in picture && picture.shape === 'wide'));
  const [slide, setSlide] = useState(0);
  const [stack, setStack] = useState<{ id: number; photo: number }[]>([]);
  const active = Boolean(hovered);
  useEffect(() => {
    // Each hover starts from the first photo; while it fades out, it stays as it was.
    if (!gallery || !active) return;
    setSlide(0);
    setStack([{ id: 0, photo: 0 }]);
    let id = 0;
    const timer = window.setInterval(
      () => {
        id += 1;
        setSlide((value) => (value + 1) % gallery.length);
        // Four kept: three showing, and the oldest on its way out.
        setStack((current) => [...current, { id, photo: id % gallery.length }].slice(-4));
      },
      stacked ? 1000 : 1600,
    );
    return () => window.clearInterval(timer);
  }, [gallery, stacked, active]);
  const pages = picture && 'pages' in picture ? picture.pages : null;
  const src = picture && 'src' in picture ? picture.src : posters[poster];
  const shape = picture && 'shape' in picture ? picture.shape : 'portrait';
  return (
    <div ref={element} className="av-follower" data-shown={Boolean(hovered) || undefined} aria-hidden="true">
      {gallery && stacked ? (
        <span className="av-follower-stack">
          {stack.map((item, index) => (
            <img
              key={item.id}
              src={gallery[item.photo]}
              alt=""
              data-leaving={(stack.length > 3 && index === 0) || undefined}
              style={PRINT_POSES[item.id % PRINT_POSES.length]}
            />
          ))}
        </span>
      ) : gallery ? (
        <span className="av-follower-gallery" data-shape={picture && 'shape' in picture ? picture.shape : undefined}>
          {gallery.map((photo, index) => (
            <img key={photo} src={photo} alt="" data-on={index === slide || undefined} />
          ))}
        </span>
      ) : pages ? (
        <span className="av-follower-pages">
          {pages.map((page) => (
            <img key={page} src={page} alt="" data-shape="page" />
          ))}
        </span>
      ) : (
        <img src={src} alt="" data-shape={shape} />
      )}
    </div>
  );
};

// ------------------------------------------------------------------ films

export const AvFilms: React.FC<{ variant: string; base: string }> = ({ variant, base }) => {
  useAvPage(variant, 'Films | Federico Brancasi');
  return <FilmsScene className="av-films" header={<HeaderItems base={base} />} />;
};

// ------------------------------------------------------------------ cv

/** Designed · ATS-friendly, as a small segmented switch. */
export const CvSwitch: React.FC<{ value: CvFile['id']; onChange: (id: CvFile['id']) => void }> = ({ value, onChange }) => (
  <div className="av-switch" role="tablist" aria-label="Version">
    {CV_FILES.map((file) => (
      <button key={file.id} type="button" role="tab" aria-selected={value === file.id} onClick={() => onChange(file.id)}>
        {file.label}
      </button>
    ))}
  </div>
);

const CV_SECTIONS = ['Experience', 'Education', 'Projects', 'Awards', 'Certifications', 'Skills'];

/** One section of the CV text: always open on wider screens; on phones a row that opens on tap. */
const CvSection: React.FC<{
  id: string;
  label: string;
  phone: boolean;
  open: boolean;
  onToggle: (id: string, open: boolean) => void;
  children: React.ReactNode;
}> = ({ id, label, phone, open, onToggle, children }) => (
  <details className="av-cvsection" open={!phone || open} onToggle={(event) => phone && onToggle(id, event.currentTarget.open)}>
    <summary
      tabIndex={phone ? undefined : -1}
      onClick={(event) => {
        if (!phone) event.preventDefault();
      }}
    >
      <h3 id={`cv-${id}`} className="av-h3">
        {label}
      </h3>
    </summary>
    <div className="av-cvsection-body">{children}</div>
  </details>
);

/** The CV as text, under the PDF: readable on any screen and by search engines. On phones its sections fold. */
export const CvText: React.FC = () => {
  const [params] = useSearchParams();
  const Version = CV_TEXT_VARIATIONS[readVariation(params, 't', 0, CV_TEXT_VARIATIONS.length) - 1];
  return Version ? <Version /> : <CvTextNow />;
};

/** The CV text as it is now: the sections one under the other, folding on phones. */
const CvTextNow: React.FC = () => {
  const phone = useMedia('(max-width: 760px)');
  const [open, setOpen] = useState<Set<string>>(() => new Set(['experience']));
  const toggle = useCallback((id: string, value: boolean) => {
    setOpen((current) => {
      if (current.has(id) === value) return current;
      const next = new Set(current);
      if (value) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  }, []);

  return (
    <section className="av-cvtext" aria-labelledby="av-cvtext-title">
      <h2 id="av-cvtext-title" className="av-h2">
        The CV, as text
      </h2>
      <p className="av-lede">{PERSONAL_INFO.description}</p>
      <nav className="av-cvtext-nav" aria-label="Sections">
        {CV_SECTIONS.map((section) => (
          <a key={section} href={`#cv-${section.toLowerCase()}`} onClick={() => toggle(section.toLowerCase(), true)}>
            {section}
          </a>
        ))}
      </nav>

      <CvSection id="experience" label="Experience" phone={phone} open={open.has('experience')} onToggle={toggle}>
        {experienceEntries.map((entry) => (
          <div key={entry.company} className="cvl-entry av-row">
            <p className="av-years">{yearSpan(entry.period, '—')}</p>
            <div className="cvl-body">
              <CvLogo ids={logosForName(entry.company)} />
              <div>
                <p className="av-row-title">
                  {entry.role}, <em>{entry.company}</em>
                </p>
                <p className="av-row-sub">
                  {entry.location} · {shortPeriod(entry.period)}
                </p>
                <ul className="av-bullets">
                  {entry.summary.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </CvSection>
      <CvSection id="education" label="Education" phone={phone} open={open.has('education')} onToggle={toggle}>
        {educationEntries.map((entry) => (
          <div key={`${entry.institution}-${entry.degree}`} className="cvl-entry av-row av-row--tight">
            <p className="av-years">{yearSpan(entry.period, '—')}</p>
            <div className="cvl-body">
              <CvLogo ids={logosForName(entry.institution)} />
              <div>
                <p className="av-row-title">
                  {entry.degree}, <em>{entry.institution}</em>
                </p>
                <p className="av-row-sub">{entry.location}</p>
              </div>
            </div>
          </div>
        ))}
      </CvSection>
      <CvSection id="projects" label="Projects" phone={phone} open={open.has('projects')} onToggle={toggle}>
        {projectEntries.map((project) => (
          <div key={project.slug} className="cvl-entry av-row av-row--tight">
            <p className="av-years">{yearSpan(project.period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '—')}</p>
            <div className="cvl-body">
              <CvLogo ids={logosForProject(project.slug)} />
              <div>
                <p className="av-row-title">
                  {project.links?.[0] ? (
                    <a href={project.links[0].url} target="_blank" rel="noopener noreferrer">
                      {project.title}
                    </a>
                  ) : (
                    project.title
                  )}
                </p>
                <p className="av-body">{project.summary}</p>
              </div>
            </div>
          </div>
        ))}
      </CvSection>
      <CvSection id="awards" label="Awards" phone={phone} open={open.has('awards')} onToggle={toggle}>
        {achievementHighlights.map((entry) => (
          <div key={entry.title} className="cvl-entry av-row av-row--tight">
            <p className="av-years" />
            <div className="cvl-body">
              <CvLogo ids={logosForAward(entry.title)} />
              <div>
                <p className="av-row-title">
                  {entry.url ? (
                    <a href={entry.url} target="_blank" rel="noopener noreferrer">
                      {entry.title}
                    </a>
                  ) : (
                    entry.title
                  )}
                </p>
                <p className="av-body">{entry.description}</p>
              </div>
            </div>
          </div>
        ))}
      </CvSection>
      <CvSection id="certifications" label="Certifications" phone={phone} open={open.has('certifications')} onToggle={toggle}>
        <ul className="av-plain">
          {certificationEntries.map((entry) => (
            <li key={entry.title} className="cvl-entry cvl-line">
              <CvLogo ids={logosForName(entry.issuer)} />
              <span>
                {entry.title}{' '}
                <span className="av-dim">
                  · {entry.issuer}
                  {entry.issued ? `, ${entry.issued}` : ''}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </CvSection>
      <CvSection id="skills" label="Skills" phone={phone} open={open.has('skills')} onToggle={toggle}>
        {resumeSkillGroups.map((group) => (
          <p key={group.title} className="av-body">
            <em className="av-em">{group.title}.</em> {group.items.join(', ')}.
          </p>
        ))}
        <p className="av-body">
          <em className="av-em">Languages.</em>{' '}
          {languageEntries.map((entry) => `${entry.language} (${entry.level.toLowerCase()})`).join(', ')}.
        </p>
      </CvSection>
    </section>
  );
};
