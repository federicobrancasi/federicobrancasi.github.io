export interface ExperienceEntry {
  company: string;
  role: string;
  location: string;
  period: string;
  summary: string[];
}

export interface EducationEntry {
  institution: string;
  degree: string;
  location: string;
  period: string;
  /** What I did there, when it isn't the whole degree ("Summer school"). */
  role?: string;
  details?: string[];
}

export interface ProjectEntry {
  slug: string;
  title: string;
  period: string;
  category: string;
  summary: string;
  role: string;
  challenge: string;
  build: string[];
  outcome: string[];
  stack: string[];
  links?: ExternalLinkEntry[];
}

export interface ExternalLinkEntry {
  label: string;
  url: string;
}

export interface LanguageEntry {
  language: string;
  level: string;
}

export interface CertificationEntry {
  title: string;
  issuer: string;
  issued?: string;
  expires?: string;
  credentialId?: string;
  note?: string;
}

export interface PublicWorkEntry {
  title: string;
  description: string;
  context: string;
  url: string;
}

export interface AchievementEntry {
  title: string;
  description: string;
  /** The year, when the description doesn't name it. */
  year?: string;
  url?: string;
}

export const vscodeReleaseLinks: ExternalLinkEntry[] = [
  {
    label: 'VS Code 1.148',
    url: 'https://github.com/microsoft/vscode/releases/tag/1.148.0',
  },
  {
    label: 'VS Code 1.147',
    url: 'https://github.com/microsoft/vscode/releases/tag/1.147.0',
  },
  {
    label: 'VS Code 1.122',
    url: 'https://github.com/microsoft/vscode/releases/tag/1.122.0',
  },
  {
    label: 'VS Code 1.121',
    url: 'https://github.com/microsoft/vscode/releases/tag/1.121.0',
  },
];

export const experienceEntries: ExperienceEntry[] = [
  {
    company: 'Microsoft',
    role: 'Research Engineer',
    location: 'Zurich, Switzerland',
    period: 'February 2026 - Present',
    summary: [
      'At Microsoft, I work on many of the AI features in VS Code.',
      'I co-created GitHub Copilot Fusion, which plans each coding task across models from several providers: one model solves it, a cheaper one drafts for a stronger one, or another model reviews the work.',
      'I led the experiments on Fusion’s routing policy that took it to #1 on the Artificial Analysis Coding Agent Index in December 2026.',
      'I also improved performance and landed new features in the VS Code core repository, and built tools that help the team work faster with AI.',
      'I co-authored HyDRA, the router behind Copilot Chat’s Auto mode in VS Code, published at EMNLP 2026.',
    ],
  },
  {
    company: 'CERN',
    role: 'Machine Learning Researcher',
    location: 'Geneva, Switzerland',
    period: 'August 2025 - February 2026',
    summary: [
      'Developed QuantDiff, an automated mixed-precision quantization framework that balances per-layer sensitivity against computational cost to hit target model-size budgets.',
      'Created Neural Anomaly Metric, an evaluation metric designed to better capture how quantization affects model quality.',
    ],
  },
  {
    company: 'ETH Zurich',
    role: 'Machine Learning Researcher',
    location: 'Zurich, Switzerland',
    period: 'January 2025 - July 2025',
    summary: [
      'Built a custom backend for AMD Brevitas to automate neural-network quantization and deployment on low-power embedded processors.',
      'Benchmarked quantization schemes with attention to non-linear operators and automatic network optimization for embedded deployments.',
    ],
  },
  {
    company: 'University of Trento',
    role: 'Research Assistant',
    location: 'Trento, Italy',
    period: 'February 2023 - July 2024',
    summary: [
      'Modernized Computational Logic course materials and helped develop a new textbook using knowledge-graph methods and technical visualizations.',
      'Supported a 30% increase in student pass rates through clearer materials and better teaching assets.',
    ],
  },
];

