import { ArticleSectionNav } from '../article-section-nav';

const opening = [
  { id: 'abstract', en: 'Abstract', zh: '原文摘要' },
  { id: 'key-results', en: 'Key results', zh: '主要结果' },
  { id: 'overview', en: 'Introduction', zh: '引言' },
  { id: 'method', en: 'Method', zh: '方法' },
  { id: 'examples', en: 'Results', zh: '实验结果' },
];
const endMatter = [
  { id: 'discussion', en: 'Discussion', zh: '讨论' },
  { id: 'technical-notes', en: 'Equations', zh: '方法与公式' },
  { id: 'citation', en: 'Citation', zh: '引用' },
];
const baseSections = [...opening, ...endMatter];
const tideSections = [
  ...opening.slice(0, 3),
  { id: 'method', en: 'Writing the watermark', zh: '写入水印' },
  { id: 'examples', en: 'Reading after edits', zh: '编辑与验证' },
  ...endMatter,
];

export function PaperNav({ expanded = false }: { expanded?: boolean }) {
  return <ArticleSectionNav embedded sections={expanded ? tideSections : baseSections} label={{ en: 'Paper sections', zh: '论文目录' }} />;
}
