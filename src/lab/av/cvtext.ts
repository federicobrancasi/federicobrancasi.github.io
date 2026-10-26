import type React from 'react';
import { CvTextMap } from './cvtext/CvTextMap';
import { CvTextBigType } from './cvtext/CvTextBigType';
import { CvTextStack } from './cvtext/CvTextStack';
import { CvTextHorizon } from './cvtext/CvTextHorizon';
import { CvTextGlow } from './cvtext/CvTextGlow';
import { CvTextSwiss } from './cvtext/CvTextSwiss';
import { CvTextOrbit } from './cvtext/CvTextOrbit';
import { CvTextReveal } from './cvtext/CvTextReveal';
import { CvTextTint } from './cvtext/CvTextTint';
import { CvTextPass } from './cvtext/CvTextPass';
import { CvTextCards } from './cvtext/CvTextCards';
import { CvTextCompact } from './cvtext/CvTextCompact';
import { CvTextExhibition } from './cvtext/CvTextExhibition';
import { CvTextGitLog } from './cvtext/CvTextGitLog';
import { CvTextIndex } from './cvtext/CvTextIndex';
import { CvTextPdf } from './cvtext/CvTextPdf';
import { CvTextShelves } from './cvtext/CvTextShelves';
import { CvTextSpotlight } from './cvtext/CvTextSpotlight';
import { CvTextStory } from './cvtext/CvTextStory';
import { CvTextTimeline } from './cvtext/CvTextTimeline';
import { CvTextWall } from './cvtext/CvTextWall';
import { CvTextYears } from './cvtext/CvTextYears';

/** The versions of "The CV, as text" (?t=1…22); without it, the sections as they are now. */
export const CV_TEXT_VARIATIONS: React.FC[] = [
  CvTextTimeline,
  CvTextCards,
  CvTextPdf,
  CvTextCompact,
  CvTextIndex,
  CvTextYears,
  CvTextGitLog,
  CvTextExhibition,
  CvTextWall,
  CvTextStory,
  CvTextShelves,
  CvTextSpotlight,
  CvTextMap,
  CvTextBigType,
  CvTextStack,
  CvTextHorizon,
  CvTextGlow,
  CvTextSwiss,
  CvTextOrbit,
  CvTextReveal,
  CvTextTint,
  CvTextPass,
];
export const CV_TEXT_NAMES = ['Timeline', 'Cards', 'Like the PDF', 'Compact', 'Index', 'Years', 'git log', 'Exhibition', 'Wall', 'Story', 'Shelves', 'Spotlight', 'Map', 'Big type', 'Stacked cards', 'Horizon', 'Spotlight bento', 'Swiss poster', 'Orbit', 'Reveal', 'Brand tint', 'Boarding passes'];
