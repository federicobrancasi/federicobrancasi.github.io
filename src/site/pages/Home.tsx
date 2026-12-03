import React, { useCallback, useState } from 'react';
import { HelloIntro } from '@/components/intro/HelloIntro';
import { useHelloIntro } from '@/components/intro/useHelloIntro';
import { HOME_PICTURES, type Picture } from '../data';
import { Sentence } from '../inline';
import { PAGES, PREVIEW_POSTERS, useCanHover, useSitePage } from '../page';
import { Follower, Footer, Header } from '../shell';

const Home: React.FC = () => {
  useSitePage(PAGES['/']);
  const [intro, introDone] = useHelloIntro('hello:site');
  const [picture, setPicture] = useState<Picture | null>(null);
  const onPicture = useCallback((next: Picture | null) => setPicture(next), []);
  const canHover = useCanHover();

  return (
    <div className="av av-home">
      {intro && <HelloIntro onDone={introDone} />}
      <div className="site-grain" />
      <Header />
      <main className="av-home-main">
        <Sentence onPicture={onPicture} cycle={canHover} />
      </main>
      <Footer />
      {canHover && <Follower picture={picture} posters={PREVIEW_POSTERS} preload={HOME_PICTURES} />}
    </div>
  );
};

export default Home;
