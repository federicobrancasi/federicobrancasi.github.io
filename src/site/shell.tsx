import React, { useEffect, useReducer, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { SOCIAL_LINKS } from '@/constants';
import { useSiteTheme } from '@/lib/theme';
import { useZurichTime } from './page';
import { PRINT_POSES, type Picture } from './data';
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

/** Name, the four pages and Dark · Light, as on the films page. */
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
          ['help', 'How I can help'],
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

/** The hover pictures' images that are loaded and decoded, ready to show at once. */
const readyImages = new Set<string>();
const loadingImages = new Map<string, Promise<void>>();

function loadImage(url: string): Promise<void> {
  let loading = loadingImages.get(url);
  if (!loading) {
    const image = new Image();
    image.src = url;
    loading = image
      .decode()
      .then(() => {
        readyImages.add(url);
      })
      .catch(() => undefined);
    loadingImages.set(url, loading);
  }
  return loading;
}

/** Every image a picture can show. */
function imagesOf(picture: Picture, posters: string[]): string[] {
  if ('src' in picture) return [picture.src];
  if ('pages' in picture) return picture.pages;
  if ('gallery' in picture) return picture.gallery;
  return posters;
}

/** The images a picture needs to show: its first (both pages of the CVs; for the film list, the poster it's on). */
function firstImagesOf(picture: Picture, posters: string[], poster: number): string[] {
  if ('src' in picture) return [picture.src];
  if ('pages' in picture) return picture.pages;
  if ('gallery' in picture) return [picture.gallery[0]];
  return [posters[poster]];
}

/** Whether a picture can show now. */
function isReady(picture: Picture, posters: string[], poster: number): boolean {
  return firstImagesOf(picture, posters, poster).every((url) => readyImages.has(url));
}

/**
 * The picture that follows the pointer while a linked word is hovered (desktop only). It shows a picture only once its
 * image is in, so it never shows another word's picture (or a film poster) while the right one loads; `preload` lists
 * the pictures to load while the page is idle, so they're there by the time they're pointed at.
 */
export const Follower: React.FC<{ picture: Picture | null; posters: string[]; preload?: Picture[] }> = ({
  picture: hovered,
  posters,
  preload = [],
}) => {
  const element = useRef<HTMLDivElement>(null);
  const [, imageArrived] = useReducer((count: number) => count + 1, 0);
  const [poster, setPoster] = useState(0);
  const ready = Boolean(hovered && isReady(hovered, posters, poster));
  // While it fades out, the follower keeps showing the picture it had.
  const [last, setLast] = useState<Picture | null>(null);
  if (hovered && ready && hovered !== last) setLast(hovered);
  const picture = hovered ? (ready ? hovered : null) : last;
  const hoveredImages = hovered ? imagesOf(hovered, posters).join(' ') : '';
  const firstImages = hovered ? firstImagesOf(hovered, posters, poster).join(' ') : '';
  const firstImagesNow = useRef(firstImages);
  firstImagesNow.current = firstImages;
  useEffect(() => {
    if (!hoveredImages) return;
    let current = true;
    // What it needs to show first, on its own, so it isn't slowed down by the rest.
    const first = firstImagesNow.current.split(' ');
    Promise.all(first.map(loadImage)).then(() => {
      if (!current) return;
      imageArrived();
      for (const url of hoveredImages.split(' ')) {
        loadImage(url).then(() => current && imageArrived());
      }
    });
    return () => {
      current = false;
    };
  }, [hoveredImages]);
  const preloadImages = [...preload.flatMap((item) => imagesOf(item, posters)), ...posters].join(' ');
  useEffect(() => {
    let stopped = false;
    // One at a time, so a picture pointed at meanwhile doesn't share the connection with all the others.
    const start = async () => {
      for (const url of preloadImages.split(' ')) {
        if (stopped) return;
        await loadImage(url);
      }
    };
    // Safari has no requestIdleCallback: a moment after the page is up instead.
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(start, { timeout: 2500 });
      return () => {
        stopped = true;
        window.cancelIdleCallback(id);
      };
    }
    const timer = setTimeout(start, 1200);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [preloadImages]);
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
    // On to the next poster that's in, so the film list's picture never waits on one.
    const next = (value: number) => {
      for (let step = 1; step < posters.length; step += 1) {
        const index = (value + step) % posters.length;
        if (readyImages.has(posters[index])) return index;
      }
      return value;
    };
    const timer = window.setInterval(() => setPoster(next), 260);
    return () => window.clearInterval(timer);
  }, [cycling, posters]);
  // A gallery: screenshots (VS Code) fade into each other; photos (Zürich) land on top of each other like prints, each
  // a little askew, at most three at a time, the oldest fading as the next one lands. It starts from the first each time.
  const gallery = picture && 'gallery' in picture ? picture.gallery : null;
  const stacked = Boolean(gallery && !(picture && 'shape' in picture && picture.shape === 'wide'));
  const [slide, setSlide] = useState(0);
  const [stack, setStack] = useState<{ id: number; photo: number }[]>([]);
  const active = Boolean(hovered && ready);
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
    <div ref={element} className="av-follower" data-shown={active || undefined} aria-hidden="true">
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
        picture && <img key={src} src={src} alt="" data-shape={shape} />
      )}
    </div>
  );
};
