import React from 'react';
import { Link } from 'react-router-dom';
import { OrgLogo } from '../inline';
import { PROJECTS } from './data';
import { ProjectLinks, Stack } from './parts';
import './projects.css';

type Size = 'feature' | 'large' | 'small';

/**
 * The selected projects as a bento: Copilot Fusion across the top, HyDRA and the deep learning book side by side, then
 * the rest in threes (a last row that isn't full sits in the middle). Each tile starts from the problem it answers,
 * then names the project and says, in one line with its numbers, what it did. Its main tool sits faint in the corner.
 */
export const Projects: React.FC = () => {
  const small = PROJECTS.length - 3;
  const lastRow = small % 3;
  return (
    <div className="pv4">
      {PROJECTS.map((project, index) => {
        const size: Size = index === 0 ? 'feature' : index < 3 ? 'large' : 'small';
        // The first tile of a last row that isn't full: where that row starts, so it sits in the middle.
        const centred = lastRow > 0 && index === PROJECTS.length - lastRow ? (lastRow === 1 ? 'one' : 'two') : undefined;
        return (
          <article key={project.slug} id={project.slug} className="pv4-tile" data-size={size} data-centred={centred}>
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
};
