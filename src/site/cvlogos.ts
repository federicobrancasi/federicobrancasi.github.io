/**
 * The logos next to the entries in the CV text, in color. Each has its drawing's ratio, its color on a light page
 * (`c`) and a color that reads on the dark page (`cd`), and where the file itself is shown in its own colors (`img`):
 * on both themes, only on the light one (its colors are too dark for the black page; the shape is drawn in `cd`
 * there), or never (Simple Icons files are one shape, drawn in the brand's color).
 */
export type CvLogoId =
  | 'microsoft'
  | 'cern'
  | 'eth'
  | 'trento'
  | 'aalto'
  | 'elte'
  | 'hsg'
  | 'imperial'
  | 'ielts'
  | 'aws'
  | 'openai'
  | 'google'
  | 'chrome'
  | 'anthropic'
  | 'nvidia'
  | 'kaggle'
  | 'github';

export interface CvLogoInfo {
  src: string;
  name: string;
  ratio: number;
  c: string;
  cd: string;
  img: 'both' | 'light' | 'none';
  /** Extra size for logos that look smaller than they are (thin lines, fine detail). */
  boost?: number;
}

export const CV_LOGOS: Record<CvLogoId, CvLogoInfo> = {
  microsoft: { src: '/logos/microsoft-mark.svg', name: 'Microsoft', ratio: 1, c: '#737373', cd: '#f5f4f0', img: 'both' },
  cern: { src: '/logos/cern.svg', name: 'CERN', ratio: 280.628 / 277.474, c: '#0033a0', cd: '#a9c4ff', img: 'light', boost: 1.12 },
  eth: { src: '/logos/eth-mark.svg', name: 'ETH Zürich', ratio: 52.9 / 19.75, c: '#1f1f1f', cd: '#f5f4f0', img: 'light' },
  trento: { src: '/logos/trento.webp', name: 'University of Trento', ratio: 1, c: '#c8102e', cd: '#ef5468', img: 'both', boost: 1.12 },
  aalto: { src: '/logos/aalto.svg', name: 'Aalto University', ratio: 170 / 127.1, c: '#000000', cd: '#ffcd00', img: 'light' },
  elte: { src: '/logos/elte.svg', name: 'Eötvös Loránd University', ratio: 330.188 / 101.102, c: '#1f3c71', cd: '#8aa8dc', img: 'light' },
  hsg: { src: '/logos/hsg.svg', name: 'University of St.Gallen', ratio: 90.52 / 100.44, c: '#00802f', cd: '#5cc98a', img: 'light' },
  imperial: { src: '/logos/imperial.svg', name: 'Imperial College London', ratio: 394.333 / 108.667, c: '#003e74', cd: '#6fa6df', img: 'light' },
  ielts: { src: '/logos/ielts.svg', name: 'IELTS', ratio: 778.447 / 228.802, c: '#c8102e', cd: '#ef5468', img: 'light' },
  aws: { src: '/logos/aws.svg', name: 'Amazon Web Services', ratio: 300.96 / 180.247, c: '#232f3e', cd: '#ff9900', img: 'light' },
  openai: { src: '/logos/openai.svg', name: 'OpenAI', ratio: 16.664 / 16.511, c: '#000000', cd: '#f5f4f0', img: 'light' },
  chrome: { src: '/logos/chrome.svg', name: 'Google Chrome', ratio: 1, c: '#4285f4', cd: '#4285f4', img: 'both' },
  google: { src: '/logos/google.svg', name: 'Google', ratio: 21.58 / 22.02, c: '#4285f4', cd: '#4285f4', img: 'both' },
  anthropic: { src: '/logos/anthropic.svg', name: 'Anthropic', ratio: 24.02 / 16.94, c: '#191919', cd: '#f0eee6', img: 'none' },
  nvidia: { src: '/logos/nvidia.svg', name: 'NVIDIA', ratio: 24.02 / 15.9, c: '#76b900', cd: '#76b900', img: 'none' },
  kaggle: { src: '/logos/kaggle.svg', name: 'Kaggle', ratio: 24.02 / 9.34, c: '#20beff', cd: '#20beff', img: 'none' },
  github: { src: '/logos/github.svg', name: 'GitHub', ratio: 24.02 / 23.44, c: '#181717', cd: '#f5f4f0', img: 'none' },
};

/** Companies, schools and issuers, as they're written in the profile. */
const BY_NAME: Record<string, CvLogoId> = {
  Microsoft: 'microsoft',
  CERN: 'cern',
  'ETH Zurich': 'eth',
  'University of Trento': 'trento',
  'Aalto University': 'aalto',
  'Eötvös Loránd University': 'elte',
  'Imperial College London': 'imperial',
  'IELTS Official': 'ielts',
  'Amazon Web Services': 'aws',
  Anthropic: 'anthropic',
  NVIDIA: 'nvidia',
  Kaggle: 'kaggle',
  Google: 'google',
};

/** Who ran each award, or where each talk was. */
const AWARDS: Record<string, CvLogoId[]> = {
  'Guest lecture, University of St.Gallen': ['hsg'],
  'Claude Code talk, Zurich': ['anthropic'],
  'Anthropic Claude 4 Hackathon London': ['anthropic'],
  'Microsoft Global Hackathon': ['microsoft'],
  'AI Hackathon Munich': ['openai', 'aws'],
  'Startup Lab': ['trento'],
  'Industrial AI Challenge': ['trento'],
};

/** Where each project was built; my own are on GitHub (the Chrome extension with Chrome's icon too). */
const PROJECTS: Record<string, CvLogoId[]> = {
  'copilot-fusion': ['microsoft'],
  'hydra-llm-router': ['microsoft'],
  'pet-studio': ['microsoft'],
  'pr-studio': ['microsoft'],
  'ms-deck-studio': ['microsoft'],
  'quantdiff-mixed-precision-framework': ['cern'],
  'neural-anomaly-metric': ['cern'],
  'deepquant-quantization-framework': ['eth'],
  'enhanced-file-explorer-chrome-extension': ['github', 'chrome'],
};

/** The logos of one name, or of several with commas between them (the master's universities). */
export const logosForName = (names: string): CvLogoId[] => names.split(', ').flatMap((name) => BY_NAME[name] ?? []);
export const logosForAward = (title: string): CvLogoId[] => AWARDS[title] ?? [];
export const logosForProject = (slug: string): CvLogoId[] => PROJECTS[slug] ?? ['github'];
