import { createFontLoader } from '@/lib/fonts';

const loadFonts = createFontLoader(
  'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500&family=Instrument+Serif:ital@1&family=Inter:wght@400;500;600&family=Oswald:wght@500&display=block',
  [
    '400 16px Inter',
    '500 12px Inter',
    '600 40px Inter',
    '500 30px Oswald',
    '500 15px "IBM Plex Mono"',
    'italic 400 26px "Instrument Serif"',
  ],
);

/**
 * Loads the films page's fonts once. The spines, backs, insides and discs are painted with them, so they must be
 * ready first; after a timeout the page goes on with fallback fonts rather than waiting forever.
 */
export function loadNocturneFonts(): Promise<void> {
  return loadFonts();
}
