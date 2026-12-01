import { ArticleSectionNav } from '../article-section-nav';
import { studyOpenings } from '../paper-figures/study-openings';

export function PaperNav({ slug }: { slug: keyof typeof studyOpenings }) {
  const { title, method, verification } = studyOpenings[slug];
  const sections = [
    { id: 'abstract', en: 'Abstract', zh: '原文摘要' },
    { id: 'overview', ...title },
    { id: 'method', ...method },
    { id: 'verification', ...verification },
    { id: 'citation', en: 'Citation', zh: '引用' },
  ];
  return <ArticleSectionNav embedded sections={sections} label={{ en: 'Paper sections', zh: '论文目录' }} />;
}
