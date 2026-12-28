import { projectEntries, type ProjectEntry } from '@/content/profile';
import { yearSpan } from '../page';

/** The projects, in the order they're shown. */
const PROJECT_ORDER = [
  'copilot-fusion',
  'hydra-llm-router',
  'deep-learning-book-and-visual-study-guide',
  'enhanced-file-explorer-chrome-extension',
  'quantdiff-mixed-precision-framework',
  'deepquant-quantization-framework',
  'neural-anomaly-metric',
  'nameplate',
  'pet-studio',
  'pr-studio',
  'ms-deck-studio',
  'mathematics-for-machine-learning',
];

/** What a project's tile says, besides its title. Written from the facts in the profile only. */
export interface ProjectTile {
  /** The problem it answers, in a few words. */
  problem: string;
  /** One sentence with the numbers in it: what it did. */
  line: string;
  /** Where it was built, if not on my own. */
  at?: 'microsoft' | 'cern' | 'eth';
}

const TILES: Record<string, ProjectTile> = {
  'copilot-fusion': {
    problem: 'No single model is best at every task',
    line: 'Plans each coding task across models from several providers. #1 on the Artificial Analysis Coding Agent Index in December 2026; I co-created it and led the experiments on its routing policy.',
    at: 'microsoft',
  },
  'hydra-llm-router': {
    problem: 'Not every request needs the biggest model',
    line: 'Sends each Copilot Chat request in VS Code to the cheapest model that can handle it: Claude Sonnet’s quality on SWE-Bench Verified at 54% lower cost. Deployed to all VS Code Copilot Chat users, and published at EMNLP 2026.',
    at: 'microsoft',
  },
  'enhanced-file-explorer-chrome-extension': {
    problem: 'Chrome’s file view is clunky',
    line: 'A better way to browse the files on your computer in Chrome. More than 1,000 people use it every day, and it has passed 5,000 installs.',
  },
  'deep-learning-book-and-visual-study-guide': {
    problem: 'Too shallow, or too dense',
    line: 'A free 100+ page guide to deep learning, written with a classmate, from the basics to transformers, with 200+ illustrations and 120+ stars on GitHub.',
  },
  'quantdiff-mixed-precision-framework': {
    problem: 'The same bits everywhere lose quality',
    line: 'Gives each layer of a network 4, 8 or 16 bits, so a model meets a size budget and keeps its precision where it matters.',
    at: 'cern',
  },
  'deepquant-quantization-framework': {
    problem: 'Quantized isn’t ready for chips',
    line: 'Turns quantized models into integer-only ones that run on embedded chips without floating point, from ResNets to Vision Transformers.',
    at: 'eth',
  },
  'neural-anomaly-metric': {
    problem: 'Averages hide the failures',
    line: 'Measures what quantization does to each image, catching quality losses that averages like FID and CLIP miss.',
    at: 'cern',
  },
  'pet-studio': {
    problem: 'Every new pet clip needed an animator',
    line: 'Ask an agent in chat and get a film, a reel, wallpapers or a new move for the VS Code pet, from its real sprites. It made the @code “Meet Blobby” video.',
    at: 'microsoft',
  },
  'pr-studio': {
    problem: 'Big pull requests are slow to read cold',
    line: 'Paste a pull request link and an agent makes a short narrated video that explains it, every fact checked against the code. 100 seconds render in about 12.',
    at: 'microsoft',
  },
  'ms-deck-studio': {
    problem: 'Good slides take hours by hand',
    line: 'Slides as plain data: one command builds a checked 16:9 PDF and PowerPoint with speaker notes, in the Microsoft look. An agent writes and draws them.',
    at: 'microsoft',
  },
  nameplate: {
    problem: 'Animated banners are drawn by hand',
    line: 'Animated name banners for your GitHub profile: pick a design, and a GitHub Action or one command builds it with your name and role.',
  },
  'mathematics-for-machine-learning': {
    problem: 'The maths of ML is hard to review',
    line: 'Notes, LaTeX cheatsheets and Python labs from Imperial College London’s Mathematics for Machine Learning: linear algebra, multivariate calculus and PCA.',
  },
};

/** The projects in the order they're shown, with their years and what their tiles say. */
export const PROJECTS: (ProjectEntry & ProjectTile & { years: string })[] = PROJECT_ORDER.flatMap((slug) =>
  projectEntries
    .filter((project) => project.slug === slug)
    .map((project) => ({
      ...project,
      ...TILES[slug],
      years: /\d{4}\D+\d{4}/.test(project.period) ? yearSpan(project.period.replace(/[A-Za-z]+ (\d{4})/g, '$1'), '–') : project.period,
    })),
);
