import React, { useEffect, useRef } from 'react';
import type { CvFile } from './data';
import './cvpages.css';

/** A page, full screen, to read: arrows or swipe for the other page, Esc to close; pinch to zoom on a phone. */
export const Reader: React.FC<{ file: CvFile; page: number; onPage: (page: number) => void; onClose: () => void }> = ({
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
