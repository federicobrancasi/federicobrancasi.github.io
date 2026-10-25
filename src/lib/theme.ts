import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

/** The site's two color modes. Every page starts dark until the visitor picks light, which is then remembered. */
export type SiteTheme = 'dark' | 'light';

const STORAGE_KEY = 'branca-theme';
const listeners = new Set<() => void>();

function stored(): SiteTheme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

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

/**
 * A page's own default, for a visitor who hasn't picked one yet: applied for now, not remembered, so other pages
 * keep theirs. A choice the visitor made always wins.
 */
export function suggestSiteTheme(theme: SiteTheme) {
  if (stored() || theme === current) {
    return;
  }
  current = theme;
  apply(theme);
  // Pages may suggest while rendering; the others hear about it right after.
  queueMicrotask(() => listeners.forEach((listener) => listener()));
}

/** A design's own default while it's up (see suggestSiteTheme); back to dark when it goes, unless the visitor chose. */
export function useDesignTheme(theme: SiteTheme) {
  useState(() => suggestSiteTheme(theme));
  useEffect(() => {
    suggestSiteTheme(theme);
    return () => suggestSiteTheme('dark');
  }, [theme]);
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