export const educationEntries: EducationEntry[] = [
  {
    institution: 'ETH Zurich',
    role: 'Master’s thesis',
    degree: 'Master in Computer Science',
    location: 'Zurich, Switzerland',
    period: 'September 2023 - January 2026',
    details: ['Master’s thesis on machine learning quantization.'],
  },
  {
    institution: 'University of Trento',
    degree: 'Master in Computer Science',
    location: 'Trento, Italy',
    period: 'September 2023 - January 2026',
    details: [
      'One of 200 students in Europe selected for the programme, studying in two countries: Trento and Budapest.',
      'Student ambassador for the programme.',
    ],
  },
  {
    institution: 'Aalto University',
    role: 'Summer school',
    degree: 'Master in Computer Science',
    location: 'Helsinki, Finland',
    period: 'September 2023 - January 2026',
    details: ['Summer school on smart cities.'],
  },
  {
    institution: 'Eötvös Loránd University',
    degree: 'Master in Computer Science',
    location: 'Budapest, Hungary',
    period: 'September 2023 - January 2026',
    details: ['Studied in Budapest as part of the same programme.'],
  },
  {
    institution: 'University of Trento',
    degree: 'Bachelor in Computer Science',
    location: 'Trento, Italy',
    period: 'September 2020 - September 2023',
  },
];

