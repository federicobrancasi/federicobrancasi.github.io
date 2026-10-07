const FONT_STYLESHEET =
  'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Instrument+Serif&display=swap';
const FONT_FACES = [
  '400 16px "IBM Plex Mono"',
  '500 16px "IBM Plex Mono"',
  '600 16px "IBM Plex Mono"',
  '400 16px "Instrument Serif"',
  '400 16px Inter',
  '600 16px Inter',
  '700 16px Inter',
];
const TIMEOUT_MS = 3000;

let loading: Promise<void> | null = null;

function loadStylesheet(href: string): Promise<void> {
  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.onload = () => resolve();
    link.onerror = () => resolve();
    document.head.appendChild(link);
  });
}

/**
 * Loads the badge page fonts once. Canvas textures are drawn with these fonts, so they must be ready
 * first; after a timeout the page continues with fallback fonts rather than waiting forever.
 */
export function loadBadgeFonts(): Promise<void> {
  if (!loading) {
    const fonts = loadStylesheet(FONT_STYLESHEET)
      .then(() => Promise.all(FONT_FACES.map((font) => document.fonts.load(font))))
      .then(() => undefined, () => undefined);
    const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, TIMEOUT_MS));
    loading = Promise.race([fonts, timeout]);
  }
  return loading;
}
