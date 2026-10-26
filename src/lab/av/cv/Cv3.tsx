import React from 'react';
import { PERSONAL_INFO } from '@/constants';
import { CV_FILES, useAvPage } from '../data';
import { Footer, Header } from '../shell';
import { timelineEntries, undatedAwards } from './data';
import './cv.css';

/** 3 · Timeline: everything on the CV by year, newest first; the PDFs at the top. */
export const Cv3: React.FC<{ variant: string; base: string }> = ({ variant, base }) => {
  useAvPage(variant, 'CV | Federico Brancasi');
  const entries = timelineEntries();
  const years = [...new Set(entries.map((entry) => entry.end))];

  return (
    <div className="av cv3">
      <div className="lab-grain" />
      <Header base={base} solid />
      <main className="av-column cv3-main">
        <header className="cv3-head">
          <p className="av-kicker">CV</p>
          <h1 className="av-h1">Federico Brancasi</h1>
          <p className="av-lede">{PERSONAL_INFO.description}</p>
          <div className="cv3-files">
            {CV_FILES.map((file) => (
              <a key={file.id} href={file.pdf} download className="cv3-file">
                <img src={file.pages[0]} alt="" />
                <span>
                  <strong>{file.label} PDF</strong>
                  <small>
                    {file.pages.length} pages · {file.size}
                  </small>
                </span>
                <span aria-hidden="true">↓</span>
              </a>
            ))}
          </div>
          <p className="cv3-legend" aria-hidden="true">
            {(['Work', 'Study', 'Project', 'Award'] as const).map((kind) => (
              <span key={kind} data-kind={kind}>
                {kind}
              </span>
            ))}
          </p>
        </header>

        <ol className="cv3-line">
          {years.map((year) => (
            <li key={year} className="cv3-year">
              <p className="cv3-year-label">{year === new Date().getFullYear() ? 'Now' : year}</p>
              <ul>
                {entries
                  .filter((entry) => entry.end === year)
                  .map((entry) => (
                    <li key={`${entry.kind}-${entry.title}`} className="cv3-entry" data-kind={entry.kind}>
                      <span className="cv3-dot" aria-hidden="true" />
                      <div className="cv3-card">
                        <p className="cv3-kind">
                          {entry.kind} · {entry.start === entry.end ? entry.start : `${entry.start}–${entry.end === new Date().getFullYear() && /present/i.test(entry.period) ? 'now' : entry.end}`}
                        </p>
                        <div className="cv3-card-head">
                          {entry.logo && <img src={entry.logo} alt="" className="cv3-logo" />}
                          <h2>{entry.title}</h2>
                        </div>
                        <p className="cv3-place">{entry.place}</p>
                        {entry.note && <p className="av-body">{entry.note}</p>}
                      </div>
                    </li>
                  ))}
              </ul>
            </li>
          ))}
        </ol>

        {undatedAwards().length > 0 && (
          <section className="cv3-more">
            <h2 className="av-h3">Also</h2>
            {undatedAwards().map((award) => (
              <p key={award.title} className="av-body">
                <strong>{award.title}.</strong> {award.description}
              </p>
            ))}
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};
