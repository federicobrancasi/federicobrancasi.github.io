import React, { useCallback, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { HelloIntro } from '@/components/intro/HelloIntro';
import { useHelloIntro } from '@/components/intro/useHelloIntro';
import { N as FILM_COUNT } from '@/components/movies/engine/films';
import { badgeEntries } from '@/content/badges';
import { PREVIEW_POSTERS, yearSpan } from '../shared';
import { CV_PICTURE, POSTERS, badgePicture, useAvPage, useCanHover, workPath, type Picture } from '../av/data';
import { AvCv } from '../av/CvPages';
import { CvThumb, InlineLogo, PosterFan, VsCode } from '../av/inline';
import { AvFilms, Follower, Footer, Header } from '../av/shell';
import { AvWork } from '../av/Work';
import './a1c.css';

const VARIANT = 'a1c';
const BASE = '/lab/a1c';

/** A row of the list: a picture or logo on the left, what it is on the right; with a mouse, a bigger picture follows. */
const Row: React.FC<{
  to: string;
  picture: Picture;
  onPicture: (picture: Picture | null) => void;
  lead: React.ReactNode;
  title?: string;
  note: React.ReactNode;
  delay: number;
}> = ({ to, picture, onPicture, lead, title, note, delay }) => (
  <Link
    to={to}
    className="a1c-row"
    style={{ '--d': `${delay}s` } as React.CSSProperties}
    onPointerEnter={(event) => event.pointerType === 'mouse' && onPicture(picture)}
    onPointerLeave={() => onPicture(null)}
  >
    <span className="a1c-lead">{lead}</span>
    {title && <span className="a1c-title">{title}</span>}
    <span className="a1c-note">{note}</span>
    <span className="a1c-arrow" aria-hidden="true">
      →
    </span>
  </Link>
);

/** A table of contents: who I am in a line, then one row per place I've worked and one each for the films and CV. */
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
      <main className="av-home-main a1c-main">
        <header className="a1c-head">
          <h1 className="a1c-name">Federico Brancasi</h1>
          <p className="a1c-line">
            Research engineer in Zürich, working on AI in{' '}
            <VsCode />. A cinephile, too.
          </p>
        </header>

        <section className="a1c-group" aria-labelledby="a1c-work">
          <h2 id="a1c-work" className="a1c-group-title">
            Work
          </h2>
          {badgeEntries.map((badge, index) => (
            <Row
              key={badge.id}
              to={workPath(BASE, badge.id)}
              picture={badgePicture(badge.id)}
              onPicture={onPicture}
              lead={
                <>
                  <InlineLogo id={badge.id} />
                  {badge.id === 'cern' && <span className="il-cern-name">CERN</span>}
                </>
              }
              note={
                <>
                  {badge.experience.role}
                  <span className="a1c-years">{yearSpan(badge.experience.period, '–')}</span>
                </>
              }
              delay={0.2 + index * 0.06}
            />
          ))}
        </section>

        <section className="a1c-group" aria-labelledby="a1c-more">
          <h2 id="a1c-more" className="a1c-group-title">
            Also here
          </h2>
          <Row
            to={`${BASE}/films`}
            picture={POSTERS}
            onPicture={onPicture}
            lead={<PosterFan cycle={canHover} />}
            title="Films"
            note={`The ${FILM_COUNT} I keep on DVD`}
            delay={0.4}
          />
          <Row
            to={`${BASE}/cv`}
            picture={CV_PICTURE}
            onPicture={onPicture}
            lead={<CvThumb />}
            title="CV"
            note="Designed or ATS-friendly PDF"
            delay={0.46}
          />
        </section>
      </main>
      <Footer />
      {canHover && <Follower picture={picture} posters={PREVIEW_POSTERS} />}
    </div>
  );
};

const VariationA1c: React.FC = () => (
  <Routes>
    <Route index element={<Home />} />
    <Route path="work" element={<AvWork variant={VARIANT} base={BASE} />} />
    <Route path="films" element={<AvFilms variant={VARIANT} base={BASE} />} />
    <Route path="cv" element={<AvCv variant={VARIANT} base={BASE} />} />
  </Routes>
);

export default VariationA1c;
