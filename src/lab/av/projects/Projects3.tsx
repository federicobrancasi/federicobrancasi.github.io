import React, { useState } from 'react';
import { PROJECTS, pad } from './data';
import { ProjectLinks, Stack } from './parts';
import './projects.css';

/** 3 · Index with case studies: a numbered list; a row opens in place into its story. */
export const Projects3: React.FC = () => {
  const [open, setOpen] = useState<string | null>(PROJECTS[0].slug);
  return (
    <ol className="pv3">
      {PROJECTS.map((project, index) => {
        const expanded = open === project.slug;
        return (
          <li key={project.slug} id={project.slug} className="pv3-item" data-open={expanded || undefined}>
            <button
              type="button"
              className="pv3-head"
              aria-expanded={expanded}
              aria-controls={`pv3-${project.slug}`}
              onClick={() => setOpen(expanded ? null : project.slug)}
            >
              <span className="pv3-no">{pad(index + 1)}</span>
              <span className="pv3-title">{project.title}</span>
              <span className="pv3-meta">
                {project.category} · {project.years}
              </span>
              <span className="pv3-toggle" aria-hidden="true" />
            </button>
            <div id={`pv3-${project.slug}`} className="pv3-body" role="region" aria-label={project.title} hidden={!expanded}>
              <div className="pv3-lead">
                <p className="pv3-metric">{project.metric}</p>
                <p className="pv-meta">{project.metricLabel}</p>
              </div>
              <div className="pv3-story">
                <p className="av-body pv3-summary">{project.summary}</p>
                <dl className="pv3-facts">
                  <dt>The problem</dt>
                  <dd>{project.challenge}</dd>
                  <dt>My part</dt>
                  <dd>{project.role}</dd>
                  <dt>What I built</dt>
                  <dd>
                    <ul>
                      {project.build.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </dd>
                  <dt>Outcome</dt>
                  <dd>
                    <ul>
                      {project.outcome.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </dd>
                </dl>
                <Stack items={project.stack} max={6} />
                <ProjectLinks project={project} />
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
};
