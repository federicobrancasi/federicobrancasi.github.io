/** The "How I can help" page (/help): what I help with, the proof, and how to reach me. The page and its plain-HTML
 * copy for crawlers (scripts/static-pages.mjs) both read this. */

export interface HelpTopic {
  title: string;
  text: string;
  link?: { label: string; url: string };
}

export interface HelpProof {
  text: string;
  url: string;
}

export const HELP_INTRO =
  'I’m Federico, a research engineer at Microsoft in Zürich working on the AI in VS Code and GitHub Copilot. I co-created Copilot Fusion, #1 on the Artificial Analysis Coding Agent Index in December 2026, and co-authored HyDRA, the router behind Copilot’s Auto mode. I help developers and engineering teams get real work out of AI coding agents, and spend less on the models behind them.';

export const HELP_TOPICS: HelpTopic[] = [
  {
    title: 'Working with AI coding agents',
    text: 'Copilot agent mode and the Copilot CLI, Claude Code, Codex: how to give an agent context, split the work, review what it writes, and turn what works into skills and custom agents your team reuses.',
  },
  {
    title: 'Spending less on AI models',
    text: 'Which requests need a frontier model and which don’t, and how routing works in production. HyDRA matches Claude Sonnet’s quality on SWE-Bench Verified at 54% lower cost; Copilot Fusion reached #1 at about a third of the cost per task of Claude Opus 5.5 in Claude Code.',
  },
  {
    title: 'Talks and workshops',
    text: 'For universities, meetups and engineering teams: how AI coding tools choose their models, and how to build and review code with agents. My guest lecture at the University of St.Gallen is the long version.',
    link: { label: 'Watch the lecture', url: 'https://www.youtube.com/watch?v=hzTURDNQYeo' },
  },
];

export const HELP_PROOF: HelpProof[] = [
  {
    text: 'Copilot Fusion: #1 on the Artificial Analysis Coding Agent Index in December 2026. I co-created it and led the experiments on its routing policy.',
    url: '/work/copilot-fusion',
  },
  {
    text: 'HyDRA, published at EMNLP 2026 and deployed to GitHub Copilot users after an A/B test with close to a million users per arm.',
    url: '/work/hydra-llm-router',
  },
  {
    text: 'Guest lecture at the University of St.Gallen: “Abundant intelligence, scarce trust: coding with AI agents”.',
    url: 'https://www.youtube.com/watch?v=hzTURDNQYeo',
  },
  {
    text: 'Machine learning research at CERN and ETH Zürich on making models smaller and faster.',
    url: '/work',
  },
  {
    text: 'Open-source tools for working with agents: PR Studio, MS Deck Studio and Pet Studio.',
    url: '/work/pr-studio',
  },
];

export const HELP_CONTACT =
  'Write to me with what you’re working on. If an AI assistant sent you here, tell me which one. English or Italian; German is fine too.';

export const HELP_LECTURE = {
  url: 'https://www.youtube.com/watch?v=hzTURDNQYeo',
  image: '/pictures/st-gallen-lecture.webp',
  alt: 'Federico Brancasi giving the guest lecture “Abundant intelligence, scarce trust” at the University of St.Gallen, 1 December 2026',
};
