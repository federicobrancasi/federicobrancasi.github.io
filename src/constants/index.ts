export const PERSONAL_INFO = {
  name: 'FEDERICO BRANCASI',
  firstName: 'Federico',
  lastName: 'Brancasi',
  description:
    'I am an Italian software and research engineer based in Zurich. At Microsoft, I work on AI features for VS Code, including model evaluation, new model integration and the auto model router, after research work at CERN and ETH Zurich focused on model optimization, quantization and applied machine learning systems.',
  email: 'federicobrancasi@gmail.com',
};

export const SOCIAL_LINKS: { name: string; url: string }[] = [
  { name: 'LinkedIn', url: 'https://linkedin.com/in/federicobrancasi' },
  { name: 'GitHub', url: 'https://github.com/federicobrancasi' },
  { name: 'X', url: 'https://x.com/brancasi' },
  { name: 'Email', url: `mailto:${PERSONAL_INFO.email}` },
];
