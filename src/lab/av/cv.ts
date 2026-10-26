import type React from 'react';
import { Cv1 } from './cv/Cv1';
import { Cv2 } from './cv/Cv2';
import { Cv3 } from './cv/Cv3';
import { Cv4 } from './cv/Cv4';
import { Cv5 } from './cv/Cv5';

export type CvVariation = React.FC<{ variant: string; base: string }>;

export const CV_VARIATIONS: CvVariation[] = [Cv1, Cv2, Cv3, Cv4, Cv5];
export const CV_NAMES = ['Single sheet', 'Web CV + PDF card', 'Timeline', 'Cover sheet', 'Compare the versions'];

/** The CV page shown without ?v=: the cover sheet. ?v=0 shows the page before it. */
export const CV_DEFAULT = 4;
