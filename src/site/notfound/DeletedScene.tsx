import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FILMS, N, slug } from '@/components/movies/engine/films';
import { Elsewhere } from './parts';
import { missingPath } from './path';

/** Television static: grey noise redrawn a dozen times a second (once, with reduced motion). */
const Static: React.FC = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = canvas.current;
    const context = node?.getContext('2d');
    if (!node || !context) return;
    const image = context.createImageData(node.width, node.height);
    const draw = () => {
      const data = image.data;
      for (let i = 0; i < data.length; i += 4) {
        const value = Math.random() * 255;
        data[i] = value;
        data[i + 1] = value;
        data[i + 2] = value;
        data[i + 3] = 255;
      }
      context.putImageData(image, 0, 0);
    };
    draw();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(draw, 80);
    return () => window.clearInterval(timer);
  }, []);
  return <canvas ref={canvas} width={192} height={108} className="nf1-static" aria-hidden="true" />;
};

/** 1 · This scene was cut: an empty case at No. 000, a trailer of static, and a random film instead. */
export const DeletedScene: React.FC = () => {
  const navigate = useNavigate();
  const pick = () => navigate(`/films#${slug(FILMS[Math.floor(Math.random() * FILMS.length)])}`);
  return (
    <main className="nf nf1">
      <p className="nf1-meta">
        No. <strong>000</strong> of {N} <span aria-hidden="true">·</span> Deleted scene
      </p>
      <div className="nf1-screen">
        <Static />
        <span className="nf1-code" aria-hidden="true">
          404
        </span>
        <span className="nf1-time" aria-hidden="true">
          00:00 / 00:00
        </span>
      </div>
      <h1 className="nf1-title">This page didn’t make the final cut.</h1>
      <p className="nf1-sub">
        <code>{missingPath()}</code> isn’t in the collection.
      </p>
      <p className="nf1-actions">
        <button type="button" className="nf1-pick" onClick={pick}>
          <em>Pick one for me</em>
          <span>
            from {N} films <span aria-hidden="true">→</span>
          </span>
        </button>
        <Link to="/films" className="av-link">
          All films
        </Link>
      </p>
      <Elsewhere lead="Or:" />
    </main>
  );
};
