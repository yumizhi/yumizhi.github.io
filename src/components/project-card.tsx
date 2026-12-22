import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Localized } from './language';
import { EpubPreview } from './epub-preview';
import { PlateSheen } from './plate-sheen';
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
    return <div className="project-studio-shot">
      <img src={asset('/images/projects/originmark-verify.webp')} alt="" loading="lazy" />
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
    <article className="project-card" data-project={project.slug} id={`project-${project.slug}`}>
      {merge && split ? <EpubPreview views={[merge, split]} /> : (
        <PlateSheen className="project-card-cover">
          <ProjectCover project={project} />
        </PlateSheen>
      )}
      <div className="project-card-copy">
        <p className="project-card-category"><Localized en={project.category} zh={project.categoryZh ?? project.category} />{!project.demo && <Localized en=" · Case study · No public demo" zh=" · 案例 · 无公开演示" />}</p>
        <Heading lang="en">
          <Link href={href}>{project.title}</Link>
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
