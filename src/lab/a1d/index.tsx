import React, { useCallback, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { HelloIntro } from '@/components/intro/HelloIntro';
import { useHelloIntro } from '@/components/intro/useHelloIntro';
import { PREVIEW_POSTERS } from '../shared';
import { useAvPage, useCanHover, type Picture } from '../av/data';
import { AvCv } from '../av/CvPages';
import { BadgeFan, CvThumb, PosterFan, Sentence } from '../av/inline';
import { AvFilms, Follower, Footer, Header } from '../av/shell';
import { AvWork } from '../av/Work';
import './a1d.css';

const VARIANT = 'a1d';
const BASE = '/lab/a1d';

/** The badges hang quietly at the top; the sentence and three big buttons sit at the bottom, where the thumb is. */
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
      <main className="av-home-main a1d-main">
        <Link to={`${BASE}/work`} className="a1d-hero" aria-label="Work">
          <BadgeFan />
        </Link>
        <div className="a1d-bottom">
          <Sentence base={BASE} onPicture={onPicture} cycle={canHover} />
          <nav className="a1d-pills" aria-label="Pages">
            <Link to={`${BASE}/work`} className="a1d-pill">
              Work
            </Link>
            <Link to={`${BASE}/films`} className="a1d-pill">
              <PosterFan /> Films
            </Link>
            <Link to={`${BASE}/cv`} className="a1d-pill">
              <CvThumb /> CV
            </Link>
          </nav>
        </div>
      </main>
      <Footer />
      {canHover && <Follower picture={picture} posters={PREVIEW_POSTERS} />}
    </div>
  );
};

const VariationA1d: React.FC = () => (
  <Routes>
    <Route index element={<Home />} />
    <Route path="work" element={<AvWork variant={VARIANT} base={BASE} />} />
    <Route path="films" element={<AvFilms variant={VARIANT} base={BASE} />} />
    <Route path="cv" element={<AvCv variant={VARIANT} base={BASE} />} />
  </Routes>
);

export default VariationA1d;
