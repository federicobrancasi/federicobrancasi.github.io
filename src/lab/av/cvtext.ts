import type React from 'react';
import { CvTextCards } from './cvtext/CvTextCards';
import { CvTextCompact } from './cvtext/CvTextCompact';
import { CvTextPdf } from './cvtext/CvTextPdf';
import { CvTextTimeline } from './cvtext/CvTextTimeline';

/** The versions of "The CV, as text" (?t=1…4); without it, the sections as they are now. */
export const CV_TEXT_VARIATIONS: React.FC[] = [CvTextTimeline, CvTextCards, CvTextPdf, CvTextCompact];
export const CV_TEXT_NAMES = ['Timeline', 'Cards', 'Like the PDF', 'Compact'];