export const projectEntries: ProjectEntry[] = [
  {
    slug: 'copilot-fusion',
    title: 'GitHub Copilot Fusion',
    period: '2026',
    category: 'Shipped product',
    summary:
      'Plans each coding task across models from several providers. #1 on the Artificial Analysis Coding Agent Index in December 2026, as Satya Nadella shared. I co-created it and led the experiments on its routing policy.',
    role: 'Co-creator at Microsoft; led the experiments on its routing policy.',
    challenge: 'No single model is best at every coding task, and the strongest ones cost the most.',
    build: [
      'For each request it picks a workflow: one model on its own, a cheaper model drafting with a quality gate that can hand the task to a stronger one, or a draft reviewed by a model from another family.',
      'I led the experiments on the routing policy that decides which workflow and which models each task gets.',
    ],
    outcome: [
      '#1 on the Artificial Analysis Coding Agent Index v2.1 in December 2026, scoring 60 at $4.13 per task, about a third of the cost per task of Claude Opus 5.5 in Claude Code.',
      'Satya Nadella: “Copilot Fusion is now #1 on the Artificial Analysis Agent Index, delivering the highest quality of any coding agent tested, at up to 67% lower cost per task.”',
    ],
    stack: ['Model orchestration', 'LLM routing', 'Agent evaluation', 'Terminal-Bench', 'GitHub Copilot'],
    links: [
      { label: 'Satya Nadella on X', url: 'https://x.com/satyanadella/status/2128913324612219128' },
      { label: 'Artificial Analysis Coding Agent Index', url: 'https://artificialanalysis.ai/agents/coding-agents' },
      {
        label: 'Project HydraFusion on the GitHub blog',
        url: 'https://github.blog/ai-and-ml/github-copilot/project-hydrafusion-frontier-quality-via-multi-model-orchestration/',
      },
    ],
  },
  {
    slug: 'hydra-llm-router',
    title: 'HyDRA: Hybrid Dynamic Routing Architecture for Heterogeneous LLM Pools',
    period: '2026',
    category: 'Research paper · EMNLP',
    summary:
      'Routes each Copilot Chat request in VS Code to the cheapest model that can handle it; matches Claude Sonnet’s quality on SWE-Bench Verified at 54% lower cost. Deployed to all VS Code Copilot Chat users.',
    role: 'Equal-contribution author at Microsoft, working on the router and its evaluation.',
    challenge:
      'Model pools now span order-of-magnitude cost differences, and routers that only choose strong or weak, tied to specific models, have to be retrained whenever the catalog changes.',
    build: [
      'A ModernBERT encoder scores each query on reasoning, code generation, debugging and tool use.',
      'Shortfall matching picks the cheapest model whose configured capabilities meet those needs, so adding or removing a model is a configuration change, with no retraining.',
      'Runs at 86 ms median on CPU in production.',
    ],
    outcome: [
      'Matches Claude Sonnet’s quality on SWE-Bench Verified at 54% lower cost, six times the savings of the previous router.',
      'Deployed to all VS Code Copilot Chat users, after an A/B test with close to a million users per arm.',
      'Published at EMNLP 2026 (Industry Track).',
    ],
    stack: ['LLM routing', 'ModernBERT', 'Evaluation', 'SWE-Bench', 'Python'],
    links: [
      {
        label: 'Paper',
        url: 'https://aclanthology.org/2026.emnlp-industry.82/',
      },
      {
        label: 'PDF',
        url: 'https://arxiv.org/pdf/2605.17106',
      },
    ],
  },
  {
    slug: 'deep-learning-book-and-visual-study-guide',
    title: 'Deep Learning Book and Visual Study Guide',
    period: '2024 - 2025',
    category: 'Open-source education',
    summary:
      'A free 100+ page deep learning study guide built with a university classmate, with 200+ custom illustrations designed to make neural networks, transformers and modern AI topics easier to understand.',
    role: 'Co-authored and designed the book, including the educational structure, written explanations and visual system.',
    challenge:
      'A lot of deep learning material is either too shallow to be useful or too dense to be intuitive. The goal was to create a resource that helps students actually understand the concepts instead of only memorizing formulas.',
    build: [
      'Built a comprehensive guide that moves from neural network basics to transformers and modern generative models.',
      'Created more than 200 custom TikZ illustrations to explain architectures, optimization and model mechanics visually.',
      'Structured the book as a progressive learning resource with guided explanations and open-source contribution paths.',
    ],
    outcome: [
      'Published a free and open-source deep learning resource with more than 120 GitHub stars and more than 25 forks.',
      'Turned a study project into a public educational asset that other students and practitioners can download, reuse and extend.',
    ],
    stack: ['LaTeX', 'TikZ', 'Technical writing', 'Deep learning', 'Educational design', 'Open source'],
    links: [
      {
        label: 'GitHub repository',
        url: 'https://github.com/federicobrancasi/Deep-Learning',
      },
      {
        label: 'Download PDF',
        url: 'https://github.com/federicobrancasi/Deep-Learning/raw/main/Deep_Learning.pdf',
      },
    ],
  },
  {
    slug: 'quantdiff-mixed-precision-framework',
    title: 'QuantDiff Mixed-Precision Framework',
    period: 'August 2025 - February 2026',
    category: 'Model optimization',
    summary:
      'An automated mixed-precision quantization framework designed to allocate bits across neural network layers while respecting a target size budget.',
    role: 'Researcher and engineer designing the framework, optimization logic and evaluation workflow.',
    challenge:
      'Compressed models often lose quality when precision decisions are made uniformly. The challenge was to automate bit allocation so each layer gets the right tradeoff between cost and sensitivity.',
    build: [
      'Built a mixed-precision framework that balances layer sensitivity against computational cost.',
      'Supported 4-bit, 8-bit and 16-bit precision choices across different parts of a network.',
      'Integrated evaluation workflows using FID and CLIP-style quality measurements to assess the effect of compression.',
    ],
    outcome: [
      'Enabled precise model compression to target budgets instead of relying on one-size-fits-all quantization.',
      'Created a practical research asset for model-efficiency experimentation at CERN.',
    ],
    stack: ['Python', 'PyTorch', 'Diffusion models', 'Quantization', 'Evaluation pipelines'],
    links: [
      {
        label: 'GitHub repository',
        url: 'https://github.com/federicobrancasi/quantdiff',
      },
      {
        label: 'Paper repository',
        url: 'https://github.com/federicobrancasi/quantdiff-paper',
      },
    ],
  },
  {
    slug: 'deepquant-quantization-framework',
    title: 'DeepQuant Neural Network Quantization Framework',
    period: 'January 2025 - July 2025',
    category: 'Embedded ML tooling',
    summary:
      'A framework for converting Brevitas-based quantized models into true integer-only representations for efficient deployment on embedded hardware.',
    role: 'Built the conversion pipeline, graph transformations and embedded-friendly inference logic.',
    challenge:
      'Quantized training frameworks do not automatically produce clean integer-only graphs that are ready for real embedded deployment. The main problem was bridging that gap in a reusable way.',
    build: [
      'Built graph transformation logic for splitting quantization nodes and unifying dequantization paths.',
      'Added custom forward-pass injection for neural network layers to support architectures such as ResNet and Vision Transformers.',
      'Focused the system on deployment scenarios where floating-point units are limited or unavailable.',
    ],
    outcome: [
      'Made quantized models significantly easier to move from research workflows into hardware-aware deployment.',
      'Created a reusable engineering layer on top of AMD Brevitas for low-power environments.',
    ],
    stack: ['Python', 'PyTorch', 'AMD Brevitas', 'ONNX', 'Graph transformations', 'Embedded ML'],
    links: [
      {
        label: 'GitHub repository',
        url: 'https://github.com/pulp-platform/DeepQuant',
      },
    ],
  },
  {
    slug: 'neural-anomaly-metric',
    title: 'Neural Anomaly Metric',
    period: 'August 2025 - February 2026',
    category: 'Model evaluation',
    summary:
      'A metric designed to capture quality degradation from quantization more effectively than standard aggregate accuracy measurements.',
    role: 'Defined the metric, built the evaluation workflow and tested it across multiple neural network families.',
    challenge:
      'Existing metrics can miss subtle quality failures introduced by quantization. The goal was to build a measurement that better reflects how compression changes model behavior.',
    build: [
      'Built anomaly-detection-based evaluation logic to highlight degradation that common metrics can miss.',
      'Implemented support for Vision Transformers, ResNets and EfficientNet backbones.',
      'Enabled per-image quality assessment with statistical validation across compression levels.',
    ],
    outcome: [
      'Improved the ability to reason about quantized-model quality beyond blunt accuracy summaries.',
      'Produced a more discriminating evaluation tool for research and optimization loops.',
    ],
    stack: ['Python', 'PyTorch', 'Computer vision', 'Statistical analysis', 'Model evaluation'],
    links: [
      {
        label: 'GitHub repository',
        url: 'https://github.com/federicobrancasi/neural-anomaly-metric',
      },
    ],
  },
  {
    slug: 'enhanced-file-explorer-chrome-extension',
    title: 'Enhanced File Explorer for Chrome',
    period: 'September 2024 - February 2026',
    category: 'Shipped product',
    summary:
      'A browser extension built to improve local file browsing across Chromium browsers, with real user adoption beyond the prototype stage.',
    role: 'Designed and shipped the extension as an end-to-end product, from implementation to public distribution.',
    challenge:
      'Local file browsing in Chromium browsers is functional but clunky. The goal was to make the experience better enough that people would actually use it every day.',
    build: [
      'Built a browser extension focused on improving local file-browsing workflows across Chromium browsers.',
      'Handled product implementation, packaging and public release through the Chrome Web Store.',
      'Iterated the product into something usable enough to sustain recurring daily usage.',
    ],
    outcome: [
      'Reached more than 1,000 daily users.',
      'Passed 5,000 installations on the Chrome Web Store.',
    ],
    stack: ['JavaScript', 'TypeScript', 'Browser extensions', 'Product engineering', 'Chrome Web Store'],
    links: [
      {
        label: 'GitHub repository',
        url: 'https://github.com/federicobrancasi/Enhanced-File-Explorer-for-Chrome',
      },
    ],
  },
  {
    slug: 'pet-studio',
    title: 'Pet Studio',
    period: '2026',
    category: 'Agent tool',
    summary:
      'Make videos, images and new moves with the VS Code pet by asking an AI agent in chat: a skill and a Python kit that use the real pet sprites. It made the @code “Meet Blobby” video.',
    role: 'Built the skill, the rendering kit and its reviewer agent.',
    challenge: 'Animating the VS Code pet took a designer and an animation tool for every new clip.',
    build: [
      'Wrote an agent skill that turns a one-line brief into a film, a vertical reel, wallpapers or a new move.',
      'Built a Python kit that renders the real pet sprites, with checks for every frame.',
    ],
    outcome: ['Made the “Meet Blobby” video posted by @code on X.'],
    stack: ['Pixel art', 'Python', 'Agent skills', 'GitHub Copilot', 'Video'],
    links: [
      { label: 'GitHub repository', url: 'https://github.com/federicobrancasi/pet-studio' },
      { label: 'Meet Blobby on X', url: 'https://x.com/code/status/2106036870693990783' },
    ],
  },
  {
    slug: 'pr-studio',
    title: 'PR Studio',
    period: '2026',
    category: 'Agent tool',
    summary:
      'Give an agent a pull request URL and get a short narrated video that explains it: what changes, why, how it works and where to start reading, with every fact checked against the code.',
    role: 'Built the CLI, the video skill and its reviewer agent.',
    challenge: 'Reading a large pull request cold takes time; a short video gets a reviewer started faster.',
    build: [
      'Built a CLI that fetches a pull request, voices and times the narration and picks a diagram for each beat.',
      'Wrote a skill and a reviewer agent that check every string on screen against the pull request’s code.',
    ],
    outcome: ['A 100-second video renders in about 12 seconds on a laptop.'],
    stack: ['ffmpeg', 'JavaScript', 'Node.js', 'Agent skills', 'Whisper'],
    links: [{ label: 'GitHub repository', url: 'https://github.com/federicobrancasi/pr-studio' }],
  },
  {
    slug: 'ms-deck-studio',
    title: 'MS Deck Studio',
    period: '2026',
    category: 'Agent tool',
    summary:
      'Microsoft-style slide decks as code, built with an agent: each slide is plain data, and one command turns the deck into a checked 16:9 PDF and PowerPoint with speaker notes.',
    role: 'Built the kit, the deck skill and the style guide.',
    challenge: 'Good-looking slides take hours of manual layout, and agents make inconsistent ones.',
    build: [
      'Built a kit that renders slides from plain data into PDF and PowerPoint, with checks on every page.',
      'Wrote an agent skill and a 32-page style guide, with a gallery of example decks.',
    ],
    outcome: ['Every deck builds to a report that must end with “Checks: clean”.'],
    stack: ['Slides', 'JavaScript', 'Agent skills', 'PowerPoint', 'Design systems'],
    links: [
      { label: 'GitHub repository', url: 'https://github.com/federicobrancasi/ms-deck-studio' },
      { label: 'Gallery', url: 'https://branca.si/ms-deck-studio/' },
    ],
  },
  {
    slug: 'nameplate',
    title: 'nameplate',
    period: '2026',
    category: 'Open-source tool',
    summary:
      'Animated name banners for GitHub profile READMEs: a growing set of designs, each one self-contained SVG, built with your name and role by a GitHub Action or one command.',
    role: 'Designed the banners and built the tool.',
    challenge: 'An animated banner for a profile README usually means drawing and animating an SVG by hand.',
    build: [
      'A growing set of animated designs, each one self-contained SVG in a light and a dark version.',
      'A GitHub Action or one command builds them with your name, your role and your links.',
    ],
    outcome: ['The banner on my own GitHub profile.'],
    stack: ['SVG', 'Animation', 'Python', 'GitHub Actions'],
    links: [{ label: 'GitHub repository', url: 'https://github.com/federicobrancasi/nameplate' }],
  },
  {
    slug: 'mathematics-for-machine-learning',
    title: 'Mathematics for Machine Learning',
    period: 'December 2023 - February 2024',
    category: 'Open-source education',
    summary:
      'Notes, cheatsheets and Python labs from Imperial College London’s Mathematics for Machine Learning specialization: linear algebra, multivariate calculus and principal component analysis.',
    role: 'Wrote the notes and cheatsheets, and did the labs.',
    challenge: 'The maths behind machine learning is spread across long courses and hard to review quickly.',
    build: [
      'LaTeX cheatsheets on linear algebra, multivariate calculus and principal component analysis.',
      'Jupyter notebooks for the labs: PageRank, training a neural network with multivariate calculus, nonlinear regression, and PCA on MNIST.',
    ],
    outcome: ['Free to read and reuse on GitHub, as a quick review of the maths behind machine learning.'],
    stack: ['LaTeX', 'Python', 'Jupyter', 'Linear algebra', 'PCA'],
    links: [
      { label: 'GitHub repository', url: 'https://github.com/federicobrancasi/Mathematics' },
      { label: 'Cheatsheets', url: 'https://github.com/federicobrancasi/Mathematics/tree/master/Cheatsheets' },
    ],
  },
];

