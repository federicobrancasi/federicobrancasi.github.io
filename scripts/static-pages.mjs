// The text of each page as plain HTML, for crawlers that don't run JavaScript (most AI search crawlers), and
// llms.txt. Everything comes from the same content the pages read (src/content/profile.ts, src/site/pages.json,
// src/constants), so it never drifts from the site. Node 22.18+ strips the TypeScript types on import.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const profile = await import(join(root, 'src/content/profile.ts'));
const help = await import(join(root, 'src/content/help.ts'));
const { SOCIAL_LINKS, PERSONAL_INFO } = await import(join(root, 'src/constants/index.ts'));
const pages = JSON.parse(readFileSync(join(root, 'src/site/pages.json'), 'utf8'));

export const SITE = 'https://branca.si';
const YOUTUBE = 'https://www.youtube.com/@federicobrancasi';
const PDFS = [
  ['CV, designed (PDF)', '/Federico_Brancasi_Resume_Professional.pdf'],
  ['CV, plain text for applicant tracking systems (PDF)', '/Federico_Brancasi_Resume_Standard.pdf'],
];

const h = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const a = (url, text) => `<a href="${h(url)}">${h(text)}</a>`;
const list = (items) => (items.length ? `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>` : '');
const links = (entries = []) => (entries.length ? `<p>${entries.map((link) => a(link.url, link.label)).join(' · ')}</p>` : '');

const header = `<header><p>${a('/', 'Federico Brancasi')}</p><nav>${a('/work/', 'Work')} · ${a('/films/', 'Films')} · ${a('/cv/', 'CV')} · ${a('/help/', 'How I can help')}</nav></header>`;
const footer = `<footer><p>Zurich, Switzerland · ${[...SOCIAL_LINKS.map((link) => a(link.url, link.name === 'Email' ? PERSONAL_INFO.email : link.name)), a(YOUTUBE, 'YouTube')].join(' · ')}</p></footer>`;

const experience = (level) =>
  profile.experienceEntries
    .map(
      (entry) =>
        `<${level}>${h(entry.role)}, ${h(entry.company)}</${level}><p>${h(entry.location)} · ${h(entry.period)}</p>${list(entry.summary.map(h))}`,
    )
    .join('');

const projectUrl = (entry) => `/work/${entry.slug}/`;

const project = (entry, level) =>
  `<${level}>${a(projectUrl(entry), entry.title)}</${level}><p>${h(entry.category)} · ${h(entry.period)}</p><p>${h(entry.summary)}</p><p>${h(entry.role)}</p>${list(entry.outcome.map(h))}${links(entry.links)}`;

/** A project's own page: the same sections as src/site/pages/Project.tsx. */
const projectBody = (entry) =>
  `<p>${a('/work/', 'Work')}</p><h1>${h(entry.title)}</h1><p>${h(entry.category)} · ${h(entry.period)}</p><p>${h(entry.summary)}</p>` +
  `<p>${entry.stack.map(h).join(', ')}</p>${links(entry.links)}` +
  `<h2>The problem</h2><p>${h(entry.challenge)}</p>` +
  `<h2>How it works</h2>${list(entry.build.map(h))}` +
  `<h2>What came of it</h2>${list(entry.outcome.map(h))}` +
  `<h2>My part</h2><p>${h(entry.role)}</p>` +
  `<h2>More projects</h2>${list(profile.projectEntries.filter((other) => other.slug !== entry.slug).map((other) => a(projectUrl(other), other.title)))}`;

const talksAndAwards = (level) =>
  profile.achievementHighlights
    .map((entry) => `<${level}>${h(entry.title)}</${level}><p>${h(entry.description)}</p>${entry.url ? `<p>${a(entry.url, 'Link')}</p>` : ''}`)
    .join('');

