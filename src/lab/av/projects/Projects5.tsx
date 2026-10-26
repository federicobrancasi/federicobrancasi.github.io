import React, { useEffect, useRef, useState } from 'react';
import { useFollowActive } from '../follow';
import { PROJECTS, pad } from './data';
import { ProjectLinks, Stack } from './parts';
import './projects.css';

/** 5 · Sticky case study: the titles stay in view on the left and follow the case study being read on the right. */
export const Projects5: React.FC = () => {
  const [current, setCurrent] = useState(PROJECTS[0].slug);
  const nav = useRef<HTMLElement>(null);
  useFollowActive(nav, current);

  useEffect(() => {
    const update = () => {
      let found = PROJECTS[0].slug;
      for (const project of PROJECTS) {
        const element = document.getElementById(project.slug);
        if (element && element.getBoundingClientRect().top < window.innerHeight * 0.4) {
          found = project.slug;
        }
      }
      setCurrent(found);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  const go = (slug: string) => (event: React.MouseEvent) => {
    event.preventDefault();
    document.getElementById(slug)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="pv5">
      <nav ref={nav} className="pv5-nav" aria-label="Projects">
        {PROJECTS.map((project, index) => (
          <a key={project.slug} href={`#${project.slug}`} onClick={go(project.slug)} data-active={current === project.slug || undefined}>
            <span className="pv5-nav-no">{pad(index + 1)}</span>
            <span className="pv5-nav-title">{project.title}</span>
          </a>
        ))}
      </nav>
      <div className="pv5-stories">
        {PROJECTS.map((project, index) => (
          <article key={project.slug} id={project.slug} className="pv5-story">
            <p className="pv-meta">
              {pad(index + 1)} · {project.category} · {project.years}
            </p>
            <h3>{project.title}</h3>
            <p className="pv5-metric">
              <span>{project.metric}</span> {project.metricLabel}
            </p>
            <p className="av-body pv5-summary">{project.summary}</p>
            <div className="pv5-grid">
              <section>
                <h4>The problem</h4>
                <p className="av-body">{project.challenge}</p>
              </section>
              <section>
                <h4>My part</h4>
                <p className="av-body">{project.role}</p>
              </section>
              <section>
                <h4>What I built</h4>
                <ul className="av-bullets">
                  {project.build.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </section>
              <section>
                <h4>Outcome</h4>
                <ul className="av-bullets">
                  {project.outcome.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </section>
            </div>
            <Stack items={project.stack} max={6} />
            <ProjectLinks project={project} />
          </article>
        ))}
      </div>
    </div>
  );
};
