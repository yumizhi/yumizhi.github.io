'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import type { TechPost } from '@/lib/tech-posts';
import { projects } from '@/lib/content';
import { Localized as Text } from './language';
import { ArticleProgress } from './article-progress';
import { ArticleSectionNav } from './article-section-nav';
import { CodeDesignBlock } from './code-design-block';
import { ReadingTime } from './engineering-entry';
import { LayeredDiagram } from './layered-architecture';
import { TransitionLink } from './providers';
import './tech-post-reader.css';

function WritingBack() {
  return <TransitionLink href="/writing/"><ArrowLeft size={16} /><Text en="Writing" zh="文章与笔记" /></TransitionLink>;
}
function ReturnLink() {
  const from = useSearchParams().get('from');
  const project = projects.find(p => p.slug === from);
  return project ? <TransitionLink href={`/projects/${project.slug}/`}><ArrowLeft size={16} />{project.title}</TransitionLink> : <WritingBack />;
}

export function TechPostReader({ post, next }: { post: TechPost; next: Pick<TechPost,'title'|'slug'> }) {
  const project = projects.find(p => p.slug === post.projectSlug)!;
  const projectPath = `/projects/${project.slug}/`;
  const related = { en:'Related work', zh:'相关作品' };
  const sections = [...post.sections.map(section => ({id:section.id,...section.heading})), {id:'related-work', ...related}];
  return <article className="editorial-shell portfolio-editorial engineering-reader">
    <ArticleProgress />
    <header className="engineering-masthead">
      <Suspense fallback={<WritingBack />}><ReturnLink /></Suspense>
      <div className="engineering-meta"><Text en={post.category} zh="系统与工程" /> · {post.date} · <ReadingTime minutes={post.readingMinutes} /></div>
      <h1><Text {...post.title} /></h1><p><Text {...post.subtitle} /></p>
      <TransitionLink className="project-chip" href={projectPath}><Text en="Project" zh="项目" /> · {project.title}</TransitionLink>
    </header>
    <aside className="engineering-guide"><ArticleSectionNav showLabel sections={sections} label={{en:'Guide',zh:'目录'}} /></aside>
    {post.sections.map(section => <section className="engineering-section" id={section.id} key={section.id}>
      <h2><Text {...section.heading} /></h2>
      {section.paragraphs.map(p => <p key={p.en}><Text {...p} /></p>)}
      {section.diagram && <LayeredDiagram kind={section.diagram} />}
      {section.code && <CodeDesignBlock block={section.code} />}
      {section.takeaways && <ul>{section.takeaways.map(p => <li key={p.en}><Text {...p} /></li>)}</ul>}
    </section>)}
    <footer className="engineering-section engineering-footer" id="related-work"><h2><Text {...related} /></h2>
      <TransitionLink href={projectPath}>{project.title} · <Text en="Project case study" zh="项目设计详解" /></TransitionLink>
      {post.relatedPaperSlug && <TransitionLink href={`/research/${post.relatedPaperSlug}/`}>TIDE · <Text en="Research paper" zh="研究论文" /></TransitionLink>}
      <TransitionLink href={`/writing/${next.slug}/`}><Text en="Next article" zh="下一篇" /> · <Text {...next.title} /></TransitionLink>
      <TransitionLink href="/writing/"><ArrowLeft size={15} /><Text en="All writing" zh="全部文章" /></TransitionLink>
    </footer>
  </article>;
}
