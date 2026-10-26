import React, { useState } from 'react';
import { PERSONAL_INFO } from '@/constants';
import { CV_FILES, useAvPage, type CvFile } from '../data';
import { Reader } from '../Reader';
import { CvSwitch, CvText, Footer, Header } from '../shell';
import { WHEN } from './data';
import './cv.css';

/** One version's column: its pages, what it's for, and its own download and reader. */
const Version: React.FC<{ file: CvFile; onRead: (page: number) => void }> = ({ file, onRead }) => (
  <section className="cv5-col" aria-label={`${file.label} CV`}>
    <header className="cv5-col-head">
      <h2>{file.label}</h2>
      <p className="av-body">{WHEN[file.id]}</p>
    </header>
    <div className="cv5-pages">
      {file.pages.map((src, index) => (
        <button key={src} type="button" className="cv5-page" onClick={() => onRead(index)} aria-label={`Read page ${index + 1} of the ${file.label} CV`}>
          <img src={src} alt="" className="av-paper" style={{ aspectRatio: String(file.ratio) }} loading={index ? 'lazy' : 'eager'} />
          <span className="cvp-page-label">{index + 1} / {file.pages.length}</span>
        </button>
      ))}
    </div>
    <div className="cv5-actions">
      <a className="av-button" href={file.pdf} download>
        Download · {file.size}
      </a>
      <button type="button" className="av-button av-button--line" onClick={() => onRead(0)}>
        Read
      </button>
    </div>
  </section>
);

/** 5 · Compare: both versions side by side (tabs on phones), with when to send which. */
export const Cv5: React.FC<{ variant: string; base: string }> = ({ variant, base }) => {
  useAvPage(variant, 'CV | Federico Brancasi');
  const [tab, setTab] = useState<CvFile['id']>('professional');
  const [reading, setReading] = useState<{ id: CvFile['id']; page: number } | null>(null);
  const readFile = CV_FILES.find((file) => file.id === reading?.id) ?? CV_FILES[0];

  return (
    <div className="av cv5">
      <div className="lab-grain" />
      <Header base={base} solid />
      <main className="cv5-main">
        <header className="cv5-head">
          <p className="av-kicker">CV</p>
          <h1 className="av-h1">One CV, two versions</h1>
          <p className="av-lede">Same content, laid out for who's reading it. Send the one that fits.</p>
          <div className="cv5-tabs">
            <CvSwitch value={tab} onChange={setTab} />
          </div>
        </header>
        <div className="cv5-cols" data-tab={tab}>
          {CV_FILES.map((file) => (
            <Version key={file.id} file={file} onRead={(page) => setReading({ id: file.id, page })} />
          ))}
        </div>
        <p className="cv5-contact">
          Questions? <a className="av-link" href={`mailto:${PERSONAL_INFO.email}`}>{PERSONAL_INFO.email}</a>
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
