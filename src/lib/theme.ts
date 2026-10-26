import { useCallback, useSyncExternalStore } from 'react';

/** The site's two color modes. Every page starts dark until the visitor picks light, which is then remembered. */
export type SiteTheme = 'dark' | 'light';

const STORAGE_KEY = 'branca-theme';
const listeners = new Set<() => void>();

function read(): SiteTheme {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

let current: SiteTheme = typeof window === 'undefined' ? 'dark' : read();

function apply(theme: SiteTheme) {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.siteTheme = theme;
  }
}

apply(current);

export function getSiteTheme(): SiteTheme {
  return current;
}

export function setSiteTheme(theme: SiteTheme) {
  if (theme === current) {
    return;
  }
  current = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Private mode: the choice lasts for this page only.
  }
  apply(theme);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab changing the theme changes it here too.
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      current = read();
      apply(current);
      listener();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

/** The site-wide Dark · Light choice, shared by every page and remembered across visits. */
export function useSiteTheme(): [SiteTheme, (theme: SiteTheme) => void] {
  const theme = useSyncExternalStore(subscribe, getSiteTheme, () => 'dark' as const);
  const set = useCallback((next: SiteTheme) => setSiteTheme(next), []);
  return [theme, set];
}
