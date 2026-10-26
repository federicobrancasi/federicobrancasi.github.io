import React from 'react';
import { Link } from 'react-router-dom';
import { useSiteTheme } from '@/lib/theme';
import { useLabPage } from './shared';
import './lab.css';
import './hub.css';

const EXPLORATIONS = [
  {
    id: 'a1',
    name: 'A1',
    kind: 'Monochrome editorial, centered, with the company logos in the sentence',
    points: [
      'The sentence is centered; Microsoft, CERN and ETH Zürich are their logos, VS Code has its icon, and the film list and CV have small pictures.',
      'Work: the badges on the right and what I did in each role on the left (under the badges on phones), then the projects.',
      'CV: the cover sheet, with the two versions to download and the CV as text, a logo next to every entry.',
      'Work: HyDRA (EMNLP 2026) across the top of the projects, and seven ways to show each project with the problem it answers. Switch with the pill at the bottom left.',
    ],
    variations: [
      ['CV', '/cv?v=', ['Single sheet', 'Web CV + PDF card', 'Timeline', 'Cover sheet (default)', 'Compare the versions']],
      ['CV text', '/cv?t=', ['Timeline', 'Cards', 'Like the PDF', 'Compact', 'Index', 'Years', 'git log', 'Exhibition', 'Wall', 'Story', 'Shelves', 'Spotlight', 'Map', 'Big type', 'Stacked cards', 'Horizon', 'Spotlight bento', 'Swiss poster', 'Orbit', 'Reveal', 'Brand tint', 'Boarding passes']],
      [
        'Projects',
        '/work?p=',
        [
          'The problem',
          'Problem → So I built',
          'Title, then the problem',
          'Short name + problem',
          'Split',
          'Problem + footer bar',
          'Clean titles',
        ],
      ],
    ] as [string, string, string[]][],
    sample: (
      <p className="hub-sample hub-sample--a">
        at <em>Microsoft</em>, <em>CERN</em>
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
          <h1>Explorations</h1>
          <p className="hub-lede">
            The redesign, A1: a home page, Work, Films and a CV, made for phones first. The CV and the projects under Work have
            versions to compare, linked below. Add <code>?intro</code> to the home page to replay its hello.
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
