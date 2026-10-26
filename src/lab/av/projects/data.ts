import { projectEntries, type ProjectEntry } from '@/content/profile';
import { yearSpan } from '../../shared';
import { PROJECT_HIGHLIGHTS, PROJECT_ORDER } from '../data';

/** What each Bento variation puts in a tile's big line. Written from the facts in the profile only. */
export interface ProjectHeads {
  /** A short name: "Enhanced", "QuantDiff". */
  short: string;
  /** What it is: "Chrome extension". */
  kind: string;
  /** What it does, as a few words: "Used every day". */
  verb: string;
  /** One sentence with the numbers in it, for under a big line that has none. */
  line: string;
  /** The result, short, for a pill. */
  result: string;
  /** The problem it answers, in a few words. */
  problem: string;
  /** What I did on it, in a few words. */
  part: string;
  /** Two or three facts, value first. */
  facts: [string, string][];
  /** The title without its descriptive tail: "QuantDiff", "Deep Learning Book". */
  name: string;
  /** What the rest of the title said, as a subtitle. */
  subtitle: string;
  /** Where it was built, if not on my own. */
  at?: 'microsoft' | 'cern' | 'eth';
}

const HEADS: Record<string, ProjectHeads> = {
  'hydra-llm-router': {
    short: 'HyDRA',
    name: 'HyDRA',
    subtitle: 'Hybrid Dynamic Routing for LLM Pools',
    kind: 'Model router',
    verb: 'Picks the model',
    problem: 'Not every request needs the biggest model',
    part: 'Co-authored it',
    line: 'Sends each Copilot Chat request in VS Code to the cheapest model that can handle it: Claude Sonnet’s quality on SWE-Bench Verified at 54% lower cost. Deployed to all VS Code Copilot Chat users, and accepted to EMNLP 2026.',
    result: '54% lower cost',
    facts: [
      ['54%', 'lower cost, same quality'],
      ['86 ms', 'to route, on CPU'],
      ['EMNLP', '2026'],
    ],
    at: 'microsoft',
  },
  'enhanced-file-explorer-chrome-extension': {
    short: 'Enhanced',
    name: 'Enhanced File Explorer',
    subtitle: 'for Chrome',
    kind: 'Chrome extension',
    verb: 'Used every day',
    problem: 'Chrome’s file view is clunky',
    part: 'Designed and shipped it',
    line: 'A better way to browse the files on your computer in Chrome. More than 1,000 people use it every day, and it has passed 5,000 installs.',
    result: '1,000+ daily users',
    facts: [
      ['1,000+', 'daily users'],
      ['5,000+', 'installs'],
    ],
  },
  'deep-learning-book-and-visual-study-guide': {
    short: 'The Book',
    name: 'Deep Learning Book',
    subtitle: 'and Visual Study Guide',
    kind: 'Free book',
    verb: 'Published free',
    problem: 'Too shallow, or too dense',
    part: 'Co-wrote and designed it',
    line: 'A free 100+ page guide to deep learning, written with a classmate, from the basics to transformers, with 200+ illustrations and 100+ stars on GitHub.',
    result: '100+ GitHub stars',
    facts: [
      ['100+', 'pages'],
      ['200+', 'illustrations'],
      ['100+', 'GitHub stars'],
    ],
  },
  'quantdiff-mixed-precision-framework': {
    short: 'QuantDiff',
    name: 'QuantDiff',
    subtitle: 'Mixed-Precision Framework',
    kind: 'Framework',
    verb: 'Picks the bits',
    problem: 'The same bits everywhere lose quality',
    part: 'Designed and built it',
    line: 'Gives each layer of a network 4, 8 or 16 bits, so a model meets a size budget and keeps its precision where it matters.',
    result: '4 · 8 · 16 bits',
    facts: [
      ['4 · 8 · 16', 'bits, layer by layer'],
      ['FID · CLIP', 'quality checks'],
    ],
    at: 'cern',
  },
  'deepquant-quantization-framework': {
    short: 'DeepQuant',
    name: 'DeepQuant',
    subtitle: 'Neural Network Quantization Framework',
    kind: 'Model converter',
    verb: 'Runs on small chips',
    problem: 'Quantized isn’t ready for chips',
    part: 'Built the converter',
    line: 'Turns quantized models into integer-only ones that run on embedded chips without floating point, from ResNets to Vision Transformers.',
    result: 'Integer-only',
    facts: [
      ['Int-only', 'no floating point'],
      ['ResNet · ViT', 'supported'],
    ],
    at: 'eth',
  },
  'neural-anomaly-metric': {
    short: 'Anomaly',
    name: 'Neural Anomaly Metric',
    subtitle: 'Per-image quality for quantized models',
    kind: 'Metric',
    verb: 'Scores each image',
    problem: 'Averages hide the failures',
    part: 'Defined the metric',
    line: 'Measures what quantization does to each image, catching quality losses that averages like FID and CLIP miss.',
    result: 'Per-image scores',
    facts: [
      ['Per image', 'quality scores'],
      ['ViT · ResNet · EfficientNet', 'tested'],
    ],
    at: 'cern',
  },
};

/** The projects in the order they're shown, with their headline numbers, years and Bento heads. */
export const PROJECTS: (ProjectEntry & { metric: string; metricLabel: string; years: string; heads: ProjectHeads })[] = PROJECT_ORDER.flatMap(
  (slug) =>
    projectEntries
      .filter((project) => project.slug === slug)
      .map((project) => ({
        ...project,
        metric: PROJECT_HIGHLIGHTS[slug]?.metric ?? '',
        metricLabel: PROJECT_HIGHLIGHTS[slug]?.label ?? '',
        years: /\d{4}\D+\d{4}/.test(project.period) ? yearSpan(project.period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '–') : project.period,
        heads: HEADS[slug],
      })),
);

export const pad = (value: number) => String(value).padStart(2, '0');
