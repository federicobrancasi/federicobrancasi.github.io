/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Where the films page's trailer files are served from (see src/components/movies/engine/films.ts). */
  readonly VITE_TRAILER_BASE?: string;
}

interface Window {
  /** GoatCounter's count.js (index.html), once it has loaded. */
  goatcounter?: { count?: (vars: { path: string; referrer?: string }) => void };
}
