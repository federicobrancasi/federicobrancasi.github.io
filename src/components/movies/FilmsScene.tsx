import React, { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { getSiteTheme, useSiteTheme } from '@/lib/theme';
import { FILMS, N, TRAILER_COUNT, YEARS, slug } from './engine/films';
import { mountNocturne, type NocturneHandle, type Theme } from './engine/nocturne';
import { loadNocturneFonts } from './fonts';
import './nocturne.css';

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

/**
 * While the tray is up, the page behind it is the tray's own dark or light, with no scrolling (see nocturne.css).
 * Set before paint, so the site's backdrop never shows first. The engine changes the theme from then on, so
 * this only sets the one it starts in.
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

/** Two arrows crossing, the shuffle sign. */
const ShuffleIcon: React.FC = () => (
  <svg className="rf-icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
    <path d="M2.5 6h3.2c1.6 0 2.6.7 3.5 2l2.6 4c.9 1.3 1.9 2 3.5 2h2.2M14.6 3.6 17 6l-2.4 2.4M2.5 14h3.2c1 0 1.8-.3 2.4-.9M11.9 6.9c.6-.6 1.4-.9 2.4-.9H17M14.6 11.6 17 14l-2.4 2.4" />
  </svg>
);

// TEMPORARY while choosing: ?rf=1, 2 or 3 shows a version of the "Random film" button.
const RF = new URLSearchParams(window.location.search).get('rf') ?? '1';

/** "Random film": the tray spins and stops on a film. */
const RandomFilm: React.FC = () =>
  RF === '2' ? (
    <button className="pill dark rf-solid" type="button" data-do="shuffle">
      <ShuffleIcon /> Random film
    </button>
  ) : RF === '3' ? (
    <button className="rf-serif" type="button" data-do="shuffle">
      <em>Pick one for me</em>
      <span className="rf-serif-meta">
        from {N} films <span aria-hidden="true">→</span>
      </span>
    </button>
  ) : (
    <button className="link rf-link" type="button" data-do="shuffle">
      <span className="rf-turn" aria-hidden="true">
        ↻
      </span>{' '}
      Surprise me
    </button>
  );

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
const NocturneMarkup = memo(function NocturneMarkup({ header }: { header: React.ReactNode }) {
  return (
    <>
      <div className="spot" aria-hidden="true" />
      <div className="stage" aria-hidden="true" />
      <header className="top ui">
        {header}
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
            <RandomFilm />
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

export interface FilmsSceneProps {
  /**
   * The page's header (name, pages, Dark · Light). Buttons with `.mode button[data-mode]` inside it are wired to the
   * site theme by the engine; any other theme switch should call setSiteTheme itself.
   */
  header: React.ReactNode;
  /** The page without WebGL 2, or if the engine can't start. */
  fallback: React.ReactNode;
  /** Extra classes on the page's root, for a design that restyles its text layer. */
  className?: string;
}

/**
 * The 3D films page (13B Nocturne): mounts the engine once the fonts it paints with are in, in the site's dark or
 * light. Without WebGL 2, or if the engine can't start, it's the fallback.
 */
export const FilmsScene: React.FC<FilmsSceneProps> = ({ header, fallback, className }) => {
  const [webgl] = useState(supportsWebGL2);
  const [theme, setTheme] = useSiteTheme();
  // The engine takes the theme it starts in, and is told about changes after (with a cross-fade).
  const [initialTheme] = useState(theme);
  const [failed, setFailed] = useState(!webgl);
  const root = useRef<HTMLDivElement>(null);
  const handle = useRef<NocturneHandle | null>(null);
  useSceneChrome(initialTheme, !failed);

  useEffect(() => {
    if (!webgl) {
      return;
    }
    let cancelled = false;
    void loadNocturneFonts().then(() => {
      if (cancelled || !root.current) {
        return;
      }
      try {
        handle.current = mountNocturne(root.current, { theme: initialTheme, onThemeChange: setTheme });
        // The theme may have changed while the fonts loaded.
        handle.current.setTheme(getSiteTheme());
      } catch (error) {
        console.error('The films page could not start; showing the list instead.', error);
        setFailed(true);
      }
    });
    return () => {
      cancelled = true;
      handle.current?.dispose();
      handle.current = null;
    };
  }, [webgl, setTheme, initialTheme]);

  useEffect(() => {
    handle.current?.setTheme(theme);
  }, [theme]);

  if (failed) {
    return <>{fallback}</>;
  }
  return (
    <div ref={root} className={className ? `nocturne ${className}` : 'nocturne'} data-theme={initialTheme}>
      <NocturneMarkup header={header} />
    </div>
  );
};
