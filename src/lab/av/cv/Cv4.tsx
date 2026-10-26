import React from 'react';
import { PERSONAL_INFO, SOCIAL_LINKS } from '@/constants';
import { CV_FILES, useAvPage } from '../data';
import { InlineLogo } from '../inline';
import { CvText, Footer, Header } from '../shell';
import { KEY_FACTS, WHEN } from './data';
import './cv.css';

/** 4 · Cover sheet: the name big, the two PDFs as large tiles with their pages fanned, the key facts, then the text. */
export const Cv4: React.FC<{ variant: string; base: string }> = ({ variant, base }) => {
  useAvPage(variant, 'CV | Federico Brancasi');
  const linkedin = SOCIAL_LINKS.find((link) => link.name === 'LinkedIn');

  return (
    <div className="av cv4">
      <div className="lab-grain" />
      <Header base={base} solid />
      <main className="cv4-main">
        <header className="cv4-hero">
          <p className="av-kicker">Curriculum vitae · 2026</p>
          <h1 className="cv4-name">Federico Brancasi</h1>
          <p className="cv4-role">
            Research Engineer at <InlineLogo id="microsoft" /> · before at <InlineLogo id="cern" /> and <InlineLogo id="eth" />
          </p>
        </header>

        <div className="cv4-tiles">
          {CV_FILES.map((file) => (
            <a key={file.id} href={file.pdf} download className="cv4-tile">
              <span className="cv4-fan" aria-hidden="true">
                {file.pages.map((src, index) => (
                  <img key={src} src={src} alt="" className="av-paper" style={{ '--i': index } as React.CSSProperties} />
                ))}
              </span>
              <span className="cv4-tile-text">
                <span className="cv4-tile-title">{file.label}</span>
                <span className="cv4-tile-note">{WHEN[file.id]}</span>
                <span className="cv4-tile-cta">
                  Download PDF · {file.size} <span aria-hidden="true">↓</span>
                </span>
              </span>
            </a>
          ))}
        </div>

        <dl className="cv4-facts">
          {KEY_FACTS.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.value}</dt>
              <dd>{fact.label}</dd>
            </div>
          ))}
        </dl>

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
    </div>
  );
};
