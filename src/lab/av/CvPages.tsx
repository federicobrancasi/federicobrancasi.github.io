import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PERSONAL_INFO, SOCIAL_LINKS } from '@/constants';
import { CV_FILES, useAvPage, type CvFile } from './data';
import { CvText, Footer, Header } from './shell';
import './cvpages.css';

/** A page, full screen, to read: arrows or swipe for the other page, Esc to close; pinch to zoom on a phone. */
const Reader: React.FC<{ file: CvFile; page: number; onPage: (page: number) => void; onClose: () => void }> = ({
  file,
  page,
  onPage,
  onClose,
}) => {
  const close = useRef<HTMLButtonElement>(null);
  const last = file.pages.length - 1;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') onPage(Math.min(last, page + 1));
      if (event.key === 'ArrowLeft') onPage(Math.max(0, page - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [last, onClose, onPage, page]);

  return (
    <div className="cvp-reader" role="dialog" aria-modal="true" aria-label={`${file.label} CV, page ${page + 1} of ${file.pages.length}`}>
      <div className="cvp-reader-bar">
        <p>
          {file.label} · page {page + 1} of {file.pages.length}
        </p>
        <div className="cvp-reader-actions">
          <button type="button" onClick={() => onPage(page - 1)} disabled={page === 0} aria-label="Previous page">
            ←
          </button>
          <button type="button" onClick={() => onPage(page + 1)} disabled={page === last} aria-label="Next page">
            →
          </button>
          <a href={file.pdf} download className="cvp-reader-download">
            Download ↓
          </a>
          <button ref={close} type="button" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
      </div>
      <div className="cvp-reader-scroll" onClick={(event) => event.target === event.currentTarget && onClose()}>
        <img key={`${file.id}-${page}`} src={file.pages[page]} alt="" className="av-paper cvp-reader-page" />
      </div>
    </div>
  );
};

/** The two versions as cards to choose between, each with its own download. */
const Versions: React.FC<{ value: CvFile['id']; onChange: (id: CvFile['id']) => void }> = ({ value, onChange }) => (
  <div className="cvp-versions" role="radiogroup" aria-label="Version">
    {CV_FILES.map((file) => (
      <div key={file.id} className="cvp-version" data-active={file.id === value || undefined}>
        <button type="button" role="radio" aria-checked={file.id === value} className="cvp-version-pick" onClick={() => onChange(file.id)}>
          <img src={file.pages[0]} alt="" className="cvp-version-thumb" />
          <span className="cvp-version-text">
            <span className="cvp-version-title">{file.label}</span>
            <span className="cvp-version-note">{file.note}</span>
            <span className="cvp-version-meta">
              {file.pages.length} pages · PDF · {file.size}
            </span>
          </span>
        </button>
        <a href={file.pdf} download className="cvp-version-download" aria-label={`Download the ${file.label} PDF`}>
          ↓
        </a>
      </div>
    ))}
  </div>
);

const GLANCE = [
  { label: 'Now', value: 'Research Engineer, Microsoft · AI in VS Code' },
  { label: 'Before', value: 'Machine learning research at CERN and ETH Zürich' },
  { label: 'Education', value: 'MSc Computer Science: ETH Zürich, Trento, Aalto, ELTE' },
  { label: 'Languages', value: 'Italian, English, German (B1), French (A1)' },
];

/** The CV page: the PDF's pages next to its two versions, then the CV at a glance and as text. */
export const AvCv: React.FC<{ variant: string; base: string }> = ({ variant, base }) => {
  useAvPage(variant, 'CV | Federico Brancasi');
  const [version, setVersion] = useState<CvFile['id']>('professional');
  const [reading, setReading] = useState<number | null>(null);
  const [visible, setVisible] = useState(0);
  const pages = useRef<HTMLDivElement>(null);
  const file = CV_FILES.find((candidate) => candidate.id === version) ?? CV_FILES[0];
  const other = CV_FILES.find((candidate) => candidate.id !== version) ?? CV_FILES[1];
  const linkedin = SOCIAL_LINKS.find((link) => link.name === 'LinkedIn');

  const choose = useCallback((id: CvFile['id']) => {
    setVersion(id);
    setVisible(0);
    pages.current?.scrollTo({ left: 0 });
  }, []);

  // On phones the pages are swiped: the dots follow the page in view.
  const onScroll = useCallback(() => {
    const element = pages.current;
    if (element && element.scrollWidth > element.clientWidth) {
      setVisible(Math.round(element.scrollLeft / (element.scrollWidth / file.pages.length)));
    }
  }, [file.pages.length]);

  return (
    <div className="av cvp">
      <div className="lab-grain" />
      <Header base={base} solid />
      <main className="cvp-main">
        <aside className="cvp-side">
          <p className="av-kicker">CV · updated February 2026</p>
          <h1 className="av-h1 cvp-title">Curriculum vitae</h1>
          <p className="cvp-lede">Research engineer at Microsoft in Zürich. Two pages, in two versions:</p>
          <Versions value={version} onChange={choose} />
          <div className="cvp-actions">
            <a className="av-button" href={file.pdf} download>
              Download the {file.id === 'professional' ? 'designed' : 'ATS-friendly'} PDF
            </a>
            <a className="av-button av-button--line" href={file.pdf} target="_blank" rel="noopener noreferrer">
              Open ↗
            </a>
          </div>
          <p className="cvp-contact">
            <a className="av-link" href={`mailto:${PERSONAL_INFO.email}`}>
              {PERSONAL_INFO.email}
            </a>
            {linkedin && (
              <a className="av-link" href={linkedin.url} target="_blank" rel="noopener noreferrer">
                LinkedIn ↗
              </a>
            )}
          </p>
        </aside>

        <section className="cvp-viewer" aria-label={`${file.label} CV`}>
          <div className="cvp-pages" ref={pages} onScroll={onScroll} key={file.id}>
            {file.pages.map((src, index) => (
              <button key={src} type="button" className="cvp-page" onClick={() => setReading(index)} aria-label={`Read page ${index + 1} full screen`}>
                <img
                  src={src}
                  alt={`${file.label} CV, page ${index + 1} of ${file.pages.length}`}
                  className="av-paper"
                  style={{ aspectRatio: String(file.ratio) }}
                  loading={index === 0 ? 'eager' : 'lazy'}
                />
                <span className="cvp-page-label">
                  {index + 1} / {file.pages.length}
                  <span className="cvp-page-zoom">Read ↗</span>
                </span>
              </button>
            ))}
          </div>
          <p className="cvp-dots" aria-hidden="true">
            {file.pages.map((src, index) => (
              <span key={src} data-on={index === visible || undefined} />
            ))}
          </p>
        </section>
      </main>

      <section className="av-column cvp-glance-wrap" aria-label="At a glance">
        <dl className="cvp-glance">
          {GLANCE.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="av-column">
        <CvText />
      </div>
      <Footer />

      <div className="cvp-bar">
        <a className="av-button" href={file.pdf} download>
          Download PDF ↓
        </a>
        <button type="button" className="av-button av-button--line" onClick={() => choose(other.id)}>
          {other.label}
        </button>
      </div>

      {reading !== null && (
        <Reader
          file={file}
          page={reading}
          onPage={(page) => setReading(Math.max(0, Math.min(file.pages.length - 1, page)))}
          onClose={() => setReading(null)}
        />
      )}
    </div>
  );
};
