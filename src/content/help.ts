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
  'I’m Federico, a research engineer at Microsoft in Zürich working on the AI in VS Code and GitHub Copilot. I co-created Copilot Fusion, #1 on the Artificial Analysis Coding Agent Index in December 2026, and co-authored HyDRA, the router behind Copilot’s Auto mode. I help people, teams and companies get real work out of AI: learning to use it well, AI in your processes and business, spending less on models, and coding agents.';

export const HELP_TOPICS: HelpTopic[] = [
  {
    title: 'Education, talks and workshops',
    text: 'Teaching people to use AI well, from students to engineering teams: lectures, talks and hands-on workshops on how AI coding tools work and how to build and review code with agents. I also wrote a free illustrated deep learning book. My guest lecture at the University of St.Gallen is the long version.',
    link: { label: 'Watch the lecture', url: 'https://www.youtube.com/watch?v=hzTURDNQYeo' },
  },
  {
    title: 'AI in your processes and business',
    text: 'Beyond code, I can help a team or a business find where AI really saves time: writing and reviewing documents, research and reports, answering customers, finding what your company already knows, and the repetitive steps between tools. Then choose the tools, connect them to the data you already have, set up the agents and automations, and add the checks that let people trust what comes out, with sensitive data kept where it belongs. From a first workshop to a pilot that runs every day.',
  },
  {
    title: 'Spending less on AI models',
    text: 'Which requests need a frontier model and which don’t, and how routing works in production. Copilot Fusion, which I co-created, reached #1 on the Artificial Analysis Coding Agent Index at about a third of the cost per task of Claude Opus 5.5 in Claude Code.',
  },
  {
    title: 'Working with AI coding agents',
    text: 'I know most coding-agent harnesses well: Claude Code, Codex, GitHub Copilot in VS Code and the Copilot CLI, and others. I can help you pick the right one and get real work out of it: give the agent the right context, split the work, review what it writes, and turn what works into skills and custom agents your team reuses.',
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
