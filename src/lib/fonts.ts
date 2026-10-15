const TIMEOUT_MS = 3000;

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
 * Makes a loader for a page's web fonts: the first call adds the stylesheet and waits for each face, later calls
 * share that wait. Pages that paint text into canvas textures need their fonts first; after a timeout they go on
 * with fallback fonts rather than waiting forever.
 */
export function createFontLoader(stylesheet: string, faces: readonly string[]): () => Promise<void> {
  let loading: Promise<void> | null = null;
  return () => {
    if (!loading) {
      const fonts = loadStylesheet(stylesheet)
        .then(() => Promise.all(faces.map((face) => document.fonts.load(face))))
        .then(
          () => undefined,
          () => undefined,
        );
      const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, TIMEOUT_MS));
      loading = Promise.race([fonts, timeout]);
    }
    return loading;
  };
}
