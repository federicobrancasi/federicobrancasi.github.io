import React from 'react';
import { PROJECTS, pad } from './data';
import { ProjectLinks } from './parts';
import './projects.css';

/** 1 · Big numbers: an editorial list, each project led by its headline number. */
export const Projects1: React.FC = () => (
  <ol className="pv1">
    {PROJECTS.map((project, index) => (
      <li key={project.slug} id={project.slug} className="pv1-row">
        <p className="pv1-no">{pad(index + 1)}</p>
        <div className="pv1-metric">
          <span>{project.metric}</span>
          <small>{project.metricLabel}</small>
        </div>
        <div className="pv1-text">
          <h3>{project.title}</h3>
          <p className="pv-meta">
            {project.category} · {project.years}
          </p>
          <p className="av-body">{project.summary}</p>
          <ProjectLinks project={project} />
        </div>
      </li>
    ))}
  </ol>
);
