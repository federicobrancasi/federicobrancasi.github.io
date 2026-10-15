import { createFontLoader } from '@/lib/fonts';

const loadFonts = createFontLoader(
  'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Instrument+Serif&display=swap',
  [
    '400 16px "IBM Plex Mono"',
    '500 16px "IBM Plex Mono"',
    '600 16px "IBM Plex Mono"',
    '400 16px "Instrument Serif"',
    '400 16px Inter',
    '600 16px Inter',
    '700 16px Inter',
  ],
);

/**
 * Loads the badge page fonts once. Canvas textures are drawn with these fonts, so they must be ready
 * first; after a timeout the page continues with fallback fonts rather than waiting forever.
 */
export function loadBadgeFonts(): Promise<void> {
  return loadFonts();
}
