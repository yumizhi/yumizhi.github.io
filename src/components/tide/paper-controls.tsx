import { ArticleSectionNav } from '../article-section-nav';

const sections = [
  { id: 'overview', en: 'Problem & Intuition', zh: '问题与直觉' },
  { id: 'method', en: 'Method & Formulation', zh: '方法与公式' },
  { id: 'verification', en: 'Empirical Verification & Scope', zh: '实验验证与适用范围' },
  { id: 'abstract', en: 'Abstract', zh: '原文摘要' },
  { id: 'citation', en: 'Citation', zh: '引用' },
];

export function PaperNav() {
  return <ArticleSectionNav embedded sections={sections} label={{ en: 'Paper sections', zh: '论文目录' }} />;
}