export const resumeSkillGroups = [
  {
    title: 'AI and ML',
    items: [
      'Machine learning',
      'Deep learning',
      'LLMs',
      'LLM routing',
      'Model evaluation',
      'AI agents',
      'RAG',
      'Generative AI',
      'Fine-tuning',
      'Prompt engineering',
      'NLP',
      'Transformers',
      'Vision Transformers',
      'ResNet / CNNs',
      'Diffusion models',
      'Computer vision',
      'Quantization',
      'Model compression',
      'Anomaly detection',
      'Open models (Llama, Qwen, Gemma, DeepSeek, Phi)',
    ],
  },
  {
    title: 'ML frameworks and libraries',
    items: [
      'PyTorch',
      'TensorFlow',
      'Hugging Face',
      'ModernBERT',
      'scikit-learn',
      'AMD Brevitas',
      'ONNX',
      'LangChain',
      'Anthropic Claude API',
      'OpenAI API',
      'Ollama',
      'LM Studio',
      'TensorBoard',
    ],
  },
  {
    title: 'Programming languages',
    items: ['Python', 'TypeScript', 'JavaScript', 'C/C++', 'Rust', 'R', 'SQL', 'Bash', 'HTML/CSS', 'LaTeX'],
  },
  {
    title: 'Engineering',
    items: [
      'Software engineering',
      'Developer tooling',
      'VS Code',
      'Browser extensions',
      'Chrome Web Store',
      'React',
      'Tailwind CSS',
      'Node.js',
      'FastAPI',
      'Flask',
      'Streamlit',
      'Gradio',
      'REST APIs',
      'WebSockets',
      'API design',
      'Git',
      'GitHub',
      'GitHub Actions',
      'pytest',
      'Linux',
    ],
  },
  {
    title: 'Data science',
    items: ['Pandas', 'NumPy', 'Jupyter', 'Matplotlib', 'Seaborn', 'Plotly', 'Statistical analysis', 'Data pipelines', 'Data visualization'],
  },
  {
    title: 'Cloud and infrastructure',
    items: [
      'AWS (Solutions Architect, AI Practitioner)',
      'Cloud computing',
      'MLOps',
      'Model deployment',
      'Embedded ML',
      'Hardware optimization',
      'System architecture',
      'Docker',
      'Containerization',
      'CI/CD',
      'PostgreSQL',
      'MongoDB',
      'Vector databases (Pinecone, Chroma)',
      'Supabase',
      'Vercel',
      'Netlify',
    ],
  },
  {
    title: 'Tools and workflow',
    items: [
      'Claude Code',
      'Cursor',
      'PyCharm',
      'Google Colab',
      'n8n',
      'Zapier',
      'Workflow automation',
      'Lovable',
    ],
  },
  {
    title: 'Research and writing',
    items: ['Research methodology', 'Technical writing', 'TikZ', 'Benchmarking', 'Teaching materials'],
  },
];

