import type React from 'react';
import { Projects1 } from './projects/Projects1';
import { Projects2 } from './projects/Projects2';
import { Projects3 } from './projects/Projects3';
import { Projects4 } from './projects/Projects4';
import { Projects5 } from './projects/Projects5';

export const PROJECT_VARIATIONS: React.FC[] = [Projects1, Projects2, Projects3, Projects4, Projects5];
export const PROJECT_NAMES = ['Big numbers', 'Carousel', 'Index + case studies', 'Bento', 'Sticky case study'];
