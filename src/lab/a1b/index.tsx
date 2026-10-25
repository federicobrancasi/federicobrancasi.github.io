import React, { useCallback, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { HelloIntro } from '@/components/intro/HelloIntro';
import { useHelloIntro } from '@/components/intro/useHelloIntro';
import { N as FILM_COUNT } from '@/components/movies/engine/films';
import { PREVIEW_POSTERS } from '../shared';
import { useAvPage, useCanHover, type Picture } from '../av/data';
import { AvCv } from '../av/CvPages';
import { BadgeFan, CvThumb, PosterFan, Sentence } from '../av/inline';
import { AvFilms, Follower, Footer, Header } from '../av/shell';
import { AvWork } from '../av/Work';
import './a1b.css';

const VARIANT = 'a1b';
const BASE = '/lab/a1b';

const INDEX = [
  { to: 'work', label: 'Work', note: 'Microsoft, CERN, ETH Zürich', art: <BadgeFan /> },
  { to: 'films', label: 'Films', note: `${FILM_COUNT} on DVD, with trailers`, art: <PosterFan /> },
  { to: 'cv', label: 'CV', note: 'Designed or ATS-friendly PDF', art: <CvThumb /> },
];

/** The sentence at the top, and the pages as a big index underneath: in the thumb's reach on phones. */
const Home: React.FC = () => {
  useAvPage(VARIANT, 'Federico Brancasi');
  const [intro, introDone] = useHelloIntro(`hello:lab-${VARIANT}`);
  const [picture, setPicture] = useState<Picture | null>(null);
  const onPicture = useCallback((next: Picture | null) => setPicture(next), []);
  const canHover = useCanHover();

  return (
    <div className="av av-home">
      {intro && <HelloIntro variant="script" onDone={introDone} />}
      <div className="lab-grain" />
      <Header base={BASE} />
      <main className="av-home-main a1b-main">
        <div className="a1b-top">
          <Sentence base={BASE} onPicture={onPicture} cycle={canHover} />
        </div>
        <nav className="a1b-index" aria-label="Pages">
          {INDEX.map((item, index) => (
            <Link key={item.to} to={`${BASE}/${item.to}`} className="a1b-row" style={{ '--d': `${0.3 + index * 0.07}s` } as React.CSSProperties}>
              <span className="a1b-art">{item.art}</span>
              <span className="a1b-text">
                <span className="a1b-label">{item.label}</span>
                <span className="a1b-note">{item.note}</span>
              </span>
              <span className="a1b-arrow" aria-hidden="true">
                →
              </span>
            </Link>
          ))}
        </nav>
      </main>
      <Footer />
      {canHover && <Follower picture={picture} posters={PREVIEW_POSTERS} />}
    </div>
  );
};

const VariationA1b: React.FC = () => (
  <Routes>
    <Route index element={<Home />} />
    <Route path="work" element={<AvWork variant={VARIANT} base={BASE} />} />
    <Route path="films" element={<AvFilms variant={VARIANT} base={BASE} />} />
    <Route path="cv" element={<AvCv variant={VARIANT} base={BASE} />} />
  </Routes>
);

export default VariationA1b;
