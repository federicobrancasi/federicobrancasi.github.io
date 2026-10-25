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
    id: 'i',
    name: 'I — Nocturne × Drawing',
    kind: 'From A + B · serif with technical captions',
    points: [
      'A’s black, grain and serif; B’s small mono labels and figure numbers, for metadata only.',
      'Home: the name, then three rows (FIG. 01 Work, FIG. 02 Films, FIG. 03 CV) that fan out pictures on hover.',
      'Work: the badge wall with B’s technical overlay, then roles and projects as editorial rows.',
      'CV: A’s single column, with mono section labels and year margins.',
    ],
    sample: (
      <p className="hub-sample hub-sample--i">
        <span>FIG. 01</span> Work
      </p>
    ),
  },
  {
    id: 'j',
    name: 'J — Nocturne, by day',
    kind: 'From A · light first, smaller, airier',
    points: [
      'Starts on paper white (dark is one click away), a narrow column and small type.',
      'Home is a short letter: a serif paragraph whose words are links, with pictures by the pointer, and a small index.',
      'Work: the badges on their light brand rooms, then a quiet list.',
      'CV: like a printed page.',
    ],
    sample: (
      <p className="hub-sample hub-sample--j">
        I work on AI in VS Code at <em>Microsoft</em>.
      </p>
    ),
  },
  {
    id: 'k',
    name: 'K — Drawing, stripped back',
    kind: 'From B · mono only, pure black or white',
    points: [
      'B’s mono and uppercase labels, without the grid paper, the frame or the orange.',
      'Home: a spec block and a dotted-leader index (WORK …… 03, FILMS …… 112, CV …… A4), with a picture in a plate on hover.',
      'Work: the badge wall with the technical overlay on a plain black or white wall.',
      'CV: hairline tables.',
    ],
    sample: <p className="hub-sample hub-sample--k">FILMS ········ 112</p>,
  },
  {
    id: 'l',
    name: 'L — Nocturne, one page',
    kind: 'From A · the whole site as one scroll',
    points: [
      'Intro, then the badges one per scroll in the middle of the page, then roles, a strip of films and the CV.',
      'A small header follows along; /lab/l/work and /lab/l/cv scroll to their section.',
      'The full films page stays its own page, one click from the strip.',
    ],
    sample: (
      <p className="hub-sample hub-sample--l">
        01 Work <span>·</span> 02 Films <span>·</span> 03 CV
      </p>
    ),
  },
  {
    id: 'm',
    name: 'M — Drawing, annotated',
    kind: 'From B · callouts drawn onto the real objects',
    points: [
      'Home is an exploded view: the badges, a DVD and the CV with leader lines and numbered callouts ① ② ③, which are the links.',
      'Work: all three badges, each with a callout line to its label (role and dates).',
      'CV: the page with callouts to its sections, then B’s spec-sheet tables.',
    ],
    sample: <p className="hub-sample hub-sample--m">① WORK ——— ●</p>,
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
          <h1>Explorations</h1>
          <p className="hub-lede">
            Same content, same badges and films, different sites. A and B are the first round; I to M are new variations on them. Each has a home page, Work, Films and a CV.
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
