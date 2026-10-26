import React, { useState } from 'react';
import { PERSONAL_INFO, SOCIAL_LINKS } from '@/constants';
import { CV_FILES, useAvPage, type CvFile } from '../data';
import { OrgLogo } from '../inline';
import { Reader } from '../Reader';
import { CvText, Footer, Header } from '../shell';
import { FOR, WHEN } from './data';
import './cv.css';

/** 4 · Cover sheet: the name big, the two PDFs as tiles with their pages fanned (tap to read, or download), then the text. */
export const Cv4: React.FC<{ variant: string; base: string }> = ({ variant, base }) => {
  useAvPage(variant, 'CV | Federico Brancasi');
  const linkedin = SOCIAL_LINKS.find((link) => link.name === 'LinkedIn');
  const [reading, setReading] = useState<{ id: CvFile['id']; page: number } | null>(null);
  const readFile = CV_FILES.find((file) => file.id === reading?.id) ?? CV_FILES[0];

  return (
    <div className="av cv4">
      <div className="lab-grain" />
      <Header base={base} solid />
      <main className="cv4-main">
        <header className="cv4-hero">
          <p className="av-kicker">Curriculum vitae · 2026</p>
          <h1 className="cv4-name">Federico Brancasi</h1>
          <p className="cv4-role">
            <span>
              Research Engineer at <OrgLogo id="microsoft" />
            </span>{' '}
            <span>
              before at <OrgLogo id="cern" /> and <OrgLogo id="eth" />
            </span>
          </p>
        </header>

        <div className="cv4-tiles">
          {CV_FILES.map((file) => (
            <article key={file.id} className="cv4-tile">
              <button
                type="button"
                className="cv4-fan"
                onClick={() => setReading({ id: file.id, page: 0 })}
                aria-label={`Read the ${file.label} CV`}
              >
                {file.pages.map((src, index) => (
                  <img
                    key={src}
                    src={src}
                    srcSet={`${src.replace('.webp', '-700w.webp')} 700w, ${src} 1400w`}
                    sizes="(max-width: 760px) 30vw, 260px"
                    alt=""
                    className="av-paper"
                    style={{ '--i': index } as React.CSSProperties}
                  />
                ))}
              </button>
              <div className="cv4-tile-text">
                <h2 className="cv4-tile-title">{file.label}</h2>
                <p className="cv4-tile-note">{WHEN[file.id]}</p>
                <p className="cv4-tile-for">{FOR[file.id]}</p>
                <p className="cv4-tile-actions">
                  <a className="cv4-download" href={file.pdf} download>
                    Download <span className="cv4-size">· {file.size}</span> <span aria-hidden="true">↓</span>
                  </a>
                  <button type="button" className="cv4-read" onClick={() => setReading({ id: file.id, page: 0 })}>
                    Read
                  </button>
                </p>
              </div>
            </article>
          ))}
        </div>

        <p className="cv4-contact">
          <a className="av-link" href={`mailto:${PERSONAL_INFO.email}`}>
            {PERSONAL_INFO.email}
          </a>
          {linkedin && (
            <a className="av-link" href={linkedin.url} target="_blank" rel="noopener noreferrer">
              LinkedIn ↗
            </a>
          )}
        </p>
      </main>
      <div className="av-column">
        <CvText />
      </div>
      <Footer />
      {reading && (
        <Reader
          file={readFile}
          page={reading.page}
          onPage={(page) => setReading({ id: readFile.id, page: Math.max(0, Math.min(readFile.pages.length - 1, page)) })}
          onClose={() => setReading(null)}
        />
      )}
    </div>
  );
};
