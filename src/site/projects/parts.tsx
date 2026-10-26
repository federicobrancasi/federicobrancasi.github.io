import React from 'react';
import type { ProjectEntry } from '@/content/profile';

/** A project's links, as small underlined links. */
export const ProjectLinks: React.FC<{ project: ProjectEntry; className?: string }> = ({ project, className }) =>
  project.links ? (
    <p className={className ? `pv-links ${className}` : 'pv-links'}>
      {project.links.map((link) => (
        <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
          {link.label} ↗
        </a>
      ))}
    </p>
  ) : null;

/** A project's stack, as small chips. */
export const Stack: React.FC<{ items: string[]; max?: number }> = ({ items, max = 4 }) => (
  <ul className="pv-stack">
    {items.slice(0, max).map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);
