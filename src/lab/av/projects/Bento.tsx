import React from 'react';
import { OrgLogo } from '../inline';
import { PROJECTS } from './data';
import { ProjectLinks, Stack } from './parts';
import './projects.css';

type Project = (typeof PROJECTS)[number];
type Size = 'feature' | 'large' | 'small';
/** Now: the number big. The rest put the problem each project answers first, and differ in how they name it. */
type Mode = 'now' | 'problem' | 'answer' | 'titletop' | 'short' | 'split' | 'footer' | 'clean';

const At: React.FC<{ project: Project }> = ({ project }) =>
  project.heads.at ? (
    <span className="pv4-at">
      at <OrgLogo id={project.heads.at} />
    </span>
  ) : null;

const Meta: React.FC<{ project: Project; at?: boolean }> = ({ project, at = true }) => (
  <p className="pv-meta pv4-meta">
    <span>
      {project.category} · {project.years}
    </span>
    {at && <At project={project} />}
  </p>
);

const Quote: React.FC<{ project: Project; className?: string }> = ({ project, className = 'pv4-big pv4-big--quote' }) => (
  <p className={className}>{project.heads.problem}</p>
);

/** The middle of a tile, which is what changes between the versions. */
const Head: React.FC<{ project: Project; mode: Mode; size: Size }> = ({ project, mode, size }) => {
  const { heads } = project;
  const wide = size !== 'small';
  switch (mode) {
    case 'problem':
      return (
        <>
          <p className="pv4-kicker">The problem</p>
          <Quote project={project} />
          <h3>{project.title}</h3>
          <p className="av-body pv4-text">{heads.line}</p>
        </>
      );
    case 'answer':
      return (
        <>
          <Quote project={project} />
          <p className="pv4-so">So I built</p>
          <h3 className="pv4-answer">{heads.name}</h3>
          <p className="av-body pv4-text">{heads.line}</p>
        </>
      );
    case 'titletop':
      return (
        <>
          <h3 className="pv4-big pv4-big--title pv4-top-title">{project.title}</h3>
          <Quote project={project} className="pv4-quote-sm" />
          <p className="av-body pv4-text">{heads.line}</p>
        </>
      );
    case 'short':
      return (
        <>
          <h3 className="pv4-big pv4-big--name">{heads.name}</h3>
          <Quote project={project} className="pv4-quote-sub" />
          <p className="pv4-full-title">{project.title}</p>
          <p className="av-body pv4-text">{heads.line}</p>
        </>
      );
    case 'split':
      return (
        <div className="pv4-split">
          <div className="pv4-split-left">
            <p className="pv4-kicker">The problem</p>
            <Quote project={project} />
          </div>
          <div className="pv4-split-right">
            <h3>{project.title}</h3>
            <p className="av-body pv4-text">{heads.line}</p>
            <Stack items={project.stack} max={wide ? 5 : 3} />
            <ProjectLinks project={project} className="pv4-links" />
          </div>
        </div>
      );
    case 'footer':
      return (
        <>
          <p className="pv4-kicker">The problem</p>
          <Quote project={project} />
          <p className="av-body pv4-text">{heads.line}</p>
        </>
      );
    case 'clean':
      return (
        <>
          <h3 className="pv4-clean-title">
            {heads.name}
            <span>{heads.subtitle}</span>
          </h3>
          <Quote project={project} className="pv4-quote-sm" />
          <p className="av-body pv4-text">{heads.line}</p>
        </>
      );
    default:
      return (
        <>
          <p className="pv4-metric">{project.metric}</p>
          <p className="pv4-metric-label">{project.metricLabel}</p>
          <h3>{project.title}</h3>
          {wide && <p className="av-body">{project.summary}</p>}
        </>
      );
  }
};

/** The footer version's bar: the title, the years, where, and the links as arrows. */
const FooterBar: React.FC<{ project: Project }> = ({ project }) => (
  <div className="pv4-bar">
    <div>
      <h3>{project.heads.name}</h3>
      <p className="pv-meta">
        {project.years}
        {project.heads.at && (
          <>
            {' · '}
            <At project={project} />
          </>
        )}
      </p>
    </div>
    <p className="pv4-bar-links">
      {project.links?.map((link) => (
        <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" aria-label={`${project.heads.name}: ${link.label}`}>
          {link.label} <span aria-hidden="true">↗</span>
        </a>
      ))}
    </p>
  </div>
);

/** Bento: HyDRA across the top, the two widest-reaching projects next, then three. `mode` sets how a tile reads. */
const Bento: React.FC<{ mode: Mode }> = ({ mode }) => (
  <div className="pv4" data-mode={mode}>
    {PROJECTS.map((project, index) => {
      const size: Size = index === 0 ? 'feature' : index < 3 ? 'large' : 'small';
      return (
        <article key={project.slug} id={project.slug} className="pv4-tile" data-size={size}>
          {mode === 'footer' ? <p className="pv-meta pv4-meta">{project.category}</p> : <Meta project={project} at={mode !== 'now'} />}
          <Head project={project} mode={mode} size={size} />
          {mode !== 'split' && mode !== 'footer' && (
            <>
              <Stack items={project.stack} max={size === 'small' ? 3 : 5} />
              <ProjectLinks project={project} className="pv4-links" />
            </>
          )}
          {mode === 'footer' && <FooterBar project={project} />}
          {mode === 'now' && (
            <span className="pv4-word" aria-hidden="true">
              {project.stack[0]}
            </span>
          )}
        </article>
      );
    })}
  </div>
);

/** Now: the number big. */
export const BentoNow: React.FC = () => <Bento mode="now" />;
/** 1 · The problem as a quote, the title under it (the one picked). */
export const BentoProblem: React.FC = () => <Bento mode="problem" />;
/** 2 · The problem, then "So I built" and the name in the serif. */
export const BentoAnswer: React.FC = () => <Bento mode="answer" />;
/** 3 · The title as the headline, the problem under it. */
export const BentoTitleTop: React.FC = () => <Bento mode="titletop" />;
/** 4 · The short name big, the problem as its subtitle. */
export const BentoShortName: React.FC = () => <Bento mode="short" />;
/** 5 · The problem on the left, the project on the right. */
export const BentoSplit: React.FC = () => <Bento mode="split" />;
/** 6 · The problem big; the name, years and links in a bar at the bottom. */
export const BentoFooter: React.FC = () => <Bento mode="footer" />;
/** 7 · Clean titles: the name, what the rest of the title said as a line under it, then the problem. */
export const BentoClean: React.FC = () => <Bento mode="clean" />;
