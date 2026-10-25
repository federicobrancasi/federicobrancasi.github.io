import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { HelloIntro } from '@/components/intro/HelloIntro';
import { useHelloIntro } from '@/components/intro/useHelloIntro';
import { N as FILM_COUNT } from '@/components/movies/engine/films';
import { PERSONAL_INFO } from '@/constants';
import { badgeEntries } from '@/content/badges';
import { PREVIEW_POSTERS } from '../shared';
import { workPath, CV_FILES, CV_PICTURE, POSTERS, badgePicture, useAvPage, useCanHover, type CvFile, type Picture } from '../av/data';
import { AvFilms, CvSwitch, CvText, Follower, Footer, Header } from '../av/shell';
import { AvWork } from '../av/Work';
import './a3.css';

const VARIANT = 'a3';
const BASE = '/lab/a3';

type Reveal = 'microsoft' | 'cern' | 'eth' | 'films' | 'cv';

const REVEALS: Record<Reveal, { to: string; picture: Picture; open: string; note: string }> = {
  microsoft: { to: workPath(BASE, 'microsoft'), picture: badgePicture('microsoft'), open: 'See my work', note: 'Research Engineer · 2026 – now' },
  cern: { to: workPath(BASE, 'cern'), picture: badgePicture('cern'), open: 'See my work', note: 'Machine Learning Researcher · 2025 – 2026' },
  eth: { to: workPath(BASE, 'eth'), picture: badgePicture('eth'), open: 'See my work', note: 'Machine Learning Researcher · 2025' },
  films: { to: `${BASE}/films`, picture: POSTERS, open: 'Open the films', note: `${FILM_COUNT} films on DVD, with trailers` },
  cv: { to: `${BASE}/cv`, picture: CV_PICTURE, open: 'Open the CV', note: 'Two pages, as a PDF too' },
};

/**
 * A linked word: with a mouse it's a link that shows its picture by the pointer; on a touch screen, a first tap opens
 * its picture under the sentence, and the picture's button goes to the page.
 */
const Word: React.FC<{
  id: Reveal;
  canHover: boolean;
  open: Reveal | null;
  onOpen: (id: Reveal | null) => void;
  onPicture: (picture: Picture | null) => void;
  children: React.ReactNode;
}> = ({ id, canHover, open, onOpen, onPicture, children }) => {
  const reveal = REVEALS[id];
  if (canHover) {
    return (
      <Link
        to={reveal.to}
        className="av-word"
        onPointerEnter={() => onPicture(reveal.picture)}
        onPointerLeave={() => onPicture(null)}
      >
        {children}
      </Link>
    );
  }
  return (
    <button
      type="button"
      className="av-word a3-word"
      aria-expanded={open === id}
      aria-controls="a3-reveal"
      onClick={() => onOpen(open === id ? null : id)}
    >
      {children}
    </button>
  );
};

/** The tapped word's picture, opened under the sentence, with a way to its page. */
const RevealPanel: React.FC<{ id: Reveal; onClose: () => void }> = ({ id, onClose }) => {
  const reveal = REVEALS[id];
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [id]);
  const badge = badgeEntries.find((entry) => entry.id === id);
  return (
    <div ref={ref} id="a3-reveal" className="a3-reveal" key={id}>
      <div className="a3-reveal-art" data-kind={id}>
        {'posters' in reveal.picture ? (
          PREVIEW_POSTERS.slice(0, 4).map((src, index) => (
            <img key={src} src={src} alt="" style={{ '--i': index } as React.CSSProperties} />
          ))
        ) : (
          <img src={reveal.picture.src} alt="" data-shape={reveal.picture.shape} />
        )}
      </div>
      <div className="a3-reveal-text">
        <p className="a3-reveal-title">{badge ? badge.org : id === 'films' ? 'Films' : 'CV'}</p>
        <p className="av-dim">{reveal.note}</p>
        <Link to={reveal.to} className="av-button a3-reveal-open">
          {reveal.open} →
        </Link>
      </div>
      <button type="button" className="a3-reveal-close" onClick={onClose} aria-label="Close">
        ×
      </button>
    </div>
  );
};

