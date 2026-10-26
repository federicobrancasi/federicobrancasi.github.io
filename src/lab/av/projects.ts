import type React from 'react';
import {
  BentoKind,
  BentoNow,
  BentoPart,
  BentoPill,
  BentoProblem,
  BentoSentence,
  BentoShort,
  BentoStrip,
  BentoTitle,
  BentoVerb,
  BentoYears,
} from './projects/Bento';

/** Shown without ?p=: the bento with the number big. */
export const PROJECTS_DEFAULT: React.FC = BentoNow;
export const PROJECT_VARIATIONS: React.FC[] = [
  BentoShort,
  BentoTitle,
  BentoKind,
  BentoVerb,
  BentoPill,
  BentoProblem,
  BentoPart,
  BentoYears,
  BentoSentence,
  BentoStrip,
];
export const PROJECT_NAMES = [
  'Short name',
  'Full title',
  'What it is',
  'What it does',
  'Result as a pill',
  'The problem',
  'My part',
  'The years',
  'One sentence',
  'Name + facts strip',
];
