import {ArrowUpRight} from 'lucide-react';
import {TransitionLink} from './providers';
import {ProductPoster} from './product-poster';
import {Localized} from './language';
import type {Project} from '@/lib/content';

export function ProjectShowcase({project}:{project:Project}) {
  return <article className="project-showcase product-story" data-project={project.slug} id={`project-${project.slug}`}>
    <div className="product-copy">
      <h2 lang="en"><TransitionLink transitionTypes={['browse']} href={`/projects/${project.slug}/`}>{project.title}</TransitionLink></h2>
      <p className="project-availability"><Localized en="Browser tool · Local files" zh="在线工具 · 文件在本机处理" /></p>
      <p className="product-description"><Localized en={project.summary} zh={project.summaryZh??project.summary}/></p>
      <div className="product-actions">
        {project.demo&&<a className="product-launch" href={project.demo} target="_blank" rel="noreferrer"><Localized en="Open tool (new tab)" zh="打开工具（新窗口）"/><ArrowUpRight size={14}/></a>}
        <TransitionLink transitionTypes={['browse']} href={`/projects/${project.slug}/`}><Localized en="Read case study" zh="阅读案例"/></TransitionLink>
      </div>
      {project.repo && <a className="product-source" href={project.repo} target="_blank" rel="noreferrer"><Localized en="Source on GitHub" zh="GitHub 源码"/><ArrowUpRight size={12}/></a>}
    </div>
    <ProductPoster project={project}/>
  </article>;
}
