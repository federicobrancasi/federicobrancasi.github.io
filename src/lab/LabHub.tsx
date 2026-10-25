import React from 'react';
import { Link } from 'react-router-dom';
import { useSiteTheme } from '@/lib/theme';
import { useLabPage } from './shared';
import './lab.css';
import './hub.css';

const EXPLORATIONS = [
  {
    id: 'a',
    name: 'A — Nocturne',
    kind: 'Monochrome editorial · minimal landing',
    points: [
      'The films page’s black and white, grain, Inter with Instrument Serif, on every page.',
      'Home is one sentence: its words (Microsoft, CERN, ETH, 112 films, CV) are the links, with a picture by the pointer.',
      'Work: one badge per scroll, then the page continues into roles and projects.',
      'CV: one quiet editorial column.',
    ],
    sample: (
      <p className="hub-sample hub-sample--a">
        I’m Federico, a research engineer at <em>Microsoft</em>.
      </p>
    ),
  },
  {
    id: 'b',
    name: 'B — Technical drawing',
    kind: 'Spec sheet / blueprint · index landing',
    points: [
      'The badge wall’s annotations as the whole site: mono type, drafting grid, frame with crosshairs, one orange marker.',
      'Home is a drawing sheet: the name, a spec block, and FIG. 01 Work · FIG. 02 Films · FIG. 03 CV.',
      'Work is the badge wall as it is today, with the sheet tabs on top.',
      'CV: tables, a “parts list” of projects, expandable roles.',
    ],
    sample: <p className="hub-sample hub-sample--b">FIG. 01 — WORK · MSFT—001</p>,
  },
  {
    id: 'c',
    name: 'C — Cinematic',
    kind: 'Title sequence · badges as the home page',
    points: [
      'Home is the badge wall itself, all three hanging, framed by letterbox bars.',
      'Touching a badge slides in its story: the role, what you shipped, its projects.',
      'Serif names, italic navigation, spaced mono credits; logos go monochrome.',
      'CV: a sticky left column and a timeline with the organizations’ logos.',
    ],
    sample: (
      <p className="hub-sample hub-sample--c">
        Research Engineer <em>at Microsoft</em>
      </p>
    ),
  },
];

const PAGES = [
  ['', 'Home'],
  ['/work', 'Work'],
  ['/films', 'Films'],
  ['/cv', 'CV'],
];

const LabHub: React.FC = () => {
  useLabPage('lab-hub', 'Redesign explorations | Federico Brancasi');
  const [theme, setTheme] = useSiteTheme();
  return (
    <main className="hub">
      <header className="hub-head">
        <div>
          <p className="hub-kicker">branca.si · redesign</p>
          <h1>Three explorations</h1>
          <p className="hub-lede">
            Same content, same badges and films, three different sites. Each has a home page, Work, Films and a CV.
            The Dark · Light choice is shared by all of them. Add <code>?intro</code> to a home page to replay its hello.
          </p>
        </div>
        <button type="button" className="hub-theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
          {theme === 'dark' ? 'Dark' : 'Light'} mode
        </button>
      </header>
      <ol className="hub-list">
        {EXPLORATIONS.map((exploration) => (
          <li key={exploration.id} className="hub-card">
            <Link to={`/lab/${exploration.id}`} className="hub-card-sample">
              {exploration.sample}
            </Link>
            <div className="hub-card-text">
              <h2>{exploration.name}</h2>
              <p className="hub-kind">{exploration.kind}</p>
              <ul>
                {exploration.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <p className="hub-pages">
                {PAGES.map(([path, label]) => (
                  <Link key={label} to={`/lab/${exploration.id}${path}`}>
                    {label} →
                  </Link>
                ))}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
};

export default LabHub;
