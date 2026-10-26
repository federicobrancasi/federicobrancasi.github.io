import type React from 'react';
import {
  BentoAnswer,
  BentoClean,
  BentoFooter,
  BentoNow,
  BentoProblem,
  BentoShortName,
  BentoSplit,
  BentoTitleTop,
} from './projects/Bento';

/** Shown without ?p=: the bento with the number big. */
export const PROJECTS_DEFAULT: React.FC = BentoNow;
export const PROJECT_VARIATIONS: React.FC[] = [
  BentoProblem,
  BentoAnswer,
  BentoTitleTop,
  BentoShortName,
  BentoSplit,
  BentoFooter,
  BentoClean,
];
export const PROJECT_NAMES = [
  'The problem',
  'Problem → So I built',
  'Title, then the problem',
  'Short name + problem',
  'Split',
  'Problem + footer bar',
  'Clean titles',
];
