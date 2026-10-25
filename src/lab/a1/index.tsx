import React, { useCallback, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { HelloIntro } from '@/components/intro/HelloIntro';
import { useHelloIntro } from '@/components/intro/useHelloIntro';
import { PERSONAL_INFO } from '@/constants';
import { PREVIEW_POSTERS } from '../shared';
import { CV_FILES, CV_PICTURE, POSTERS, badgePicture, useAvPage, useCanHover, type CvFile, type Picture } from '../av/data';
import { AvFilms, CvSwitch, CvText, Follower, Footer, Header } from '../av/shell';
import { AvWork } from '../av/Work';
import './a1.css';

const VARIANT = 'a1';
const BASE = '/lab/a1';

/** A linked word in the sentence, optionally led by a small logo; on desktop it shows a picture by the pointer. */
const Word: React.FC<{
  to: string;
  picture: Picture;
  logo?: string;
  logoOnly?: boolean;
  label: string;
  onPicture: (picture: Picture | null) => void;
  children?: React.ReactNode;
}> = ({ to, picture, logo, logoOnly, label, onPicture, children }) => (
  <Link
    to={to}
    className="av-word a1-word"
    aria-label={logoOnly ? label : undefined}
    onPointerEnter={(event) => event.pointerType === 'mouse' && onPicture(picture)}
    onPointerLeave={() => onPicture(null)}
  >
    {logo && <img src={logo} alt="" className={logoOnly ? 'a1-logo a1-logo--word' : 'a1-logo'} aria-hidden="true" />}
    {children}
  </Link>
);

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
        <h1 className="av-statement">
          I'm Federico, a research engineer at{' '}
          <Word to={`${BASE}/work`} picture={badgePicture('microsoft')} logo="/badges/logo-microsoft.svg" label="Microsoft" onPicture={onPicture}>
            Microsoft
          </Word>{' '}
          in Zürich, working on AI in VS Code. Before that, machine learning research at{' '}
          <Word to={`${BASE}/work`} picture={badgePicture('cern')} logo="/badges/logo-cern.svg" label="CERN" onPicture={onPicture}>
            CERN
          </Word>{' '}
          and{' '}
          <Word
            to={`${BASE}/work`}
            picture={badgePicture('eth')}
            logo="/badges/logo-eth.svg"
            logoOnly
            label="ETH Zürich"
            onPicture={onPicture}
          />
          .
        </h1>
        <p className="av-statement av-statement--second">
          On this site you'll also find{' '}
          <Word to={`${BASE}/films`} picture={POSTERS} label="my film list" onPicture={onPicture}>
            my film list
          </Word>
          , because I'm a cinephile, and{' '}
          <Word to={`${BASE}/cv`} picture={CV_PICTURE} label="my CV" onPicture={onPicture}>
            my CV
          </Word>
          .
        </p>
      </main>
      <Footer />
      {canHover && <Follower picture={picture} posters={PREVIEW_POSTERS} />}
    </div>
  );
};

// ------------------------------------------------------------------ cv: a page viewer

const CV: React.FC = () => {
  useAvPage(VARIANT, 'CV | Federico Brancasi');
  const [version, setVersion] = useState<CvFile['id']>('professional');
  const file = CV_FILES.find((candidate) => candidate.id === version) ?? CV_FILES[0];
  const other = CV_FILES.find((candidate) => candidate.id !== version) ?? CV_FILES[1];

  return (
    <div className="av">
      <div className="lab-grain" />
      <Header base={BASE} solid />
      <main className="a1-cv">
        <header className="a1-cv-head">
          <p className="av-kicker">CV</p>
          <h1 className="av-h1">Curriculum vitae</h1>
          <p className="av-lede">
            Two pages, in two versions: one designed to be read, and an ATS-friendly one for application forms.
          </p>
          <CvSwitch value={version} onChange={setVersion} />
        </header>

        <div className="a1-pages" key={file.id}>
          {file.pages.map((src, index) => (
            <a key={src} href={file.pdf} target="_blank" rel="noopener noreferrer" className="a1-page">
              <img
                src={src}
                alt={`${file.label} CV, page ${index + 1} of ${file.pages.length}`}
                className="av-paper"
                style={{ aspectRatio: String(file.ratio) }}
              />
              <span className="a1-page-no">
                {index + 1} / {file.pages.length}
              </span>
            </a>
          ))}
        </div>

        <div className="a1-actions">
          <a className="av-button" href={file.pdf} download>
            Download the {file.label.toLowerCase()} PDF ↓
          </a>
          <a className="av-button av-button--line" href={other.pdf} download>
            {other.label} version ↓
          </a>
          <a className="av-link a1-mail" href={`mailto:${PERSONAL_INFO.email}`}>
            {PERSONAL_INFO.email}
          </a>
        </div>

        <div className="av-column">
          <CvText />
        </div>
      </main>
      <Footer />
    </div>
  );
};

const VariationA1: React.FC = () => (
  <Routes>
    <Route index element={<Home />} />
    <Route path="work" element={<AvWork variant={VARIANT} base={BASE} />} />
    <Route path="films" element={<AvFilms variant={VARIANT} base={BASE} />} />
    <Route path="cv" element={<CV />} />
  </Routes>
);

export default VariationA1;