/** Talks and awards, in the order the CV lists them. */
export const achievementHighlights: AchievementEntry[] = [
  {
    title: 'Guest lecture, University of St.Gallen',
    description:
      '“Abundant intelligence, scarce trust: coding with AI agents”: how we build and review code with AI agents on the VS Code team, and what I learned along the way. Hosted by Dr. Luca Di Grazia, December 2026.',
    year: '2026',
    url: 'https://www.youtube.com/watch?v=hzTURDNQYeo',
  },
  {
    title: 'Anthropic Claude 4 Hackathon London',
    description: 'Won the London hackathon in June 2025 by shipping a full-stack prototype under tight time constraints.',
    url: 'https://www.linkedin.com/posts/federicobrancasi_honored-to-have-been-selected-as-a-winner-activity-7344707397388570624-6gCj/',
  },
  {
    title: 'Claude Code talk, Zurich',
    description:
      'Shared a practical Claude Code workflow with the Zurich community at an Anthropic Claude Code community event in October 2025: prompt engineering, subagents, MCP setup and AI coding workflows.',
    year: '2025',
    url: 'https://www.linkedin.com/posts/federicobrancasi_how-can-you-maximize-your-development-workflow-activity-7383781182938812416-86sU',
  },
  {
    title: 'AI Hackathon Munich',
    description: 'Won the prototyping sprint in August 2025 at the OpenAI and AWS event in Munich.',
    url: 'https://www.linkedin.com/posts/federicobrancasi_won-a-hackathon-in-munich-a-few-days-activity-7368564601539510273-uDpy/',
  },
  {
    title: 'Startup Lab',
    description: 'Placed second and received 30K EUR in pre-incubation funding for an agritech prototype.',
    year: '2024',
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7202636306252808192/',
  },
  {
    title: 'Industrial AI Challenge',
    description: 'Won with a solution that reduced inventory waste by 60 percent.',
    year: '2023',
    url: 'https://www.linkedin.com/posts/blmgroup_aichallenge-artificialintelligence-ai-activity-7138444559025410049-zOmW/',
  },
];

