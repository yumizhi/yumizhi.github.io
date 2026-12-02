import { ArticleSectionNav } from './article-section-nav';
import { projectArticles } from '@/lib/project-chapters';

export function ProjectCaseContents({slug}: {slug: string}) {
  const sections = projectArticles[slug].map(({ id, title }) => ({ id, ...title }));
  return <ArticleSectionNav sections={sections} label={{ en: 'Project sections', zh: '项目目录' }} />;
}
