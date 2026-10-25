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
    id: 'd',
    name: 'D — Editor',
    kind: 'The site as a code editor · on brand for VS Code',
    points: [
      'Explorer, tabs, breadcrumbs and a status bar, in dark and light editor colors.',
      'Home is a README.md; hovering its links shows a preview.',
      'Work: the badges in the editor, with a terminal running `git log --career`.',
      'CV is cv.md, rendered or as source. ⌘K opens a command palette with every page and all 112 films.',
    ],
    sample: (
      <p className="hub-sample hub-sample--d">
        <span>›</span> git log --career
      </p>
    ),
  },
  {
    id: 'e',
    name: 'E — Museum',
    kind: 'A quiet gallery · light and spacious',
    points: [
      'Warm white walls by day, a dark gallery after hours. Light, small sans type.',
      'Home is the exhibition entrance: a big title and a floor plan whose rooms are the pages.',
      'Work: each badge is an exhibit on a neutral wall, with a museum wall label.',
      'CV is the exhibition catalogue, with numbered entries and a colophon.',
    ],
    sample: <p className="hub-sample hub-sample--e">Room I · Work</p>,
  },
  {
    id: 'f',
    name: 'F — Swiss',
    kind: 'International Typographic Style · bold',
    points: [
      'A 12-column grid you can see (press G), heavy Inter Tight, flush left, one red.',
      'Home is a poster: the name set huge, then three blocks: 03 Work, 112 Films, A4 CV.',
      'Work: a giant red counter per badge; roles and projects in a strict grid.',
      'CV: dates, titles and details locked to the columns, red markers.',
    ],
    sample: (
      <p className="hub-sample hub-sample--f">
        112<i />
      </p>
    ),
  },
  {
    id: 'g',
    name: 'G — Desk',
    kind: 'Real objects, seen from above · tactile',
    points: [
      'Home is your desk: the badges with their lanyards, a fan of DVDs, the printed CV, a sticky note, a pen.',
      'Drag things around; click an object to open its page. Walnut under a lamp at night, oak by day.',
      'Work: the badges hang over the desk; roles and projects are paper notes and index cards.',
      'CV: a sheet of paper on the desk, with colored tabs for the PDFs.',
    ],
    sample: <p className="hub-sample hub-sample--g">Work · Films · CV</p>,
  },
  {
    id: 'h',
    name: 'H — Bento',
    kind: 'Rounded tiles · friendly and modern',
    points: [
      'Home is one screen of tiles: name, badges, a cycling film poster, Zürich time, CV, latest releases, links.',
      'A floating pill for navigation, soft spring motion.',
      'Work: the badge wall as a big tile; tapping a badge highlights its role tile.',
      'CV: every section is a tile, with a logo timeline, skill chips and language bars.',
    ],
    sample: (
      <p className="hub-sample hub-sample--h">
        <span>3 badges</span>
        <span>112</span>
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
          <h1>Seven explorations</h1>
          <p className="hub-lede">
            Same content, same badges and films, different sites. A and B are from the first round; D to H are new. Each has a home page, Work, Films and a CV.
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
