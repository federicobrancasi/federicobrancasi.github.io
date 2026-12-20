import React from 'react';
import { Link } from 'react-router-dom';
import { OrgLogo } from '../inline';
import { PROJECTS } from './data';
import { ProjectLinks, Stack } from './parts';
import './projects.css';

type Size = 'feature' | 'large' | 'small';

/**
 * The selected projects as a bento: Fusion and HyDRA across the top, the two widest-reaching next, then threes. Each
 * tile starts from the problem it answers, then names the project and says, in one line with its numbers, what it
 * did. Its main tool sits faint in the corner.
 */
export const Projects: React.FC = () => (
  <div className="pv4">
    {PROJECTS.map((project, index) => {
      const size: Size = index < 2 ? 'feature' : index < 4 ? 'large' : 'small';
      return (
        <article key={project.slug} id={project.slug} className="pv4-tile" data-size={size}>
          <p className="pv-meta pv4-meta">
            <span>
              {project.category} · {project.years}
            </span>
            {project.at && (
              <span className="pv4-at">
                at <OrgLogo id={project.at} />
              </span>
            )}
          </p>
          <p className="pv4-kicker">The problem</p>
          <p className="pv4-big pv4-big--quote">{project.problem}</p>
          <h3>
            <Link to={`/work/${project.slug}`} className="pv4-title-link">
              {project.title}
            </Link>
          </h3>
          <p className="av-body pv4-text">{project.line}</p>
          <Stack items={project.stack} max={size === 'small' ? 3 : 5} />
          <ProjectLinks project={project} className="pv4-links" />
          <span className="pv4-word" aria-hidden="true">
            {project.stack[0]}
          </span>
        </article>
      );
    })}
  </div>
);
