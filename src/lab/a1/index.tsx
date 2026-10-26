import React, { useCallback, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { HelloIntro } from '@/components/intro/HelloIntro';
import { useHelloIntro } from '@/components/intro/useHelloIntro';
import { PREVIEW_POSTERS } from '../shared';
import { useAvPage, useCanHover, type Picture } from '../av/data';
import { AvCv } from '../av/CvPages';
import { Sentence } from '../av/inline';
import { AvFilms, Follower, Footer, Header } from '../av/shell';
import { AvWork } from '../av/Work';

const VARIANT = 'a1';
const BASE = '/lab/a1';

const Home: React.FC = () => {
  useAvPage(VARIANT, 'Federico Brancasi');
  const [intro, introDone] = useHelloIntro('hello:lab-a1');
  const [picture, setPicture] = useState<Picture | null>(null);
  const onPicture = useCallback((next: Picture | null) => setPicture(next), []);
  const canHover = useCanHover();

  return (
    <div className="av av-home">
      {intro && <HelloIntro variant="script" onDone={introDone} />}
      <div className="lab-grain" />
      <Header base={BASE} />
      <main className="av-home-main">
        <Sentence base={BASE} onPicture={onPicture} cycle={canHover} />
      </main>
      <Footer />
      {canHover && <Follower picture={picture} posters={PREVIEW_POSTERS} />}
    </div>
  );
};

const VariationA1: React.FC = () => (
  <Routes>
    <Route index element={<Home />} />
    <Route path="work" element={<AvWork variant={VARIANT} base={BASE} variations />} />
    <Route path="films" element={<AvFilms variant={VARIANT} base={BASE} />} />
    <Route path="cv" element={<AvCv variant={VARIANT} base={BASE} variations />} />
  </Routes>
);

export default VariationA1;