export const languageEntries: LanguageEntry[] = [
  {
    language: 'Italian',
    level: 'Native',
  },
  {
    language: 'English',
    level: 'Professional working proficiency',
  },
  {
    language: 'German',
    level: 'B1',
  },
  {
    language: 'French',
    level: 'A1',
  },
];

export const certificationEntries: CertificationEntry[] = [
  {
    title: 'Claude Code in Action',
    issuer: 'Anthropic',
    issued: 'September 2025',
    credentialId: '3yyz7ip4n5r8',
  },
  {
    title: 'AWS Certified AI Practitioner',
    issuer: 'Amazon Web Services',
    issued: 'October 2024',
    expires: 'October 2027',
  },
  {
    title: 'AWS Certified Solutions Architect - Associate',
    issuer: 'Amazon Web Services',
    issued: 'September 2024',
    expires: 'September 2027',
  },
  {
    title: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services',
    issued: 'July 2024',
    expires: 'July 2027',
  },
  {
    title: 'Building RAG Agents with LLMs',
    issuer: 'NVIDIA',
    issued: 'June 2024',
    credentialId: 'j2Df5LzUQ5SHZbV4YqnMKg',
  },
  {
    title: 'Kaggle Learn Courses',
    issuer: 'Kaggle',
    issued: 'February 2024',
  },
  {
    title: 'Mathematics for Machine Learning Specialization',
    issuer: 'Imperial College London',
    issued: 'December 2023',
  },
  {
    title: 'Google Certifications',
    issuer: 'Google',
    issued: '2023',
    note: 'Multiple AI and Responsible AI certifications listed on my public LinkedIn profile.',
  },
  {
    title: 'IELTS Academic Band 8',
    issuer: 'IELTS Official',
    issued: 'March 2023',
  },
];

