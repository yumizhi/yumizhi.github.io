import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Localized } from './language';
import { EpubPreview } from './epub-preview';
import { asset } from '@/lib/paths';
import type { Project } from '@/lib/content';
import './project-cards.css';

function ProjectCover({ project }: { project: Project }) {
  if (project.slug === 'personal-agent') {
    return <div className="project-product-spread">
      <span className="sr-only"><Localized en="The member workspace and the SQLite reading note delivered to its inbox." zh="个人工作台与收件箱里已送达的 SQLite 阅读笔记。" /></span>
      <img className="project-member-screen" src={asset('/images/projects/agent-platform-workspace.webp')} alt="" loading="lazy" />
      <img className="project-report-screen" src={asset('/images/projects/agent-platform-result-mobile.webp')} alt="" loading="lazy" />
    </div>;
  }
  if (project.slug === 'originmark') {
    return <div className="project-provenance">
      <img src={asset(project.image)} alt="" loading="lazy" />
      <dl>
        <div><dt><Localized en="TIDE watermark" zh="TIDE 水印" /></dt><dd><Localized en="Detected" zh="已检出" /></dd></div>
        <div><dt><Localized en="C2PA credential" zh="C2PA 内容凭证" /></dt><dd><Localized en="Absent" zh="无凭证" /></dd></div>
      </dl>
    </div>;
  }
  return <img src={asset(project.image)} loading="lazy" alt="" />;
}


export function ProjectCard({ project, heading: Heading = 'h3' }: { project: Project; heading?: 'h2' | 'h3' }) {
  const href = `/projects/${project.slug}/`;
  const overview = { en: project.summary, zh: project.summaryZh ?? project.summary };
  const summary = Heading === 'h2' ? overview : project.cardSummary ?? overview;
  const merge = project.previews?.find(view => view.id === 'merge');
  const split = project.previews?.find(view => view.id === 'split');

  return (
    <article className="project-card" data-project={project.slug}>
      {merge && split ? <EpubPreview views={[merge, split]} /> : (
        <div className="project-card-cover">
          <ProjectCover project={project} />
        </div>
      )}
      <div className="project-card-copy">
        <p className="project-card-category"><Localized en={project.category} zh={project.categoryZh ?? project.category} /></p>
        <Heading lang="en">
          <Link href={href}>{project.title}<ArrowRight size={15} aria-hidden="true" /></Link>
        </Heading>
        <p className="project-card-summary"><Localized {...summary} /></p>
        {project.demo && (
          <a className="project-card-launch" href={project.demo} target="_blank" rel="noreferrer">
            <Localized en="Open the tool" zh="打开工具" /><ArrowUpRight size={14} aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}
