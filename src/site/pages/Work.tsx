import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BadgeScene } from '@/components/badges/BadgeScene';
import { badgeEntries, type BadgeEntry } from '@/content/badges';
import { vscodeReleaseLinks } from '@/content/profile';
import { PAGES, projectsFor, shortPeriod, useSitePage } from '../page';
import { Projects } from '../projects/Projects';
import { Footer, Header } from '../shell';
import '../work.css';

const pad = (value: number) => String(value).padStart(2, '0');
const HYDRA_URL = 'https://aclanthology.org/2026.emnlp-industry.82/';
const FUSION_URL = 'https://x.com/satyanadella/status/2128913324612219128';
const LECTURE_URL = 'https://www.youtube.com/watch?v=hzTURDNQYeo';

/** What the focused badge's role was: next to the badges on desktop, under them on phones. */
const RoleText: React.FC<{ badge: BadgeEntry; index: number }> = ({ badge, index }) => {
  const entry = badge.experience;
  const projects = projectsFor(entry.company);
  const last = index === badgeEntries.length - 1;
  return (
    <div className="avw-role" key={badge.id}>
      <p className="avw-count">
        {pad(index + 1)} / {pad(badgeEntries.length)} <span>·</span> {shortPeriod(entry.period)}
      </p>
      <h2 className="avw-org">{badge.org}</h2>
      <p className="avw-title">
        {entry.role}, {entry.location.split(',')[0]}
      </p>
      <ul className="avw-did">
        {entry.summary.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      {entry.company === 'Microsoft' ? (
        <>
          <p className="avw-chips avw-chips--grid">
            <span className="avw-chips-label">Shipped</span>
            <span className="avw-chips-set">
              {vscodeReleaseLinks.map((link) => (
                <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
              ))}
            </span>
          </p>
          <p className="avw-chips">
            <span className="avw-chips-label">Fusion</span>
            <a href={FUSION_URL} target="_blank" rel="noopener noreferrer">
              #1 on Artificial Analysis · Satya Nadella ↗
            </a>
            <Link to="/work/copilot-fusion">The project</Link>
          </p>
          <p className="avw-chips">
            <span className="avw-chips-label">Paper</span>
            <a href={HYDRA_URL} target="_blank" rel="noopener noreferrer">
              HyDRA · EMNLP 2026 ↗
            </a>
            <Link to="/work/hydra-llm-router">The project</Link>
          </p>
          <p className="avw-chips">
            <span className="avw-chips-label">Talk</span>
            <a href={LECTURE_URL} target="_blank" rel="noopener noreferrer">
              University of St.Gallen ↗
            </a>
          </p>
        </>
      ) : (
        projects.length > 0 && (
          <p className="avw-chips">
            <span className="avw-chips-label">Projects</span>
            {projects.map((project) => (
              <a key={project.slug} href={`#${project.slug}`}>
                {project.title.replace(/ (Mixed-Precision|Neural Network Quantization) Framework$/, '')}
              </a>
            ))}
          </p>
        )
      )}
      <p className="avw-next">{last ? 'Scroll for projects ↓' : 'Scroll for the next badge ↓'}</p>
    </div>
  );
};

/** The work page: the badges with what each role was, then selected projects. */
const Work: React.FC = () => {
  const [params] = useSearchParams();
  // The page opens on the badge its address names (from the home page's links), and the address follows the badge.
  const [startAt] = useState(() =>
    Math.max(
      0,
      badgeEntries.findIndex((badge) => badge.id === params.get('badge')),
    ),
  );
  useSitePage(PAGES['/work'], startAt === 0 && !window.location.hash);
  const [focus, setFocus] = useState<{ badge: BadgeEntry; index: number }>({
    badge: badgeEntries[startAt],
    index: startAt,
  });
  const [past, setPast] = useState(false);
  const sheet = useRef<HTMLElement>(null);
  const onFocusChange = useCallback((badge: BadgeEntry, index: number) => setFocus({ badge, index }), []);
  const onStageChange = useCallback((badge: BadgeEntry, index: number) => {
    const url = new URL(window.location.href);
    // Down at the projects, the address names no badge (the page opened at #projects stays /work#projects).
    const atProjects = (sheet.current?.getBoundingClientRect().top ?? Infinity) < window.innerHeight / 2;
    if (index === 0 || atProjects) {
      url.searchParams.delete('badge');
    } else {
      url.searchParams.set('badge', badge.id);
    }
    window.history.replaceState(window.history.state, '', url);
  }, []);

  // Opened at #projects (or a project): there once the badges above have their height.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const timer = window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), 120);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const update = () => setPast((sheet.current?.getBoundingClientRect().top ?? Infinity) < 70);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <div className="av avw">
      <Header solid={past} over={!past} />
      <main>
        <h1 className="sr-only">Work</h1>
        <BadgeScene
          className="avw-wall"
          layout="scroll"
          overlay="none"
          name={null}
          continueBelow
          startAt={startAt}
          focusOnTouch={false}
          onStageChange={onStageChange}
          onFocusChange={onFocusChange}
        >
          <RoleText badge={focus.badge} index={focus.index} />
        </BadgeScene>

        <section ref={sheet} id="projects" className="avw-sheet" aria-labelledby="avw-projects">
          <div className="site-grain" />
          <div className="avw-inner">
            <header className="avw-head">
              <p className="av-kicker">Selected projects</p>
              <h2 id="avw-projects" className="av-h1">
                Things I've built
              </h2>
              <p className="av-lede">
                A paper at EMNLP, research tools, a browser extension people use every day, a free book, and agents that
                make videos and slides. Each with what it did.
              </p>
            </header>

            <Projects />

            <p className="avw-cv-link">
              <Link to="/cv" className="av-link">
                The full CV →
              </Link>
            </p>
          </div>
          <Footer />
        </section>
      </main>
    </div>
  );
};

export default Work;
