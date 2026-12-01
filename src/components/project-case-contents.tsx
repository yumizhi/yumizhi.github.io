import { ArticleSectionNav } from './article-section-nav';
import { projectArticles } from '@/lib/project-chapters';

export function ProjectCaseContents({slug}: {slug: string}) {
  const sections = projectArticles[slug].map(({id,label,title}) => ({id,...(slug === 'originmark' ? title : label)}));
  return <div className="case-contents">
    <ArticleSectionNav sections={sections} triggerLabel={{en:'Contents',zh:'项目目录'}} label={{ en: 'Project sections', zh: '项目目录' }} />
  </div>;
}
