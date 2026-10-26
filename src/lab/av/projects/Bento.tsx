import React from 'react';
import { OrgLogo } from '../inline';
import { PROJECTS } from './data';
import { ProjectLinks, Stack } from './parts';
import './projects.css';

type Project = (typeof PROJECTS)[number];
type Mode = 'now' | 'short' | 'title' | 'kind' | 'verb' | 'pill' | 'problem' | 'part' | 'years' | 'sentence' | 'strip';

/** 2024–2026 → 2024–26, for a big line. */
const shortYears = (years: string) => years.replace(/^(\d{4})\s*–\s*\d{2}(\d{2})$/, '$1–$2');

const Meta: React.FC<{ project: Project; at?: boolean }> = ({ project, at = false }) => (
  <p className="pv-meta pv4-meta">
    <span>
      {project.category} · {project.years}
    </span>
    {at && project.heads.at && (
      <span className="pv4-at">
        at <OrgLogo id={project.heads.at} />
      </span>
    )}
  </p>
);

/** The middle of a tile: the big line and what follows it, which is all that changes between variations. */
const Head: React.FC<{ project: Project; mode: Mode; large: boolean }> = ({ project, mode, large }) => {
  const { heads } = project;
  switch (mode) {
    case 'short':
      return (
        <>
          <p className="pv4-big" aria-hidden="true">
            {heads.short}
          </p>
          <h3>{project.title}</h3>
          <p className="av-body pv4-text">{heads.line}</p>
        </>
      );
    case 'title':
      return (
        <>
          <h3 className="pv4-big pv4-big--title">{project.title}</h3>
          <p className="pv4-result">
            <strong>{project.metric}</strong> {project.metricLabel}
          </p>
          {large && <p className="av-body pv4-text">{project.summary}</p>}
        </>
      );
    case 'kind':
      return (
        <>
          <p className="pv4-big pv4-big--kind" aria-hidden="true">
            {heads.kind}
          </p>
          <h3>{project.title}</h3>
          <dl className="pv4-facts">
            {heads.facts.map(([value, label]) => (
              <div key={label}>
                <dt>{value}</dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>
        </>
      );
    case 'verb':
      return (
        <>
          <p className="pv4-big pv4-big--verb" aria-hidden="true">
            {heads.verb}
          </p>
          <h3>{project.title}</h3>
          <p className="av-body pv4-text">{heads.line}</p>
        </>
      );
    case 'problem':
      return (
        <>
          <p className="pv4-kicker">The problem</p>
          <p className="pv4-big pv4-big--quote" aria-hidden="true">
            {heads.problem}
          </p>
          <h3>{project.title}</h3>
          <p className="av-body pv4-text">{heads.line}</p>
        </>
      );
    case 'part':
      return (
        <>
          <p className="pv4-kicker">My part</p>
          <p className="pv4-big pv4-big--verb" aria-hidden="true">
            {heads.part}
          </p>
          <h3>{project.title}</h3>
          <p className="av-body pv4-text">{large ? project.summary : heads.line}</p>
        </>
      );
    case 'years':
      return (
        <>
          <p className="pv4-big pv4-big--years" aria-hidden="true">
            {shortYears(project.years)}
          </p>
          <h3>{project.title}</h3>
          <p className="av-body pv4-text">{heads.line}</p>
        </>
      );
    case 'sentence':
      return (
        <>
          <h3 className="pv4-small-title">{project.title}</h3>
          <p className="pv4-sentence">{heads.line}</p>
        </>
      );
    case 'strip':
      return (
        <>
          <p className="pv4-big" aria-hidden="true">
            {heads.short}
          </p>
          <h3>{project.title}</h3>
          {large && <p className="av-body pv4-text">{project.summary}</p>}
          <dl className="pv4-strip">
            {heads.facts.map(([value, label]) => (
              <div key={label}>
                <dt>{value}</dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>
        </>
      );
    case 'pill':
      return (
        <>
          <h3 className="pv4-big pv4-big--title">{project.title}</h3>
          <p className="av-body pv4-text">{large ? project.summary : heads.line}</p>
        </>
      );
    default:
      return (
        <>
          <p className="pv4-metric">{project.metric}</p>
          <p className="pv4-metric-label">{project.metricLabel}</p>
          <h3>{project.title}</h3>
          {large && <p className="av-body">{project.summary}</p>}
        </>
      );
  }
};

/** Bento: tiles of different sizes, the two widest-reaching projects largest. `mode` sets what the big line says. */
const Bento: React.FC<{ mode: Mode }> = ({ mode }) => (
  <div className="pv4" data-mode={mode}>
    {PROJECTS.map((project, index) => {
      const large = index < 2;
      return (
        <article key={project.slug} id={project.slug} className="pv4-tile" data-size={large ? 'large' : 'small'}>
          {mode === 'pill' ? (
            <p className="pv4-top">
              <span className="pv-meta">{project.years}</span>
              <span className="pv4-pill">{project.heads.result}</span>
            </p>
          ) : mode === 'years' ? (
            <p className="pv-meta pv4-meta">
              <span>{project.category}</span>
              {project.heads.at && (
                <span className="pv4-at">
                  at <OrgLogo id={project.heads.at} />
                </span>
              )}
            </p>
          ) : (
            <Meta project={project} at={mode === 'kind' || mode === 'part'} />
          )}
          <Head project={project} mode={mode} large={large} />
          {mode !== 'strip' && <Stack items={project.stack} max={large ? 5 : 3} />}
          <ProjectLinks project={project} className="pv4-links" />
          <span className="pv4-word" aria-hidden="true">
            {mode === 'pill' ? project.heads.short.replace(/^The /, '').charAt(0) : project.stack[0]}
          </span>
        </article>
      );
    })}
  </div>
);

/** Now: the number big. */
export const BentoNow: React.FC = () => <Bento mode="now" />;
/** 1 · The short name big, the numbers in the sentence under it. */
export const BentoShort: React.FC = () => <Bento mode="short" />;
/** 2 · The full title big, the result as a small line. */
export const BentoTitle: React.FC = () => <Bento mode="title" />;
/** 3 · What it is big, with where it was built and its facts. */
export const BentoKind: React.FC = () => <Bento mode="kind" />;
/** 4 · What it does big. */
export const BentoVerb: React.FC = () => <Bento mode="verb" />;
/** 5 · The title big, the result as a pill in the corner, the initial as the texture. */
export const BentoPill: React.FC = () => <Bento mode="pill" />;
/** 6 · The problem it answers, big, in quotes. */
export const BentoProblem: React.FC = () => <Bento mode="problem" />;
/** 7 · What I did on it, big. */
export const BentoPart: React.FC = () => <Bento mode="part" />;
/** 8 · The years big, like a timeline. */
export const BentoYears: React.FC = () => <Bento mode="years" />;
/** 9 · One sentence, with the numbers in it, as the headline. */
export const BentoSentence: React.FC = () => <Bento mode="sentence" />;
/** 10 · The short name big, the facts as a strip along the bottom. */
export const BentoStrip: React.FC = () => <Bento mode="strip" />;
