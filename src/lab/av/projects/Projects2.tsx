import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PROJECTS, pad } from './data';
import { ProjectLinks, Stack } from './parts';
import './projects.css';

/** 2 · Carousel: big cards in a row that's swiped, dragged or stepped with the arrows. */
export const Projects2: React.FC = () => {
  const track = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const drag = useRef<{ x: number; left: number } | null>(null);
  // A drag that moved shouldn't also follow the link it ended on.
  const dragged = useRef(false);

  const update = useCallback(() => {
    const element = track.current;
    if (!element) return;
    const max = element.scrollWidth - element.clientWidth;
    setProgress(max > 0 ? element.scrollLeft / max : 0);
    setAtStart(element.scrollLeft < 4);
    setAtEnd(element.scrollLeft > max - 4);
  }, []);

  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [update]);

  const step = (direction: number) => {
    const element = track.current;
    const card = element?.querySelector<HTMLElement>('.pv2-card');
    if (element && card) element.scrollBy({ left: direction * (card.offsetWidth + 16), behavior: 'smooth' });
  };

  return (
    <div className="pv2">
      <div
        ref={track}
        className="pv2-track"
        onScroll={update}
        onPointerDown={(event) => {
          if (event.pointerType !== 'mouse') return;
          drag.current = { x: event.clientX, left: track.current?.scrollLeft ?? 0 };
          dragged.current = false;
        }}
        onPointerMove={(event) => {
          const state = drag.current;
          if (!state || !track.current) return;
          const dx = event.clientX - state.x;
          if (Math.abs(dx) > 4) {
            dragged.current = true;
            track.current.dataset.dragging = '';
          }
          track.current.scrollLeft = state.left - dx;
        }}
        onPointerUp={() => {
          drag.current = null;
          if (track.current) delete track.current.dataset.dragging;
        }}
        onPointerLeave={() => {
          drag.current = null;
          if (track.current) delete track.current.dataset.dragging;
        }}
        onClickCapture={(event) => {
          if (dragged.current) event.preventDefault();
        }}
      >
        {PROJECTS.map((project, index) => (
          <article key={project.slug} id={project.slug} className="pv2-card">
            <p className="pv-meta pv2-top">
              <span>{pad(index + 1)}</span>
              <span>{project.years}</span>
            </p>
            <p className="pv2-metric">{project.metric}</p>
            <p className="pv-meta">{project.metricLabel}</p>
            <h3>{project.title}</h3>
            <p className="av-body">{project.summary}</p>
            <Stack items={project.stack} />
            <ProjectLinks project={project} className="pv2-links" />
          </article>
        ))}
      </div>
      <div className="pv2-controls">
        <span className="pv2-progress" aria-hidden="true">
          <span style={{ width: `${Math.max(12, progress * 100)}%` }} />
        </span>
        <button type="button" onClick={() => step(-1)} disabled={atStart} aria-label="Previous project">
          ←
        </button>
        <button type="button" onClick={() => step(1)} disabled={atEnd} aria-label="Next project">
          →
        </button>
      </div>
    </div>
  );
};
