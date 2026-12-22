import type { Metadata } from 'next';
import { projects } from '@/lib/content';
import { absoluteURL } from '@/lib/paths';
import { ProjectCard } from '@/components/project-card';
import { ProjectShowcase } from '@/components/project-showcase';
import { Localized } from '@/components/language';
import '../portfolio-editorial.css';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Projects by Yihan Meng, including EPUB Toolkit, OriginMark, and Personal Agent.',
  alternates: { canonical: absoluteURL('/projects/') },
};

export default function Projects() {
  return <div className="editorial-shell directory-page portfolio-editorial project-directory">
    <header className="page-heading">
      <h1><Localized en="Projects" zh="项目" /></h1>

    </header>
    <nav className="project-quick-index" aria-labelledby="project-index-label">
      <span id="project-index-label" className="sr-only"><Localized en="Project index" zh="项目索引" /></span>
      <a href="#project-personal-agent"><Localized en="Case · Personal Agent" zh="案例 · Personal Agent" /></a>
      <a href="#project-originmark"><Localized en="Case · OriginMark" zh="案例 · OriginMark" /></a>
      <a href="#project-epub-toolkit"><Localized en="Online tool · EPUB Toolkit" zh="在线工具 · EPUB Toolkit" /></a>
    </nav>
    <div className="project-index portfolio-project-index">
      {projects.map(project => project.slug === 'epub-toolkit'
        ? <ProjectShowcase key={project.slug} project={project} />
        : <ProjectCard key={project.slug} project={project} heading="h2" />)}
    </div>
  </div>;
}
