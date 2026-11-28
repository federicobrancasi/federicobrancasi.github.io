import React, { useEffect, useRef } from 'react';
import { Elsewhere } from './parts';
import { missingPath } from './path';

/**
 * 2 · A badge for nobody: a blank visitor badge on a lanyard, swaying. Grab it and it swings; let go and it settles.
 * A pendulum: the angle accelerates back towards hanging straight, with a little damping.
 */
export const VisitorBadge: React.FC = () => {
  const swing = useRef<HTMLDivElement>(null);
  const pivot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = swing.current;
    const top = pivot.current;
    if (!node || !top) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let angle = reduced ? 0 : 0.32;
    let speed = 0;
    let held: { offset: number } | null = null;
    let frame = 0;
    let last = performance.now();
    const pointerAngle = (event: PointerEvent) => {
      const box = top.getBoundingClientRect();
      return Math.atan2(event.clientX - (box.left + box.width / 2), event.clientY - box.top);
    };
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      if (!held) {
        speed += -9 * Math.sin(angle) * dt;
        speed *= Math.pow(0.55, dt);
        angle += speed * dt;
      }
      node.style.transform = `rotate(${(-angle * 180) / Math.PI}deg)`;
      frame = requestAnimationFrame(step);
    };
    const down = (event: PointerEvent) => {
      node.setPointerCapture(event.pointerId);
      held = { offset: pointerAngle(event) - angle };
      speed = 0;
    };
    const move = (event: PointerEvent) => {
      if (!held) return;
      const next = Math.max(-1.1, Math.min(1.1, pointerAngle(event) - held.offset));
      speed = (next - angle) * 60;
      angle = next;
    };
    const up = () => {
      held = null;
    };
    node.addEventListener('pointerdown', down);
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerup', up);
    node.addEventListener('pointercancel', up);
    if (reduced) {
      node.style.transform = 'none';
    } else {
      frame = requestAnimationFrame(step);
    }
    return () => {
      cancelAnimationFrame(frame);
      node.removeEventListener('pointerdown', down);
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerup', up);
      node.removeEventListener('pointercancel', up);
    };
  }, []);

  return (
    <main className="nf nf2">
      <div className="nf2-hang">
        <div ref={pivot} className="nf2-pivot" />
        <div ref={swing} className="nf2-swing" aria-hidden="true">
          <span className="nf2-strap" />
          <span className="nf2-clip" />
          <span className="nf2-card">
            <span className="nf2-hole" />
            <span className="nf2-photo" />
            <span className="nf2-role">Visitor</span>
            <span className="nf2-code">404</span>
            <span className="nf2-path">{missingPath()}</span>
            <span className="nf2-bars" />
            <span className="nf2-stamp">Access denied</span>
          </span>
        </div>
      </div>
      <div className="nf2-text">
        <p className="av-kicker">404 · No badge</p>
        <h1 className="nf2-title">You don’t have a badge for this page.</h1>
        <p className="nf2-sub">Nobody does: it doesn’t exist. Grab the badge if you like.</p>
        <Elsewhere lead="These badges work:" />
      </div>
    </main>
  );
};
