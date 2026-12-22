export type PublicationProof = {
  file: string;
  en: string;
  zh: string;
  fit: 'cover' | 'paper' | 'svg';
};

export const publicationProofs: Record<string, PublicationProof> = {
  tide: {
    file: '/images/tide-paper/tide-street.webp',
    en: 'Street scene · Figure 2',
    zh: '街景样本 · 图 2',
    fit: 'cover',
  },
  sasbo: {
    file: '/images/sasbo-method-poster.webp',
    en: 'Sparse support and channel changes',
    zh: '稀疏扰动的位置与通道变化',
    fit: 'paper',
  },
  'sparse-meta-learning': {
    file: '/images/sam-method-overview.svg',
    en: 'Classifier groups and transfer evaluation',
    zh: '分类器分组与迁移评估',
    fit: 'svg',
  },
};

export const previewMedia = '(min-width: 1040px) and (hover: hover) and (pointer: fine)';
