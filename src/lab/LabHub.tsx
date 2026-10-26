import React from 'react';
import { Link } from 'react-router-dom';
import { useSiteTheme } from '@/lib/theme';
import { useLabPage } from './shared';
import './lab.css';
import './hub.css';

const EXPLORATIONS = [
  {
    id: 'a1',
    name: 'A1 — Inline logos',
    kind: 'A, centered, with the company logos in the sentence',
    points: [
      'The sentence is centered; Microsoft, CERN and ETH Zürich are their logos, VS Code has its icon, and the film list and CV have small pictures.',
      'Work: the badges on the right and what I did in each role on the left (under the badges on phones), then project cards.',
      'CV: both pages side by side (swiped on phones), Designed / ATS-friendly, downloads, then the CV as text.',
      'Newest: the CV is the cover sheet (both versions as tiles to read or download; the text folds into sections on phones), and the projects under Work are a bento with ten ways to write each tile’s big line. Switch with the pill at the bottom left.',
    ],
    variations: [
      ['CV', '/cv?v=', ['Single sheet', 'Web CV + PDF card', 'Timeline', 'Cover sheet (default)', 'Compare the versions']],
      [
        'Projects',
        '/work?p=',
        [
          'Short name',
          'Full title',
          'What it is',
          'What it does',
          'Result as a pill',
          'The problem',
          'My part',
          'The years',
          'One sentence',
          'Name + facts strip',
        ],
      ],
    ] as [string, string, string[]][],
    sample: (
      <p className="hub-sample hub-sample--a">
        at <em>Microsoft</em>, <em>CERN</em>
      </p>
    ),
  },
  {
    id: 'a1b',
    name: 'A1b — Top and index',
    kind: 'Newest · A1 with a big index in the thumb’s reach',
    points: [
      'On phones the sentence starts at the top, left-aligned; Work, Films and CV are big rows at the bottom, each with its picture.',
      'On desktop: the centered sentence with the three rows under it.',
    ],
    sample: <p className="hub-sample hub-sample--j">Work → · Films → · CV →</p>,
  },
  {
    id: 'a1c',
    name: 'A1c — Logo list',
    kind: 'Newest · the home page as a table of contents',
    points: [
      'Your name and a line, then one row per company with its logo, role and years (each opens its badge), then Films and CV.',
      'The same centered column on phones and desktop.',
    ],
    sample: <p className="hub-sample hub-sample--k">Microsoft ······ 2026</p>,
  },
  {
    id: 'a1d',
    name: 'A1d — Thumb zone',
    kind: 'Newest · badges on top, sentence and buttons at the bottom',
    points: [
      'The three badges hang small at the top; the sentence and three big Work · Films · CV buttons sit low on a phone, where the thumb is.',
      'On desktop: badges, sentence and buttons, centered.',
    ],
    sample: <p className="hub-sample hub-sample--h"><span>Work</span><span>Films</span><span>CV</span></p>,
  },
  {
    id: 'a2',
    name: 'A2 — Preview cards',
    kind: 'New · A, centered, with three cards under the sentence',
    points: [
      'Under the sentence, three cards always show what is behind each page: the badges, the films, the CV (swiped on phones).',
      'Same work page as A1.',
      'CV: the real PDF on desktop next to its downloads; the pages as images on phones; then the text.',
    ],
    sample: <p className="hub-sample hub-sample--h"><span>Work</span><span>Films</span><span>CV</span></p>,
  },
  {
    id: 'a3',
    name: 'A3 — Tap to reveal',
    kind: 'New · A, centered; on phones a tapped word opens its picture',
    points: [
      'On desktop the picture follows the pointer, as in A. On phones, tapping a word opens its picture under the sentence, with a button to the page.',
      'Same work page as A1.',
      'CV: one page at a time like a reader, with arrows or a swipe, and a download bar fixed at the bottom on phones; then the text.',
    ],
    sample: <p className="hub-sample hub-sample--j">Tap <em>CERN</em> to see it</p>,
  },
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
            Same content, same badges and films, different sites. A1b–A1d are the newest: three phone layouts of A1, with the logos. A1–A3 are A centered and made for phones, sharing a new work page. A and B are the first round; I to M are variations on them. Each has a home page, Work, Films and a CV.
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
              {'variations' in exploration &&
                exploration.variations?.map(([label, path, names]) => (
                  <p key={label} className="hub-pages">
                    <span>{label}:</span>
                    {names.map((name, index) => (
                      <Link key={name} to={`/lab/${exploration.id}${path}${index + 1}`}>
                        {index + 1} · {name}
                      </Link>
                    ))}
                  </p>
                ))}
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
};

export default LabHub;