export const publicWorkEntries: PublicWorkEntry[] = [
  {
    title: 'Deep-Learning',
    description: 'A comprehensive LaTeX-based deep learning guide with custom TikZ illustrations and structured explanations.',
    context: 'Pinned GitHub repository and public study resource',
    url: 'https://github.com/federicobrancasi/Deep-Learning',
  },
  {
    title: 'Blockchain',
    description: 'A course PDF from the University of Trento designed as a clear and practical introduction to blockchain concepts.',
    context: 'University coursework published as a public TeX repository',
    url: 'https://github.com/federicobrancasi/Blockchain',
  },
  {
    title: 'Mathematics',
    description: 'Detailed notes and exercises for the Mathematics for Machine Learning specialization, organized as reusable study material.',
    context: 'Pinned GitHub repository and educational proof of work',
    url: 'https://github.com/federicobrancasi/Mathematics',
  },
  {
    title: 'Kaggle-Courses',
    description: 'Hands-on exercises and notes from Kaggle data science and machine learning courses.',
    context: 'Public notebook-based learning repository',
    url: 'https://github.com/federicobrancasi/Kaggle-Courses',
  },
  {
    title: 'Neural Anomaly Metric',
    description: 'Research code for per-image quality assessment of quantized diffusion models using anomaly detection on Vision Transformer features.',
    context: 'Public research repository',
    url: 'https://github.com/federicobrancasi/neural-anomaly-metric',
  },
  {
    title: 'QuantDiff paper',
    description: 'The paper companion to QuantDiff, documenting the mixed-precision quantization framework and its sensitivity-driven optimization logic.',
    context: 'Public research paper repository',
    url: 'https://github.com/federicobrancasi/quantdiff-paper',
  },
  {
    title: 'Neural Anomaly Metric paper',
    description: 'The paper companion to Neural Anomaly Metric, focused on per-image evaluation beyond FID and CLIP.',
    context: 'Public research paper repository',
    url: 'https://github.com/federicobrancasi/neural-anomaly-metric-paper',
  },
  {
    title: 'Test-Time Adaptation for Image Classification',
    description: 'A project on improving neural network robustness for image classification through test-time adaptation.',
    context: 'Public machine learning research repository',
    url: 'https://github.com/federicobrancasi/Test-Time-Adaptation-for-Image-Classification',
  },
  {
    title: 'VS Code',
    description: 'My public fork of VS Code, tied to work on AI features, model integration and recent release shipping.',
    context: 'Public product engineering repository',
    url: 'https://github.com/federicobrancasi/vscode',
  },
  {
    title: 'Deeploy',
    description: 'A compiler-oriented codebase where I worked on kernels for optimizing machine learning models on low-power chips.',
    context: 'Low-power ML systems work in a public fork',
    url: 'https://github.com/federicobrancasi/Deeploy',
  },
  {
    title: 'Claude Code talk in Zurich',
    description: 'Shared a practical workflow for Claude Code in Zurich, covering prompt engineering, subagents, MCP setup and AI coding workflows with the local community.',
    context: 'Public talk and LinkedIn post from an Anthropic Claude Code community event',
    url: 'https://www.linkedin.com/posts/federicobrancasi_how-can-you-maximize-your-development-workflow-activity-7383781182938812416-86sU',
  },
];
