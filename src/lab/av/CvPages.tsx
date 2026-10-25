import React, { useState } from 'react';
import { PERSONAL_INFO } from '@/constants';
import { CV_FILES, useAvPage, type CvFile } from './data';
import { CvSwitch, CvText, Footer, Header } from './shell';
import './cvpages.css';

/** The CV page: both pages of the chosen version side by side (swiped on phones), its downloads, then the text. */
export const AvCv: React.FC<{ variant: string; base: string }> = ({ variant, base }) => {
  useAvPage(variant, 'CV | Federico Brancasi');
  const [version, setVersion] = useState<CvFile['id']>('professional');
  const file = CV_FILES.find((candidate) => candidate.id === version) ?? CV_FILES[0];
  const other = CV_FILES.find((candidate) => candidate.id !== version) ?? CV_FILES[1];

  return (
    <div className="av">
      <div className="lab-grain" />
      <Header base={base} solid />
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
