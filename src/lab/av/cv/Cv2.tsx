import React, { useEffect, useRef, useState } from 'react';
import { PERSONAL_INFO, SOCIAL_LINKS } from '@/constants';
import {
  achievementHighlights,
  certificationEntries,
  educationEntries,
  experienceEntries,
  languageEntries,
  projectEntries,
  resumeSkillGroups,
} from '@/content/profile';
import { logoFor, shortPeriod, yearSpan } from '../../shared';
import { CV_FILES, useAvPage } from '../data';
import { useFollowActive } from '../follow';
import { Footer, Header } from '../shell';
import '../projects/projects.css';
import './cv.css';

const SECTIONS = [
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'projects', label: 'Projects' },
  { id: 'awards', label: 'Awards' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'skills', label: 'Skills' },
];

function useCurrentSection() {
  const [current, setCurrent] = useState(SECTIONS[0].id);
  useEffect(() => {
    const update = () => {
      let found = SECTIONS[0].id;
      for (const section of SECTIONS) {
        const element = document.getElementById(`cv2-${section.id}`);
        if (element && element.getBoundingClientRect().top < window.innerHeight * 0.35) found = section.id;
      }
      setCurrent(found);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return current;
}

/** 2 · Web CV: the CV as a web page with contents that follow the reading, and the PDF as a card beside it. */
export const Cv2: React.FC<{ variant: string; base: string }> = ({ variant, base }) => {
  useAvPage(variant, 'CV | Federico Brancasi');
  const current = useCurrentSection();
  const toc = useRef<HTMLElement>(null);
  useFollowActive(toc, current);
  const linkedin = SOCIAL_LINKS.find((link) => link.name === 'LinkedIn');
  const go = (id: string) => (event: React.MouseEvent) => {
    event.preventDefault();
    document.getElementById(`cv2-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="av cv2">
      <div className="lab-grain" />
      <Header base={base} solid />
      <div className="cv2-layout">
        <nav ref={toc} className="cv2-toc" aria-label="Sections">
          {SECTIONS.map((section) => (
            <a key={section.id} href={`#cv2-${section.id}`} onClick={go(section.id)} data-active={current === section.id || undefined}>
              {section.label}
            </a>
          ))}
        </nav>

        <main className="cv2-main">
          <header className="cv2-head">
            <h1 className="av-h1">Federico Brancasi</h1>
            <p className="cv2-role">Research Engineer · Zürich, Switzerland</p>
            <p className="av-lede">{PERSONAL_INFO.description}</p>
            <p className="cv2-contact">
              <a className="av-link" href={`mailto:${PERSONAL_INFO.email}`}>
                {PERSONAL_INFO.email}
              </a>
              {linkedin && (
                <a className="av-link" href={linkedin.url} target="_blank" rel="noopener noreferrer">
                  LinkedIn ↗
                </a>
              )}
            </p>
          </header>

          <section id="cv2-experience" className="cv2-section">
            <h2 className="av-h3">Experience</h2>
            {experienceEntries.map((entry) => {
              const logo = logoFor(entry.company);
              return (
                <article key={entry.company} className="cv2-entry">
                  <div className="cv2-entry-head">
                    {logo ? <img src={logo} alt="" className="cv2-logo" /> : <span className="cv2-logo cv2-logo--empty" />}
                    <div>
                      <h3>{entry.role}</h3>
                      <p className="cv2-sub">
                        {entry.company} · {entry.location}
                      </p>
                    </div>
                    <p className="cv2-when">{shortPeriod(entry.period)}</p>
                  </div>
                  <ul className="av-bullets">
                    {entry.summary.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </section>

          <section id="cv2-education" className="cv2-section">
            <h2 className="av-h3">Education</h2>
            {educationEntries.map((entry) => (
              <article key={`${entry.institution}-${entry.degree}`} className="cv2-entry cv2-entry--tight">
                <div className="cv2-entry-head">
                  <span className="cv2-logo cv2-logo--empty" />
                  <div>
                    <h3>{entry.institution}</h3>
                    <p className="cv2-sub">
                      {entry.degree} · {entry.location}
                    </p>
                  </div>
                  <p className="cv2-when">{yearSpan(entry.period, '–')}</p>
                </div>
              </article>
            ))}
          </section>

          <section id="cv2-projects" className="cv2-section">
            <h2 className="av-h3">Projects</h2>
            {projectEntries.map((project) => (
              <article key={project.slug} className="cv2-entry cv2-entry--tight">
                <h3>
                  {project.links?.[0] ? (
                    <a href={project.links[0].url} target="_blank" rel="noopener noreferrer" className="av-link">
                      {project.title} ↗
                    </a>
                  ) : (
                    project.title
                  )}
                </h3>
                <p className="cv2-sub">
                  {project.category} · {shortPeriod(project.period)}
                </p>
                <p className="av-body">{project.summary}</p>
              </article>
            ))}
          </section>

          <section id="cv2-awards" className="cv2-section">
            <h2 className="av-h3">Awards</h2>
            {achievementHighlights.map((entry) => (
              <article key={entry.title} className="cv2-entry cv2-entry--tight">
                <h3>{entry.title}</h3>
                <p className="av-body">{entry.description}</p>
              </article>
            ))}
          </section>

          <section id="cv2-certifications" className="cv2-section">
            <h2 className="av-h3">Certifications</h2>
            <ul className="cv2-certs">
              {certificationEntries.map((entry) => (
                <li key={entry.title}>
                  <span>{entry.title}</span>
                  <span className="av-dim">
                    {entry.issuer}
                    {entry.issued ? ` · ${entry.issued}` : ''}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section id="cv2-skills" className="cv2-section">
            <h2 className="av-h3">Skills</h2>
            {resumeSkillGroups.map((group) => (
              <div key={group.title} className="cv2-skills">
                <p className="cv2-sub">{group.title}</p>
                <ul className="pv-stack cv2-chips">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="cv2-skills">
              <p className="cv2-sub">Languages</p>
              <ul className="pv-stack cv2-chips">
                {languageEntries.map((entry) => (
                  <li key={entry.language}>
                    {entry.language} · {entry.level === 'Professional working proficiency' ? 'fluent' : entry.level.toLowerCase()}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </main>

        <aside className="cv2-pdf" aria-label="PDF">
          <a href={CV_FILES[0].pdf} target="_blank" rel="noopener noreferrer" className="cv2-pdf-page">
            <img src={CV_FILES[0].pages[0]} alt="The designed CV, first page" className="av-paper" />
          </a>
          <p className="cv2-pdf-title">The same CV, as a PDF</p>
          {CV_FILES.map((file) => (
            <a key={file.id} href={file.pdf} download className="cv2-pdf-download">
              <span>
                {file.label}
                <small>
                  {file.pages.length} pages · {file.size}
                </small>
              </span>
              <span aria-hidden="true">↓</span>
            </a>
          ))}
        </aside>
      </div>
      <Footer />
    </div>
  );
};