const Home: React.FC = () => {
  useAvPage(VARIANT, 'Federico Brancasi');
  const [intro, introDone] = useHelloIntro('hello:lab-a3');
  const canHover = useCanHover();
  const [picture, setPicture] = useState<Picture | null>(null);
  const [open, setOpen] = useState<Reveal | null>(null);
  const onPicture = useCallback((next: Picture | null) => setPicture(next), []);
  const word = { canHover, open, onOpen: setOpen, onPicture };

  return (
    <div className="av av-home">
      {intro && <HelloIntro variant="script" onDone={introDone} />}
      <div className="lab-grain" />
      <Header base={BASE} />
      <main className="av-home-main a3-home-main">
        <h1 className="av-statement">
          I'm Federico, a research engineer at{' '}
          <Word id="microsoft" {...word}>
            Microsoft
          </Word>{' '}
          in Zürich, working on AI in VS Code. Before that, machine learning research at{' '}
          <Word id="cern" {...word}>
            CERN
          </Word>{' '}
          and{' '}
          <Word id="eth" {...word}>
            ETH Zürich
          </Word>
          .
        </h1>
        <p className="av-statement av-statement--second">
          I'm also a cinephile, so you'll find{' '}
          <Word id="films" {...word}>
            the films I keep
          </Word>{' '}
          here, next to{' '}
          <Word id="cv" {...word}>
            my CV
          </Word>
          .
        </p>
        {!canHover && (open ? <RevealPanel id={open} onClose={() => setOpen(null)} /> : <p className="a3-hint">Tap a word to see it</p>)}
      </main>
      <Footer />
      {canHover && <Follower picture={picture} posters={PREVIEW_POSTERS} />}
    </div>
  );
};

// ------------------------------------------------------------------ cv: a document reader

const CV: React.FC = () => {
  useAvPage(VARIANT, 'CV | Federico Brancasi');
  const [version, setVersion] = useState<CvFile['id']>('professional');
  const [page, setPage] = useState(0);
  const file = CV_FILES.find((candidate) => candidate.id === version) ?? CV_FILES[0];
  const touch = useRef<number | null>(null);
  const last = file.pages.length - 1;
  const go = useCallback((next: number) => setPage(Math.max(0, Math.min(last, next))), [last]);

  useEffect(() => setPage(0), [version]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') go(page + 1);
      if (event.key === 'ArrowLeft') go(page - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, page]);

  return (
    <div className="av a3-cv-page">
      <div className="lab-grain" />
      <Header base={BASE} solid />
      <main className="a3-cv">
        <header className="a3-cv-head">
          <p className="av-kicker">CV</p>
          <h1 className="av-h1">Curriculum vitae</h1>
          <CvSwitch value={version} onChange={setVersion} />
        </header>

        <div className="a3-reader">
          <button type="button" className="a3-turn" onClick={() => go(page - 1)} disabled={page === 0} aria-label="Previous page">
            ←
          </button>
          <figure
            className="a3-sheet"
            onTouchStart={(event) => (touch.current = event.touches[0].clientX)}
            onTouchEnd={(event) => {
              if (touch.current === null) return;
              const dx = event.changedTouches[0].clientX - touch.current;
              touch.current = null;
              if (Math.abs(dx) > 40) go(page + (dx < 0 ? 1 : -1));
            }}
          >
            <img
              key={`${file.id}-${page}`}
              src={file.pages[page]}
              alt={`${file.label} CV, page ${page + 1} of ${file.pages.length}`}
              className="av-paper"
              style={{ aspectRatio: String(file.ratio) }}
            />
            <figcaption>
              <span className="a3-dots" aria-hidden="true">
                {file.pages.map((src, index) => (
                  <button key={src} type="button" data-on={index === page || undefined} onClick={() => go(index)} tabIndex={-1} />
                ))}
              </span>
              Page {page + 1} of {file.pages.length} · {file.label}
            </figcaption>
          </figure>
          <button type="button" className="a3-turn" onClick={() => go(page + 1)} disabled={page === last} aria-label="Next page">
            →
          </button>
        </div>

        <div className="a3-bar">
          <a className="av-button" href={file.pdf} download>
            Download PDF ↓
          </a>
          <a className="av-button av-button--line" href={CV_FILES.find((candidate) => candidate.id !== version)?.pdf} download>
            {CV_FILES.find((candidate) => candidate.id !== version)?.label} ↓
          </a>
          <a className="a3-bar-mail av-link" href={`mailto:${PERSONAL_INFO.email}`}>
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

const VariationA3: React.FC = () => (
  <Routes>
    <Route index element={<Home />} />
    <Route path="work" element={<AvWork variant={VARIANT} base={BASE} />} />
    <Route path="films" element={<AvFilms variant={VARIANT} base={BASE} />} />
    <Route path="cv" element={<CV />} />
  </Routes>
);

export default VariationA3;
