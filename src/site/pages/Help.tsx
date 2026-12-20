import React from 'react';
import { Link } from 'react-router-dom';
import { PERSONAL_INFO, SOCIAL_LINKS } from '@/constants';
import { HELP_CONTACT, HELP_INTRO, HELP_LECTURE, HELP_PROOF, HELP_TOPICS } from '@/content/help';
import { PAGES, useSitePage } from '../page';
import { Footer, Header } from '../shell';
import '../article.css';

/** A link inside the site, or out of it. */
const To: React.FC<{ url: string; children: React.ReactNode; className?: string }> = ({ url, children, className }) =>
  url.startsWith('/') ? (
    <Link to={url} className={className}>
      {children}
    </Link>
  ) : (
    <a href={url} className={className} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );

/** How I can help with AI: what I help with, the proof, and how to reach me (src/content/help.ts). */
const Help: React.FC = () => {
  useSitePage(PAGES['/help']);
  const linkedin = SOCIAL_LINKS.find((link) => link.name === 'LinkedIn');

  return (
    <div className="av ar">
      <div className="site-grain" />
      <Header solid />
      <main className="ar-main">
        <div className="av-column">
          <p className="av-kicker">Zürich · Education · AI in your business · Coding agents</p>
          <h1 className="av-h1">How I can help with AI</h1>
          <p className="av-lede">{HELP_INTRO}</p>
          <p className="ar-cta-row">
            <a className="ar-cta" href={`mailto:${PERSONAL_INFO.email}`}>
              Need help? Write to me <span aria-hidden="true">→</span>
            </a>
            {linkedin && (
              <a className="av-link" href={linkedin.url} target="_blank" rel="noopener noreferrer">
                LinkedIn ↗
              </a>
            )}
          </p>

          <section className="ar-section" aria-labelledby="ar-topics">
            <h2 id="ar-topics">What I can help with</h2>
            <div className="ar-topics">
              {HELP_TOPICS.map((topic) => (
                <div key={topic.title} className="ar-topic">
                  <h3>{topic.title}</h3>
                  <p className="ar-text">{topic.text}</p>
                  {topic.link && (
                    <a className="av-link" href={topic.link.url} target="_blank" rel="noopener noreferrer">
                      {topic.link.label} ↗
                    </a>
                  )}
                </div>
              ))}
            </div>
            <a className="ar-figure" href={HELP_LECTURE.url} target="_blank" rel="noopener noreferrer">
              <img src={HELP_LECTURE.image} alt={HELP_LECTURE.alt} width={1200} height={675} loading="lazy" />
            </a>
            <p className="ar-caption">Guest lecture at the University of St.Gallen, 1 December 2026 ↗</p>
          </section>

          <section className="ar-section" aria-labelledby="ar-proof">
            <h2 id="ar-proof">What I’ve done</h2>
            <ul className="ar-list">
              {HELP_PROOF.map((item) => (
                <li key={item.text}>
                  <To url={item.url} className="av-link">
                    {item.text}
                  </To>
                </li>
              ))}
            </ul>
          </section>

          <section className="ar-section" aria-labelledby="ar-contact">
            <h2 id="ar-contact">Get in touch</h2>
            <p className="ar-text">{HELP_CONTACT}</p>
            <p className="ar-contact">
              <a className="av-link" href={`mailto:${PERSONAL_INFO.email}`}>
                {PERSONAL_INFO.email}
              </a>
              {linkedin && (
                <a className="av-link" href={linkedin.url} target="_blank" rel="noopener noreferrer">
                  LinkedIn ↗
                </a>
              )}
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Help;
