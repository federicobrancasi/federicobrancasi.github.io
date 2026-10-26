import React from 'react';
import { PROJECTS } from './data';
import { ProjectLinks, Stack } from './parts';
import './projects.css';

/** 4 · Bento: tiles of different sizes, the two widest-reaching projects largest. */
export const Projects4: React.FC = () => (
  <div className="pv4">
    {PROJECTS.map((project, index) => (
      <article key={project.slug} id={project.slug} className="pv4-tile" data-size={index < 2 ? 'large' : 'small'}>
        <p className="pv-meta">
          {project.category} · {project.years}
        </p>
        <p className="pv4-metric">{project.metric}</p>
        <p className="pv4-metric-label">{project.metricLabel}</p>
        <h3>{project.title}</h3>
        {index < 2 && <p className="av-body">{project.summary}</p>}
        <Stack items={project.stack} max={index < 2 ? 5 : 3} />
        <ProjectLinks project={project} className="pv4-links" />
        <span className="pv4-word" aria-hidden="true">
          {project.stack[0]}
        </span>
      </article>
    ))}
  </div>
);
