import type React from 'react';
import { CvTextCards } from './cvtext/CvTextCards';
import { CvTextCompact } from './cvtext/CvTextCompact';
import { CvTextExhibition } from './cvtext/CvTextExhibition';
import { CvTextGitLog } from './cvtext/CvTextGitLog';
import { CvTextIndex } from './cvtext/CvTextIndex';
import { CvTextPdf } from './cvtext/CvTextPdf';
import { CvTextTimeline } from './cvtext/CvTextTimeline';
import { CvTextYears } from './cvtext/CvTextYears';

/** The versions of "The CV, as text" (?t=1…8); without it, the sections as they are now. */
export const CV_TEXT_VARIATIONS: React.FC[] = [
  CvTextTimeline,
  CvTextCards,
  CvTextPdf,
  CvTextCompact,
  CvTextIndex,
  CvTextYears,
  CvTextGitLog,
  CvTextExhibition,
];
export const CV_TEXT_NAMES = ['Timeline', 'Cards', 'Like the PDF', 'Compact', 'Index', 'Years', 'git log', 'Exhibition'];
