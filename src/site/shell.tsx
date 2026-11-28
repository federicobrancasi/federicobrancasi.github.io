import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { SOCIAL_LINKS } from '@/constants';
import { useSiteTheme } from '@/lib/theme';
import { useZurichTime } from './page';
import type { Picture } from './data';
import './site.css';

export const ThemeSwitch: React.FC = () => {
  const [theme, setTheme] = useSiteTheme();
  return (
    <div className="av-mode" role="group" aria-label="Color mode">
      {(['dark', 'light'] as const).map((mode, index) => (
        <React.Fragment key={mode}>
          {index > 0 && <span aria-hidden="true">·</span>}
          <button type="button" aria-pressed={theme === mode} onClick={() => setTheme(mode)}>
            {mode === 'dark' ? 'Dark' : 'Light'}
          </button>
        </React.Fragment>
      ))}
    </div>
  );
};

/** Name, the three pages and Dark · Light, as on the films page. */
export const HeaderItems: React.FC = () => {
  const { pathname } = useLocation();
  return (
    <>
      <Link to="/" className="av-brand">
        Federico Brancasi
      </Link>
      <nav className="av-nav" aria-label="Pages">
        {[
          ['work', 'Work'],
          ['films', 'Films'],
          ['cv', 'CV'],
        ].map(([path, label]) => (
          <NavLink
            key={path}
            to={`/${path}`}
            className={({ isActive }) => (isActive ? 'is-active' : undefined)}
            // Already on that page (scrolled down, say): back to its top.
            onClick={() => pathname === `/${path}` && window.scrollTo({ top: 0, behavior: 'instant' })}
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <ThemeSwitch />
    </>
  );
};

export const Header: React.FC<{ solid?: boolean; over?: boolean }> = ({ solid, over }) => (
  <header className="av-top" data-solid={solid || undefined} data-over={over || undefined}>
    <HeaderItems />
  </header>
);

export const Socials: React.FC = () => (
  <ul className="av-socials">
    {SOCIAL_LINKS.map((link) => (
      <li key={link.name}>
        <a href={link.url} target={link.url.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
          {link.name}
        </a>
      </li>
    ))}
  </ul>
);

export const Footer: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const time = useZurichTime();
  return (
    <footer className="av-foot">
      <p>
        Zürich <span className="av-dim">{time}</span>
      </p>
      <Socials />
      {children}
    </footer>
  );
};

// ------------------------------------------------------------------ the home page's hover picture

/** How each print lands on the stack: a small turn and shift, never the same twice in a row. */
const PRINT_POSES = [
  [-6, -10, 4],
  [5, 12, -6],
  [-2, -4, -10],
  [8, 16, 6],
  [-9, -14, -2],
  [3, 6, 10],
  [-4, 10, -8],
  [7, -12, 2],
  [-7, 4, 8],
].map(([turn, x, y]) => ({ '--turn': `${turn}deg`, '--x': `${x}px`, '--y': `${y}px` }) as React.CSSProperties);

/** The picture that follows the pointer while a linked word is hovered (desktop only). */
export const Follower: React.FC<{ picture: Picture | null; posters: string[] }> = ({ picture: hovered, posters }) => {
  const element = useRef<HTMLDivElement>(null);
  // While it fades out, the follower keeps showing the picture it had, not the posters it shows by default.
  const [last, setLast] = useState<Picture | null>(hovered);
  if (hovered && hovered !== last) setLast(hovered);
  const picture = hovered ?? last;
  const [poster, setPoster] = useState(0);
  useEffect(() => {
    const move = (event: PointerEvent) => {
      const node = element.current;
      if (!node) return;
      // Beside the pointer, and kept on the screen: to its left near the right edge, above it near the bottom.
      const width = node.offsetWidth || 200;
      const height = node.offsetHeight || 200;
      const x = event.clientX + 24 + width > window.innerWidth - 12 ? event.clientX - 24 - width : event.clientX + 24;
      const y = Math.min(Math.max(12, event.clientY - height - 18), window.innerHeight - height - 12);
      node.style.setProperty('transform', `translate(${x}px, ${y}px)`);
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);
  const cycling = Boolean(picture && 'posters' in picture);
  useEffect(() => {
    if (!cycling) return;
    const timer = window.setInterval(() => setPoster((value) => (value + 1) % posters.length), 260);
    return () => window.clearInterval(timer);
  }, [cycling, posters.length]);
  // A gallery: screenshots (VS Code) fade into each other; photos (Zürich) land on top of each other like prints, each
  // a little askew, at most three at a time, the oldest fading as the next one lands. It starts from the first each time.
  const gallery = picture && 'gallery' in picture ? picture.gallery : null;
  const stacked = Boolean(gallery && !(picture && 'shape' in picture && picture.shape === 'wide'));
  const [slide, setSlide] = useState(0);
  const [stack, setStack] = useState<{ id: number; photo: number }[]>([]);
  const active = Boolean(hovered);
  useEffect(() => {
    // Each hover starts from the first photo; while it fades out, it stays as it was.
    if (!gallery || !active) return;
    setSlide(0);
    setStack([{ id: 0, photo: 0 }]);
    let id = 0;
    const timer = window.setInterval(
      () => {
        id += 1;
        setSlide((value) => (value + 1) % gallery.length);
        // Four kept: three showing, and the oldest on its way out.
        setStack((current) => [...current, { id, photo: id % gallery.length }].slice(-4));
      },
      stacked ? 1000 : 1600,
    );
    return () => window.clearInterval(timer);
  }, [gallery, stacked, active]);
  const pages = picture && 'pages' in picture ? picture.pages : null;
  const src = picture && 'src' in picture ? picture.src : posters[poster];
  const shape = picture && 'shape' in picture ? picture.shape : 'portrait';
  return (
    <div ref={element} className="av-follower" data-shown={Boolean(hovered) || undefined} aria-hidden="true">
      {gallery && stacked ? (
        <span className="av-follower-stack">
          {stack.map((item, index) => (
            <img
              key={item.id}
              src={gallery[item.photo]}
              alt=""
              data-leaving={(stack.length > 3 && index === 0) || undefined}
              style={PRINT_POSES[item.id % PRINT_POSES.length]}
            />
          ))}
        </span>
      ) : gallery ? (
        <span className="av-follower-gallery" data-shape={picture && 'shape' in picture ? picture.shape : undefined}>
          {gallery.map((photo, index) => (
            <img key={photo} src={photo} alt="" data-on={index === slide || undefined} />
          ))}
        </span>
      ) : pages ? (
        <span className="av-follower-pages">
          {pages.map((page) => (
            <img key={page} src={page} alt="" data-shape="page" />
          ))}
        </span>
      ) : (
        <img src={src} alt="" data-shape={shape} />
      )}
    </div>
  );
};
