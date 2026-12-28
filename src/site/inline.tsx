import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PREVIEW_THUMBS } from './page';
import { CV_PICTURE, HELP_PICTURE, LOGOS, POSTERS, VSCODE_PICTURE, ZURICH_PICTURE, badgePicture, cvFile, workPath, type Picture } from './data';
import './inline.css';

/**
 * A logo set in a line of text: drawn in the text's color (a mask), and in its own colors on hover or focus. It
 * keeps the organization's name for screen readers.
 */
export const InlineLogo: React.FC<{ id: keyof typeof LOGOS; className?: string }> = ({ id, className }) => {
  const logo = LOGOS[id];
  return (
    <span
      className={className ? `il-logo il-logo--${id} ${className}` : `il-logo il-logo--${id}`}
      style={{ '--logo': `url(${logo.src})`, '--ratio': logo.ratio } as React.CSSProperties}
      role="img"
      aria-label={logo.name}
    >
      <img src={logo.src} alt="" />
    </span>
  );
};

/** VS Code's icon, in gray, and its name in its own typeface (Segoe UI, or Microsoft's open stand-in, Selawik). */
export const VsCode: React.FC<{ onPicture?: (picture: Picture | null) => void }> = ({ onPicture }) => (
  <span
    className="il-vscode"
    onPointerEnter={(event) => event.pointerType === 'mouse' && onPicture?.(VSCODE_PICTURE)}
    onPointerLeave={() => onPicture?.(null)}
  >
    <InlineLogo id="vscode" />
    <span className="il-vscode-name">VS&nbsp;Code</span>
  </span>
);

/** A word with a picture by the pointer but no page to go to (Zürich). */
export const SentencePicture: React.FC<{
  picture: Picture;
  onPicture: (picture: Picture | null) => void;
  children: React.ReactNode;
}> = ({ picture, onPicture, children }) => (
  <span
    className="il-picture"
    onPointerEnter={(event) => event.pointerType === 'mouse' && onPicture(picture)}
    onPointerLeave={() => onPicture(null)}
  >
    {children}
  </span>
);

/** A company as it's written in the sentence: its logo, and for CERN its name after it, in CERN's typeface. */
export const OrgLogo: React.FC<{ id: 'microsoft' | 'cern' | 'eth' }> = ({ id }) => (
  <span className="il-org">
    <InlineLogo id={id} />
    {id === 'cern' && (
      <span className="il-cern-name" aria-hidden="true">
        CERN
      </span>
    )}
  </span>
);

/** A few posters in a small fan, the front one changing now and then; on its own line height. */
export const PosterFan: React.FC<{ cycle?: boolean; className?: string }> = ({ cycle = false, className }) => {
  const [start, setStart] = useState(0);
  useEffect(() => {
    if (!cycle) return;
    const timer = window.setInterval(() => setStart((value) => (value + 1) % PREVIEW_THUMBS.length), 2200);
    return () => window.clearInterval(timer);
  }, [cycle]);
  const posters = [0, 1, 2].map((offset) => PREVIEW_THUMBS[(start + offset) % PREVIEW_THUMBS.length]);
  return (
    <span className={className ? `il-fan ${className}` : 'il-fan'} aria-hidden="true">
      {posters.map((src, index) => (
        <img key={`${index}-${src}`} src={src} alt="" style={{ '--i': index } as React.CSSProperties} />
      ))}
    </span>
  );
};

/** Both CVs' first pages, small, as two sheets of paper. */
export const CvThumb: React.FC<{ className?: string }> = ({ className }) => (
  <span className={className ? `il-cv ${className}` : 'il-cv'} aria-hidden="true">
    <img src={cvFile('/cv/professional-1-700w.webp')} alt="" />
    <img src={cvFile('/cv/standard-1-700w.webp')} alt="" />
  </span>
);

/** A linked word or logo of the home sentence; with a mouse, its picture shows by the pointer. */
export const SentenceLink: React.FC<{
  to: string;
  picture: Picture;
  onPicture: (picture: Picture | null) => void;
  label?: string;
  children: React.ReactNode;
}> = ({ to, picture, onPicture, label, children }) => (
  <Link
    to={to}
    className={label ? 'av-word il-link il-link--logo' : 'av-word il-link'}
    aria-label={label}
    onPointerEnter={(event) => event.pointerType === 'mouse' && onPicture(picture)}
    onPointerLeave={() => onPicture(null)}
  >
    {children}
  </Link>
);

/**
 * The home page's sentence: the organizations as their logos, VS Code with its icon,
 * and a little picture before the film list and the CV.
 */
export const Sentence: React.FC<{
  onPicture: (picture: Picture | null) => void;
  cycle?: boolean;
  className?: string;
}> = ({ onPicture, cycle = false, className }) => (
  <>
    <h1 className={className ? `av-statement il-sentence ${className}` : 'av-statement il-sentence'}>
      I'm Federico, a research engineer at{' '}
      <SentenceLink to={workPath('microsoft')} picture={badgePicture('microsoft')} onPicture={onPicture} label="Microsoft">
        <InlineLogo id="microsoft" />
      </SentenceLink>{' '}
      in{' '}
      <SentencePicture picture={ZURICH_PICTURE} onPicture={onPicture}>
        Zürich
      </SentencePicture>
      , working on AI in <VsCode onPicture={onPicture} />. Before that, machine learning research at{' '}
      <SentenceLink to={workPath('cern')} picture={badgePicture('cern')} onPicture={onPicture} label="CERN">
        <InlineLogo id="cern" />
        <span className="il-cern-name" aria-hidden="true">
          CERN
        </span>
      </SentenceLink>{' '}
      and{' '}
      <SentenceLink to={workPath('eth')} picture={badgePicture('eth')} onPicture={onPicture} label="ETH Zürich">
        <InlineLogo id="eth" />
      </SentenceLink>
      .
    </h1>
    <p className={className ? `av-statement av-statement--second il-sentence ${className}` : 'av-statement av-statement--second il-sentence'}>
      On this site you'll also find{' '}
      <SentenceLink to="/help" picture={HELP_PICTURE} onPicture={onPicture}>
        how I can help with AI
      </SentenceLink>
      ,{' '}
      <SentenceLink to="/films" picture={POSTERS} onPicture={onPicture}>
        <PosterFan cycle={cycle} />
        my film list
      </SentenceLink>
      , because I'm a cinephile, and{' '}
      <SentenceLink to="/cv" picture={CV_PICTURE} onPicture={onPicture}>
        <CvThumb />
        my CV
      </SentenceLink>
      .
    </p>
  </>
);
