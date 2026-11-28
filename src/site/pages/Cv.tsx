import React from 'react';
import { PERSONAL_INFO, SOCIAL_LINKS } from '@/constants';
import { CvText } from '../cvtext/CvText';
import { CV_FILES, FOR, WHEN } from '../data';
import { OrgLogo } from '../inline';
import { PAGES, useSitePage } from '../page';
import { Footer, Header } from '../shell';
import '../cv.css';

/** The CV as a cover sheet: the name big, the two PDFs as tiles with their pages fanned, to download, then the text. */
const Cv: React.FC = () => {
  useSitePage(PAGES['/cv']);
  const linkedin = SOCIAL_LINKS.find((link) => link.name === 'LinkedIn');

  return (
    <div className="av cv4">
      <div className="site-grain" />
      <Header solid />
      <main>
        <div className="cv4-main">
          <header className="cv4-hero">
            <p className="av-kicker">Curriculum vitae · 2026</p>
            <h1 className="cv4-name">Federico Brancasi</h1>
            <p className="cv4-role">
              <span>
                Research Engineer at <OrgLogo id="microsoft" />
              </span>{' '}
              <span>
                previously at <OrgLogo id="cern" /> and <OrgLogo id="eth" />
              </span>
            </p>
          </header>

          <div className="cv4-tiles">
            {CV_FILES.map((file) => (
              <article key={file.id} className="cv4-tile">
                <a className="cv4-fan" href={file.pdf} download tabIndex={-1} aria-hidden="true">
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
                </a>
                <div className="cv4-tile-text">
                  <h2 className="cv4-tile-title">{file.label}</h2>
                  <p className="cv4-tile-note">{WHEN[file.id]}</p>
                  <p className="cv4-tile-for">{FOR[file.id]}</p>
                  <p className="cv4-tile-actions">
                    <a
                      className="cv4-download"
                      href={file.pdf}
                      download
                      aria-label={`Download the ${file.label} CV (PDF, ${file.size})`}
                    >
                      Download <span className="cv4-size">· {file.size}</span> <span aria-hidden="true">↓</span>
                    </a>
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
        </div>
        <div className="av-column">
          <CvText />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Cv;
