import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BadgeScene } from '@/components/badges/BadgeScene';
import { badgeEntries, type BadgeEntry } from '@/content/badges';
import { experienceEntries, vscodeReleaseLinks } from '@/content/profile';
import { projectsFor, shortPeriod, yearSpan } from '../shared';
import { useAvPage } from './data';
import { Footer, Header } from './shell';
import { PROJECT_NAMES, PROJECT_VARIATIONS, PROJECTS_DEFAULT } from './projects';
import { readVariation } from './variation';
import { VariantSwitcher } from './Variants';
import './work.css';

const pad = (value: number) => String(value).padStart(2, '0');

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
        <p className="avw-chips">
          <span className="avw-chips-label">Shipped in</span>
          {vscodeReleaseLinks.map((link) => (
            <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
              {link.label.replace('VS Code ', 'VS Code ')}
            </a>
          ))}
        </p>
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
export const AvWork: React.FC<{ variant: string; base: string; variations?: boolean }> = ({ variant, base, variations }) => {
  const [params] = useSearchParams();
  const pick = variations ? readVariation(params, 'p', 0, PROJECT_VARIATIONS.length) : 0;
  const Projects = PROJECT_VARIATIONS[pick - 1] ?? PROJECTS_DEFAULT;
  // The page opens on the badge its address names (from the home page's links), and the address follows the badge.
  const [startAt] = useState(() => Math.max(0, badgeEntries.findIndex((badge) => badge.id === params.get('badge'))));
  useAvPage(variant, 'Work | Federico Brancasi', startAt === 0);
  const [focus, setFocus] = useState<{ badge: BadgeEntry; index: number }>({ badge: badgeEntries[startAt], index: startAt });
  const [past, setPast] = useState(false);
  const sheet = useRef<HTMLElement>(null);
  const onFocusChange = useCallback((badge: BadgeEntry, index: number) => setFocus({ badge, index }), []);
  const onStageChange = useCallback((badge: BadgeEntry, index: number) => {
    const url = new URL(window.location.href);
    if (index === 0) {
      url.searchParams.delete('badge');
    } else {
      url.searchParams.set('badge', badge.id);
    }
    window.history.replaceState(window.history.state, '', url);
  }, []);
  const earlier = experienceEntries.filter((entry) => !badgeEntries.some((badge) => badge.experience.company === entry.company));

  useEffect(() => {
    const update = () => setPast((sheet.current?.getBoundingClientRect().top ?? Infinity) < 70);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <div className="av avw">
      <Header base={base} solid={past} over={!past} />
      <BadgeScene
        className="avw-wall"
        layout="scroll"
        overlay="none"
        name={null}
        continueBelow
        startAt={startAt}
        onStageChange={onStageChange}
        onFocusChange={onFocusChange}
      >
        <RoleText badge={focus.badge} index={focus.index} />
      </BadgeScene>

      <section ref={sheet} className="avw-sheet" aria-labelledby="avw-projects">
        <div className="lab-grain" />
        <div className="avw-inner">
          <header className="avw-head">
            <p className="av-kicker">Selected projects</p>
            <h2 id="avw-projects" className="av-h1">
              Things I've built
            </h2>
            <p className="av-lede">
              Research tools, a browser extension people use every day, and a free book. Each with what it did.
            </p>
          </header>

          <Projects />

          <section className="avw-earlier" aria-label="Earlier">
            <p className="av-kicker">Earlier</p>
            {earlier.map((entry) => (
              <div key={entry.company} className="av-row">
                <p className="av-years">{yearSpan(entry.period, '—')}</p>
                <div>
                  <p className="av-row-title">
                    {entry.role}, <em>{entry.company}</em>
                  </p>
                  <p className="av-body">{entry.summary.join(' ')}</p>
                </div>
              </div>
            ))}
            <p className="avw-cv-link">
              <Link to={`${base}/cv`} className="av-link">
                The full CV →
              </Link>
            </p>
          </section>
        </div>
        <Footer />
      </section>
      {variations && <VariantSwitcher param="p" label="Projects" count={PROJECT_VARIATIONS.length} names={PROJECT_NAMES} zero={['Now', 'The number big']} />}
    </div>
  );
};
