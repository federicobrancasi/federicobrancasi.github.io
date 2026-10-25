import React, { useCallback, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { HelloIntro } from '@/components/intro/HelloIntro';
import { useHelloIntro } from '@/components/intro/useHelloIntro';
import { N as FILM_COUNT } from '@/components/movies/engine/films';
import { PERSONAL_INFO } from '@/constants';
import { badgeEntries } from '@/content/badges';
import { PREVIEW_POSTERS } from '../shared';
import { workPath, CV_FILES, CV_PICTURE, POSTERS, badgePicture, useAvPage, useCanHover, useMedia, type CvFile, type Picture } from '../av/data';
import { AvFilms, CvSwitch, CvText, Follower, Footer, Header } from '../av/shell';
import { AvWork } from '../av/Work';
import './a2.css';

const VARIANT = 'a2';
const BASE = '/lab/a2';

const Word: React.FC<{ to: string; picture: Picture; onPicture: (picture: Picture | null) => void; children: React.ReactNode }> = ({
  to,
  picture,
  onPicture,
  children,
}) => (
  <Link
    to={to}
    className="av-word"
    onPointerEnter={(event) => event.pointerType === 'mouse' && onPicture(picture)}
    onPointerLeave={() => onPicture(null)}
  >
    {children}
  </Link>
);

/** Three cards under the sentence, always visible: what's behind each page, at a glance. */
const Cards: React.FC = () => (
  <nav className="a2-cards" aria-label="Pages">
    <Link to={`${BASE}/work`} className="a2-card a2-card--work">
      <span className="a2-card-art" aria-hidden="true">
        {badgeEntries.map((badge, index) =>
          badge.artwork.kind === 'photo' ? (
            <img
              key={badge.id}
              src={badge.artwork.front}
              alt=""
              data-i={index}
              data-wide={badge.orientation === 'landscape' || undefined}
            />
          ) : null,
        )}
      </span>
      <span className="a2-card-text">
        <span className="a2-card-title">Work</span>
        <span className="a2-card-note">Microsoft, CERN, ETH Zürich</span>
      </span>
    </Link>
    <Link to={`${BASE}/films`} className="a2-card a2-card--films">
      <span className="a2-card-art" aria-hidden="true">
        {PREVIEW_POSTERS.slice(0, 5).map((src, index) => (
          <img key={src} src={src} alt="" style={{ '--i': index } as React.CSSProperties} />
        ))}
      </span>
      <span className="a2-card-text">
        <span className="a2-card-title">Films</span>
        <span className="a2-card-note">{FILM_COUNT} on DVD, with trailers</span>
      </span>
    </Link>
    <Link to={`${BASE}/cv`} className="a2-card a2-card--cv">
      <span className="a2-card-art" aria-hidden="true">
        <img src="/cv/professional-1.webp" alt="" />
      </span>
      <span className="a2-card-text">
        <span className="a2-card-title">CV</span>
        <span className="a2-card-note">Read it here, or download the PDF</span>
      </span>
    </Link>
  </nav>
);

const Home: React.FC = () => {
  useAvPage(VARIANT, 'Federico Brancasi');
  const [intro, introDone] = useHelloIntro('hello:lab-a2');
  const [picture, setPicture] = useState<Picture | null>(null);
  const onPicture = useCallback((next: Picture | null) => setPicture(next), []);
  const canHover = useCanHover();

  return (
    <div className="av av-home">
      {intro && <HelloIntro variant="script" onDone={introDone} />}
      <div className="lab-grain" />
      <Header base={BASE} />
      <main className="av-home-main a2-home-main">
        <h1 className="av-statement">
          I'm Federico, a research engineer at{' '}
          <Word to={workPath(BASE, 'microsoft')} picture={badgePicture('microsoft')} onPicture={onPicture}>
            Microsoft
          </Word>{' '}
          in Zürich, working on AI in VS Code. Before that, machine learning research at{' '}
          <Word to={workPath(BASE, 'cern')} picture={badgePicture('cern')} onPicture={onPicture}>
            CERN
          </Word>{' '}
          and{' '}
          <Word to={workPath(BASE, 'eth')} picture={badgePicture('eth')} onPicture={onPicture}>
            ETH Zürich
          </Word>
          .
        </h1>
        <p className="av-statement av-statement--second">
          Here you'll also find{' '}
          <Word to={`${BASE}/films`} picture={POSTERS} onPicture={onPicture}>
            the films I love
          </Word>
          , as a cinephile, and{' '}
          <Word to={`${BASE}/cv`} picture={CV_PICTURE} onPicture={onPicture}>
            my CV
          </Word>
          .
        </p>
        <Cards />
      </main>
      <Footer />
      {canHover && <Follower picture={picture} posters={PREVIEW_POSTERS} />}
    </div>
  );
};

// ------------------------------------------------------------------ cv: the real PDF on desktop

const CV: React.FC = () => {
  useAvPage(VARIANT, 'CV | Federico Brancasi');
  const [version, setVersion] = useState<CvFile['id']>('professional');
  const file = CV_FILES.find((candidate) => candidate.id === version) ?? CV_FILES[0];
  const desktop = useMedia('(min-width: 980px)');

  return (
    <div className="av">
      <div className="lab-grain" />
      <Header base={BASE} solid />
      <main className="a2-cv">
        <aside className="a2-cv-side">
          <p className="av-kicker">CV</p>
          <h1 className="av-h1">Curriculum vitae</h1>
          <p className="av-lede">
            Research engineer at Microsoft in Zürich. Before that, machine learning research at CERN and ETH Zürich.
          </p>
          <CvSwitch value={version} onChange={setVersion} />
          <ul className="a2-downloads">
            {CV_FILES.map((candidate) => (
              <li key={candidate.id}>
                <a href={candidate.pdf} download data-current={candidate.id === version || undefined}>
                  <span>
                    <strong>{candidate.label} PDF</strong>
                    <span className="av-dim">{candidate.note}</span>
                  </span>
                  <span aria-hidden="true">↓</span>
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${PERSONAL_INFO.email}`}>
                <span>
                  <strong>Email</strong>
                  <span className="av-dim">{PERSONAL_INFO.email}</span>
                </span>
                <span aria-hidden="true">→</span>
              </a>
            </li>
          </ul>
        </aside>

        <div className="a2-viewer" key={file.id}>
          {desktop ? (
            <object data={`${file.pdf}#view=FitH&toolbar=0&navpanes=0`} type="application/pdf" className="a2-pdf" aria-label={`${file.label} CV`}>
              {file.pages.map((src, index) => (
                <img key={src} src={src} alt={`${file.label} CV, page ${index + 1}`} className="av-paper" />
              ))}
            </object>
          ) : (
            file.pages.map((src, index) => (
              <img
                key={src}
                src={src}
                alt={`${file.label} CV, page ${index + 1} of ${file.pages.length}`}
                className="av-paper a2-page"
                style={{ aspectRatio: String(file.ratio) }}
              />
            ))
          )}
        </div>
      </main>
      <div className="av-column">
        <CvText />
      </div>
      <Footer />
    </div>
  );
};

const VariationA2: React.FC = () => (
  <Routes>
    <Route index element={<Home />} />
    <Route path="work" element={<AvWork variant={VARIANT} base={BASE} />} />
    <Route path="films" element={<AvFilms variant={VARIANT} base={BASE} />} />
    <Route path="cv" element={<CV />} />
  </Routes>
);

export default VariationA2;
