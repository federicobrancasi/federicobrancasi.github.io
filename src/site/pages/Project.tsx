import React, { lazy } from 'react';
import { Link, useParams } from 'react-router-dom';
import { projectEntries } from '@/content/profile';
import { logosForProject } from '../cvlogos';
import { OrgLogo } from '../inline';
import { projectPage, useSitePage } from '../page';
import { PROJECTS } from '../projects/data';
import { ProjectLinks, Stack } from '../projects/parts';
import { Footer, Header } from '../shell';
import '../projects/projects.css';
import '../article.css';

// The not-found page brings the 3D badges; only an unknown project's address needs it.
const NotFound = lazy(() => import('./NotFound'));

const AT = ['microsoft', 'cern', 'eth'] as const;

/** A project's own page (/work/<slug>): the problem, what was built, what came of it and my part, from the profile. */
const Project: React.FC = () => {
  const { slug } = useParams();
  const project = projectEntries.find((entry) => entry.slug === slug);
  return project ? <ProjectPage key={project.slug} slug={project.slug} /> : <NotFound />;
};

const ProjectPage: React.FC<{ slug: string }> = ({ slug }) => {
  const project = projectEntries.find((entry) => entry.slug === slug)!;
  useSitePage(projectPage(project));
  const at = AT.find((id) => logosForProject(project.slug).includes(id));
  // Back to its tile on the Work page when it has one.
  const back = PROJECTS.some((entry) => entry.slug === project.slug) ? `/work#${project.slug}` : '/work';
  const others = projectEntries.filter((entry) => entry.slug !== project.slug);

  return (
    <div className="av ar">
      <div className="site-grain" />
      <Header solid />
      <main className="ar-main">
        <article className="av-column">
          <Link to={back} className="ar-back">
            ← Work
          </Link>
          <p className="av-kicker ar-kicker">
            <span>
              {project.category} · {project.period}
            </span>
            {at && (
              <span className="pv4-at">
                at <OrgLogo id={at} />
              </span>
            )}
          </p>
          <h1 className="av-h1">{project.title}</h1>
          <p className="av-lede">{project.summary}</p>
          <Stack items={project.stack} max={project.stack.length} />
          <ProjectLinks project={project} />

          <section className="ar-section">
            <h2>The problem</h2>
            <p className="ar-text">{project.challenge}</p>
          </section>
          <section className="ar-section">
            <h2>How it works</h2>
            <ul className="ar-list">
              {project.build.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
          <section className="ar-section">
            <h2>What came of it</h2>
            <ul className="ar-list">
              {project.outcome.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
          <section className="ar-section">
            <h2>My part</h2>
            <p className="ar-text">{project.role}</p>
          </section>

          <section className="ar-section">
            <h2>More projects</h2>
            <ul className="ar-more">
              {others.map((entry) => (
                <li key={entry.slug}>
                  <Link to={`/work/${entry.slug}`} className="av-link">
                    {entry.title.replace(/:.*$/, '')}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default Project;