const BODIES = {
  '/': () =>
    `<h1>Federico Brancasi</h1><p>I'm Federico, a research engineer at Microsoft in Zürich, working on AI in VS Code. Before that, machine learning research at CERN and ETH Zürich.</p>` +
    `<p>On this site you'll also find ${a('/help/', 'how I can help with AI')}, ${a('/films/', 'my film list')}, because I'm a cinephile, and ${a('/cv/', 'my CV')}.</p>` +
    `<p>${h(pages['/'].description)}</p>` +
    `<h2>At Microsoft</h2>${list(profile.experienceEntries[0].summary.map(h))}` +
    `<p>${a('/work/', 'Work')} · ${a('/cv/', 'CV')} · ${a('/help/', 'How I can help')}</p>`,
  '/help': () =>
    `<h1>How I can help with AI</h1><p>${h(help.HELP_INTRO)}</p>` +
    `<h2>What I can help with</h2>${help.HELP_TOPICS.map((topic) => `<h3>${h(topic.title)}</h3><p>${h(topic.text)}</p>${topic.link ? `<p>${a(topic.link.url, topic.link.label)}</p>` : ''}`).join('')}` +
    `<h2>What I’ve done</h2>${list(help.HELP_PROOF.map((item) => a(item.url, item.text)))}` +
    `<h2>Get in touch</h2><p>${h(help.HELP_CONTACT)}</p><p>${a(`mailto:${PERSONAL_INFO.email}`, PERSONAL_INFO.email)}</p>`,
  '/work': () =>
    `<h1>Work</h1><p>${h(pages['/work'].description)}</p>${experience('h2')}` +
    `<p>Shipped: ${profile.vscodeReleaseLinks.map((link) => a(link.url, link.label)).join(' · ')}</p>` +
    `<h2>Projects</h2>${profile.projectEntries.map((entry) => project(entry, 'h3')).join('')}`,
  '/cv': () =>
    `<h1>CV</h1><p>${h(pages['/cv'].description)}</p><p>${PDFS.map(([label, url]) => a(url, label)).join(' · ')}</p>` +
    `<h2>Experience</h2>${experience('h3')}` +
    `<h2>Education</h2>${profile.educationEntries
      .map(
        (entry) =>
          `<h3>${h(entry.degree)}, ${h(entry.institution)}${entry.role ? ` (${h(entry.role)})` : ''}</h3><p>${h(entry.location)} · ${h(entry.period)}</p>${list((entry.details ?? []).map(h))}`,
      )
      .join('')}` +
    `<h2>Selected projects</h2>${profile.projectEntries.map((entry) => project(entry, 'h3')).join('')}` +
    `<h2>Talks and awards</h2>${talksAndAwards('h3')}` +
    `<h2>Certifications</h2>${list(profile.certificationEntries.map((entry) => `${h(entry.title)}, ${h(entry.issuer)}${entry.issued ? `, ${h(entry.issued)}` : ''}`))}` +
    `<h2>Skills</h2>${profile.resumeSkillGroups.map((group) => `<h3>${h(group.title)}</h3><p>${group.items.map(h).join(', ')}</p>`).join('')}` +
    `<h2>Languages</h2>${list(profile.languageEntries.map((entry) => `${h(entry.language)}: ${h(entry.level)}`))}`,
  '/films': () => `<h1>Films</h1><p>${h(pages['/films'].description)}</p>`,
};

/** Every page of the site that has its own HTML file: the four pages, How I can help and each project's page. */
export const PAGE_PATHS = ['/', '/work', '/films', '/cv', '/help', ...profile.projectEntries.map((entry) => `/work/${entry.slug}`)];

/** A page's title and description: pages.json, or for a project its title and summary (as projectPage in src/site/page.ts). */
export function metaFor(path) {
  if (pages[path]) return pages[path];
  const entry = profile.projectEntries.find((item) => `/work/${item.slug}` === path);
  if (!entry) throw new Error(`No title or description for ${path}`);
  return { title: `${entry.title} | Federico Brancasi`, description: entry.summary };
}

/** A page's text inside #root. The app replaces it as soon as it starts, so visitors never see it (index.html hides it
 * until then, and shows it when JavaScript is off). */
export function staticBody(path) {
  const entry = profile.projectEntries.find((item) => `/work/${item.slug}` === path);
  return `<div class="av-pre">${header}<main>${entry ? projectBody(entry) : BODIES[path]()}</main>${footer}</div>`;
}

/** llms.txt (llmstxt.org): who this is, in a few lines, and where to read more. */
export function llmsTxt() {
  const microsoft = profile.experienceEntries[0];
  const lines = [
    '# Federico Brancasi',
    '',
    `> ${pages['/'].description}`,
    '',
    '## At Microsoft',
    '',
    ...microsoft.summary.map((line) => `- ${line}`),
    '',
    '## Pages',
    '',
    `- [How I can help with AI](${SITE}/help/): ${pages['/help'].description}`,
    `- [Work](${SITE}/work/): ${pages['/work'].description}`,
    `- [CV](${SITE}/cv/): ${pages['/cv'].description}`,
    '',
    '## Projects',
    '',
    ...profile.projectEntries.map((entry) => `- [${entry.title}](${SITE}/work/${entry.slug}/): ${entry.summary}`),
    '',
    '## Talks and awards',
    '',
    ...profile.achievementHighlights.map((entry) => `- ${entry.url ? `[${entry.title}](${entry.url})` : entry.title}: ${entry.description}`),
    '',
    '## Elsewhere',
    '',
    ...SOCIAL_LINKS.filter((link) => link.name !== 'Email').map((link) => `- [${link.name}](${link.url})`),
    `- [YouTube](${YOUTUBE})`,
    `- Email: ${PERSONAL_INFO.email}`,
    '',
  ];
  return lines.join('\n');
}
