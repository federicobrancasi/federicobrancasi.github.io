import React, { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { ClassicMovies } from '@/components/movies/ClassicMovies';
import { FILMS, N, TRAILER_COUNT, YEARS, slug } from '@/components/movies/engine/films';
import { mountNocturne, type Theme } from '@/components/movies/engine/nocturne';
import { loadNocturneFonts } from '@/components/movies/fonts';
import '@/components/movies/nocturne.css';

/** three.js draws with WebGL 2 only. The test context is let go at once: browsers allow only a few at a time. */
function supportsWebGL2(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

/** The page opens dark; ?theme=light (kept in the address by the Dark · Light switch) opens it light. */
function themeFromAddress(): Theme {
  return new URLSearchParams(window.location.search).get('theme') === 'light' ? 'light' : 'dark';
}

/** Unlisted for now: kept out of search results. */
function usePageMeta() {
  useEffect(() => {
    const previousTitle = document.title;
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);
    document.title = 'Films | Federico Brancasi';
    return () => {
      robots.remove();
      document.title = previousTitle;
    };
  }, []);
}

/**
 * While the tray is up, the page behind it is the tray's own dark or light, with no scrolling (see nocturne.css).
 * Set before paint, so the site's backdrop never shows first. The engine changes the theme from then on.
 */
function useSceneChrome(theme: Theme, active: boolean) {
  useLayoutEffect(() => {
    if (!active) {
      return;
    }
    const root = document.documentElement;
    root.classList.add('nocturne-page');
    root.dataset.nocturneTheme = theme;
    return () => {
      root.classList.remove('nocturne-page');
      delete root.dataset.nocturneTheme;
    };
  }, [theme, active]);
}

const Arrow: React.FC<{ children: string }> = ({ children }) => <span aria-hidden="true">{children}</span>;

/** One of the trailer's icons: thin white lines (or shapes) on a 20-pixel grid. */
const Icon: React.FC<{ name: string; children: React.ReactNode }> = ({ name, children }) => (
  <svg className={`tp-icon i-${name}`} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

/**
 * Play/pause, sound and full screen, along the bottom of the trailer. The engine shows them and names them for what
 * they'd do (see engine/orbit.ts); each icon shows for its button's state (see nocturne.css).
 */
function TrailerControls() {
  return (
    <div className="tp-controls">
      <button className="tp-button tp-play" type="button" data-do="play" aria-label="Pause the trailer" aria-keyshortcuts="K">
        <Icon name="pause">
          <path d="M6.25 4.75h2.5v10.5h-2.5zM11.25 4.75h2.5v10.5h-2.5z" />
        </Icon>
        <Icon name="play">
          <path d="M6.5 4.4v11.2c0 .5.55.8.97.53l8.6-5.6a.63.63 0 0 0 0-1.06l-8.6-5.6a.63.63 0 0 0-.97.53z" />
        </Icon>
      </button>
      <span className="tp-gap" />
      <button className="tp-button tp-sound" type="button" data-do="sound" aria-label="Turn the sound on" aria-keyshortcuts="M">
        <Icon name="muted">
          <path d="M3.25 7.6h2.9l4.1-3.35v11.5l-4.1-3.35h-2.9z" />
          <path className="line" d="M13.25 7.75l4.5 4.5M17.75 7.75l-4.5 4.5" />
        </Icon>
        <Icon name="sound">
          <path d="M3.25 7.6h2.9l4.1-3.35v11.5l-4.1-3.35h-2.9z" />
          <path className="line" d="M13 7.4a3.6 3.6 0 0 1 0 5.2M15.3 5.2a6.8 6.8 0 0 1 0 9.6" />
        </Icon>
      </button>
      <button className="tp-button tp-full" type="button" data-do="fullscreen" aria-label="Full screen" aria-keyshortcuts="F">
        <Icon name="expand">
          <path className="line" d="M3.75 7.75v-4h4M12.25 3.75h4v4M16.25 12.25v4h-4M7.75 16.25h-4v-4" />
        </Icon>
        <Icon name="shrink">
          <path className="line" d="M7.75 3.75v4h-4M16.25 7.75h-4v-4M12.25 16.25v-4h4M3.75 12.25h4v4" />
        </Icon>
      </button>
    </div>
  );
}

/**
 * The page's markup, which the engine fills in and drives (see engine/orbit.ts). It's rendered once: React must not
 * redo what the engine changes, such as the pressed mode or the film's text.
 */
const NocturneMarkup = memo(function NocturneMarkup({ theme }: { theme: Theme }) {
  return (
    <>
      <div className="spot" aria-hidden="true" />
      <div className="stage" aria-hidden="true" />
      <header className="top ui">
        <Link to={ROUTES.HOME} className="brand">
          Federico Brancasi <small>Films</small>
        </Link>
        <div className="mode" role="group" aria-label="Color mode">
          <button type="button" data-mode="dark" aria-pressed={theme === 'dark'}>
            Dark
          </button>
          <span aria-hidden="true">·</span>
          <button type="button" data-mode="light" aria-pressed={theme === 'light'}>
            Light
          </button>
        </div>
      </header>
      <section className="info ui">
        <p className="kicker" />
        <h1 className="title" />
        <p className="credits" />
        <p className="desc" />
        <div className="actions">
          <button className="pill dark" type="button" data-do="open">
            Open the film
          </button>
          <button className="pill line spin" type="button" data-do="shuffle" aria-keyshortcuts="S">
            Shuffle
          </button>
        </div>
      </section>
      <div className="foot ui">
        <p className="hint">
          Every film I own, from A to Z. Drag, scroll or use the arrow keys to turn the tray: the film under the light
          is the one that's up.
        </p>
        <p className="count">{`${N} films · ${YEARS[0]}–${YEARS[1]} · ${TRAILER_COUNT} trailers`}</p>
        {/* Every film as a link, for screen readers and search engines: each opens its film. */}
        <nav className="films" aria-label="All films">
          <ol>
            {FILMS.map((film) => (
              <li key={film.index}>
                <a href={`#${slug(film)}`} data-film={film.index}>
                  {film.year ? `${film.title} (${film.year})` : film.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
      <section className="detail" aria-label="The film">
        <div className="d-left">
          <div className="d-head chrome">
            <button className="link" type="button" data-do="close">
              <Arrow>←</Arrow> All films
            </button>
            <p className="d-kicker" />
          </div>
          <div className="d-body">
            <div className="d-slot" />
            <div className="d-text">
              <h2 className="d-title" data-rise="" tabIndex={-1} />
              <p className="d-credits" data-rise="" />
              <p className="d-desc" data-rise="" />
            </div>
          </div>
        </div>
        <div className="d-right">
          <div className="d-head chrome">
            <span className="running">Films</span>
            <span className="steps">
              <button className="link" type="button" data-do="prev">
                <Arrow>←</Arrow> Previous
              </button>
              <button className="link" type="button" data-do="next">
                Next <Arrow>→</Arrow>
              </button>
            </span>
          </div>
          <div className="screen-box" />
          <div className="timeline chrome">
            <div className="scrub">
              <input className="seek" type="range" min={0} max={0} step={1} defaultValue={0} aria-label="Trailer position" aria-disabled="true" />
              <div className="track" aria-hidden="true">
                <div className="bars">
                  <span className="ghost" />
                  <span className="fill" />
                </div>
                <span className="head" />
              </div>
            </div>
            <span className="label" />
            <span className="time" />
          </div>
          <dl className="d-facts d-text" data-rise="" />
          <div className="d-controls chrome">
            <button className="pill line" type="button" data-do="shuffle">
              Random film
            </button>
          </div>
        </div>
      </section>
      <div className="screen" role="region" aria-label="Trailer">
        <TrailerControls />
      </div>
      <div className="announce sr-only" role="status" />
    </>
  );
});

/** Mounts the engine once the fonts it paints with are in; if it can't start, the 2D page takes over. */
const NocturneScene: React.FC = () => {
  const [theme] = useState(themeFromAddress);
  const [failed, setFailed] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useSceneChrome(theme, !failed);

  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | undefined;
    void loadNocturneFonts().then(() => {
      if (cancelled || !root.current) {
        return;
      }
      try {
        dispose = mountNocturne(root.current, { theme });
      } catch (error) {
        console.error('The films page could not start; showing the 2D page instead.', error);
        setFailed(true);
      }
    });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [theme]);

  if (failed) {
    return <ClassicMovies />;
  }
  return (
    <div ref={root} className="nocturne" data-theme={theme}>
      <NocturneMarkup theme={theme} />
    </div>
  );
};

/** Unlisted preview of the 3D films page (13B Nocturne); without WebGL 2 it's the 2D page. */
const MoviesPreview: React.FC = () => {
  usePageMeta();
  const [webgl] = useState(supportsWebGL2);
  return webgl ? <NocturneScene /> : <ClassicMovies />;
};

export default MoviesPreview;
