import React, { useCallback, useRef, useState } from 'react';
import { PERSONAL_INFO } from '@/constants';
import { useAvPage, type CvFile } from '../data';
import { CvSwitch, CvText, Footer, Header } from '../shell';
import { Reader } from '../Reader';
import { fileById } from './data';
import './cv.css';

/** 1 · Single sheet: one large page, turned like paper, with the actions in a floating bar. */
export const Cv1: React.FC<{ variant: string; base: string }> = ({ variant, base }) => {
  useAvPage(variant, 'CV | Federico Brancasi');
  const [version, setVersion] = useState<CvFile['id']>('professional');
  const [page, setPage] = useState(0);
  const [turn, setTurn] = useState<'next' | 'prev' | null>(null);
  const [reading, setReading] = useState(false);
  const touch = useRef<number | null>(null);
  const file = fileById(version);
  const last = file.pages.length - 1;

  const go = useCallback(
    (next: number) => {
      if (next < 0 || next > last || next === page) return;
      setTurn(next > page ? 'next' : 'prev');
      setPage(next);
    },
    [last, page],
  );

  return (
    <div className="av cv1">
      <div className="lab-grain" />
      <Header base={base} solid />
      <main className="cv1-main">
        <header className="cv1-head">
          <h1 className="av-h1 cv1-title">Curriculum vitae</h1>
          <CvSwitch
            value={version}
            onChange={(id) => {
              setVersion(id);
              setPage(0);
              setTurn(null);
            }}
          />
        </header>

        <div className="cv1-desk">
          <button type="button" className="cv1-edge cv1-edge--prev" onClick={() => go(page - 1)} disabled={page === 0} aria-label="Previous page">
            ←
          </button>
          <figure
            className="cv1-sheet"
            style={{ aspectRatio: String(file.ratio) }}
            onTouchStart={(event) => (touch.current = event.touches[0].clientX)}
            onTouchEnd={(event) => {
              if (touch.current === null) return;
              const dx = event.changedTouches[0].clientX - touch.current;
              touch.current = null;
              if (Math.abs(dx) > 40) go(page + (dx < 0 ? 1 : -1));
            }}
          >
            {/* The pages under the top one, as a stack's edges. */}
            {page < last && <span className="cv1-under" aria-hidden="true" />}
            <button type="button" className="cv1-page" onClick={() => setReading(true)} aria-label={`Read page ${page + 1} full screen`}>
              <img
                key={`${file.id}-${page}`}
                src={file.pages[page]}
                alt={`${file.label} CV, page ${page + 1} of ${file.pages.length}`}
                className="av-paper"
                data-turn={turn ?? undefined}
              />
            </button>
          </figure>
          <button type="button" className="cv1-edge cv1-edge--next" onClick={() => go(page + 1)} disabled={page === last} aria-label="Next page">
            →
          </button>
        </div>
        <p className="cv1-count">
          Page {page + 1} of {file.pages.length} · tap the page to read it full screen
        </p>
      </main>

      <div className="av-column">
        <CvText />
      </div>
      <Footer />

      <div className="cv1-bar">
        <a className="av-button" href={file.pdf} download>
          Download PDF
        </a>
        <a className="av-button av-button--line" href={file.pdf} target="_blank" rel="noopener noreferrer">
          Open ↗
        </a>
        <a className="av-button av-button--line cv1-mail" href={`mailto:${PERSONAL_INFO.email}`}>
          Email
        </a>
      </div>

      {reading && <Reader file={file} page={page} onPage={(next) => setPage(Math.max(0, Math.min(last, next)))} onClose={() => setReading(false)} />}
    </div>
  );
};
