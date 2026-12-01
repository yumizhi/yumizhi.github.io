import { TransitionLink } from './providers';
import { Fragment } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Localized as Text } from './language';
import { EpubEngineStory } from './epub-engine-story';
import { SystemFigure } from './project-system-map';
import { ProjectArchitecture } from './project-architecture';
import { TechnicalFigure } from './technical-figure';
import { PaperFeature } from './paper-feature';
import { ArticlePlate } from './article-plate';
import { InlineSubject } from './architecture/inline-subject';
import { DocumentEvidence } from './architecture/document-evidence';
import { AgentContextBoundary, RestoredVolumes } from './project-record-figures';
import { OriginMarkFigure } from './originmark-figure';
import { asset } from '@/lib/paths';
import { ProjectStage } from './project-stage';
import { ProjectCaseContents } from './project-case-contents';
import { ProjectArticleFigure } from './project-article-figures';
import { projects, type Project } from '@/lib/content';
import { projectArticles, projectHeaders, type CaseBlock } from '@/lib/project-chapters';
import './project-case-study.css';

function CaseFigure({kind,project}:{kind: NonNullable<CaseBlock['figure']>; project: Project}) {
  switch (kind) {
    case '01-originmark-landscape': case '02-originmark-engine-runtimes': case '03-originmark-signed-release':
    case '04-agent-landscape': case '05-agent-context-assembly': case '06-agent-durable-execution':
    case '07-epub-landscape': case '08-epub-resource-roundtrip': case '09-originmark-classical-watermark':
      return <TechnicalFigure name={kind} />;
    case 'compute-engines': case 'payload-frame': case 'agent-read-call':
      return <ArticlePlate kind={kind} id={kind} />;
    case 'tide-method': return <PaperFeature image="/images/tide-paper/overview.webp" width={1800} height={1383}
      title={{en:'TIDE generation and verification',zh:'TIDE 的生成与检测机制'}}
      alt={{en:'TIDE inserts a frequency template during sampling. The detector partially inverts the image to measure the recovered template.',zh:'TIDE 在扩散采样的中间步写入频域模板。检测器将图像反演到该步，比较恢复出的系数与模板。'}}
      caption={<Text en="Figure 1 from the TIDE paper. Generation and verification meet at the same intermediate step. The detector compares the recovered frequency coefficients with the registered template." zh="TIDE 论文图 1。生成端在中间步写入模板，检测端反演到同一步，取出对应频率位置的系数与模板比较。" />} />;
    case 'agent-context-boundary': return <AgentContextBoundary />;
    case 'epub-restore-map': return <RestoredVolumes />;
    case 'om-architecture': case 'om-lineage': case 'om-issuance': case 'om-recovery':
      return <OriginMarkFigure name={kind} />;
    case 'om-evidence': return <table className="deployment-receipts case-evidence-table"><caption><Text en="How to read a verification case" zh="核验报告的三个读数" /></caption>
      <thead><tr><th><Text en="Evidence" zh="证据" /></th><th><Text en="Question addressed" zh="判定内容" /></th><th><Text en="Reference" zh="判定依据" /></th></tr></thead>
      <tbody>
        <tr><th scope="row"><Text en="Watermark" zh="水印" /></th><td><Text en="Presence or decoded payload" zh="存在性或解出的载荷" /></td><td><Text en="Detector, preprocessing and calibration" zh="检测器、预处理与校准配置" /></td></tr>
        <tr><th scope="row"><Text en="Signature" zh="签名" /></th><td><Text en="Integrity of the signed claims" zh="签名声明的完整性" /></td><td><Text en="Submitted bytes and attached credential" zh="提交的文件字节及所附凭证" /></td></tr>
        <tr><th scope="row"><Text en="Issuer trust" zh="签发者信任" /></th><td><Text en="Acceptance of the signing identity" zh="是否接受签发者身份" /></td><td><Text en="Verifier’s configured trust anchors" zh="核验方配置的信任锚" /></td></tr>
      </tbody></table>;
    case 'om-batch': return <figure className="article-plate"><img loading="lazy" src={asset('/images/projects/originmark-batch.webp')} width={1440} height={1155} alt="Studio · Batch" />
      <figcaption><Text en="Batch selection in Studio. Each source image keeps its own thumbnail and file identity within the selection." zh="Studio 中的批量选片。每张入选图像都有独立的缩略图和文件身份。" /></figcaption></figure>;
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
