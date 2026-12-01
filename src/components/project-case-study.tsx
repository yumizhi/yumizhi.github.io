import { TransitionLink } from './providers';
import { Fragment } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Localized as Text } from './language';
import { EpubEngineStory } from './epub-engine-story';
import { SystemFigure } from './project-system-map';
import { ProjectArchitecture } from './project-architecture';
import { ArticlePlate } from './article-plate';
import { InlineSubject } from './architecture/inline-subject';
import { DocumentEvidence } from './architecture/document-evidence';
import { ProjectStage } from './project-stage';
import { ProjectCaseContents } from './project-case-contents';
import { ProjectArticleFigure } from './project-article-figures';
import { projects, type Project } from '@/lib/content';
import { projectArticles, projectHeaders, type CaseBlock } from '@/lib/project-chapters';
import './project-case-study.css';

function CaseFigure({kind,project}:{kind: NonNullable<CaseBlock['figure']>; project: Project}) {
  switch (kind) {
    case 'workspace-preview': return <div className="workflow-preview"><ProjectStage project={project} /></div>;
    case 'coefficient': return <ArticlePlate kind="coefficient" id="coefficient-study" />;
    case 'native': case 'invocation': case 'ownership': case 'recovery': return <SystemFigure kind={kind} />;
    case 'architecture': return <ProjectArchitecture slug={project.slug} />;
    case 'originmark-pipeline': return <ArticlePlate kind="lease" id="originmark-lease-recovery" />;
    case 'epub-pipeline': return <ArticlePlate kind="book" id="epub-compiler-pipeline" />;
    case 'agent-pipeline': return <InlineSubject project="personal-agent" subjectId="request" id="agent-checkpoint-pipeline" />;
    case 'archive-record': return <InlineSubject project="epub-toolkit" subjectId="record" id="epub-record-fields" />;
    case 'worker-deployment': return <InlineSubject project="personal-agent" subjectId="deployment" id="agent-host-deployment" />;
    case 'watch-ledger': return <ArticlePlate kind="watch" id="watch-item-history" />;
    case 'document-evidence': return <DocumentEvidence />;
    case 'merge-record': return <EpubEngineStory />;
    case 'epub-docs': return project.repo && <div className="case-project-reference">
      <a href={project.repo+'/blob/60707c4737cc39559a13a4b94b30a22ca37b1d4b/ts/src/merge-record.ts'} target="_blank" rel="noreferrer"><Text en="Merge record source" zh="合并记录源码" /><ArrowUpRight size={15} /></a>
      <a href={project.repo+'/blob/main/docs/architecture.md'} target="_blank" rel="noreferrer"><Text en="EPUB engine documentation" zh="EPUB 引擎文档" /><ArrowUpRight size={15} /></a></div>;
    case 'tide-link': return <div className="case-project-reference"><TransitionLink href="/research/tide/"><Text en="The research behind Generate · TIDE" zh="生成能力背后的研究 · TIDE" /></TransitionLink></div>;
    default: return <ProjectArticleFigure figure={kind} />;
  }
}

export function ProjectCaseStudy({ project }: { project: Project }) {
  return <>
    {projectArticles[project.slug].map((section, index) => <Fragment key={section.id}>
      {index === 1 && <ProjectCaseContents slug={project.slug} />}
      <section className="case-section" id={section.id} tabIndex={-1} aria-labelledby={'case-'+section.id}>
      <header className="project-story-heading"><h2 id={'case-'+section.id}><Text {...section.title} /></h2></header>
      <div className="case-chapters">{section.blocks.map((block,index) => <Fragment key={index}>
        {block.paragraphs && <div className="case-prose case-chapter" id={block.anchor}>
          {block.title && <h3><Text {...block.title} /></h3>}
          {block.paragraphs?.map(p=><p key={p.en}><Text {...p} /></p>)}
        </div>}
        {block.figure && <CaseFigure kind={block.figure} project={project} />}
      </Fragment>)}</div>
    </section></Fragment>)}
    <nav className="case-other-projects" aria-label="Other projects">
      {projects.filter(other => other.slug !== project.slug).map(other =>
        <TransitionLink key={other.slug} href={`/projects/${other.slug}/`}>
          <small><Text {...projectHeaders[other.slug].specs[0]} /></small>
          <strong lang="en">{other.title}</strong>
        </TransitionLink>
      )}
      <TransitionLink href="/projects/"><Text en="All projects" zh="全部项目" /></TransitionLink>
    </nav>
  </>;
}
