import { ArticleReadingLayout } from './article-reading-layout';
import { studyOpenings } from './paper-figures/study-openings';
import type { ReactNode } from 'react';
import { ArrowUpRight, ChevronRight, Presentation, Quote } from 'lucide-react';
import { type Paper } from '@/lib/content';
import { asset } from '@/lib/paths';
import { CitationBlock } from './citation-popover';
import { DoiIcon, GitHubIcon, PdfIcon } from './icons/academic-icons';
import { Localized } from './language';
import { PaperNav } from './tide/paper-controls';
import { WorkNavigation, WorkFooter } from './work-navigation';
import { PaperFeature } from './paper-feature';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/cupertino/collapsible';
import './tide/paper.css';
import './article-editorial.css';
import './publication-actions.css';

type PaperArticleProps = {
  paper: Paper;
  title?: ReactNode;
  authorNotes: string[];
  affiliations: string[];
  poster?: { preview: string; compact?: string; pdf: string };
  methodPoster?: { image: string; alt: string };
  children: ReactNode;
};

export function PaperArticle({ paper, title, authorNotes, affiliations, poster, methodPoster, children }: PaperArticleProps) {
  const slug = paper.slug as keyof typeof studyOpenings;
  const opening = studyOpenings[slug];
  const abstract = (
    <section id="abstract" className="paper-abstract tide-bound" aria-labelledby="paper-abstract-heading">
      <h2 id="paper-abstract-heading"><Localized en="Abstract" zh="原文摘要" /></h2>
      <p lang="en">{paper.abstract}</p>
    </section>
  );

  return (
    <ArticleReadingLayout className="tide-paper editorial-paper" data-study={paper.slug} data-work={paper.slug}
      navigation={<WorkNavigation kind="research" slug={slug}><PaperNav slug={slug} /></WorkNavigation>}>
      <header className="paper-masthead-band">
        <div className="tide-masthead">
          <h1 lang="en">{title ?? paper.title}</h1>
          <span className="sr-only" id="paper-authors-label"><Localized en="Authors" zh="作者" /></span>
          <ul className="tide-byline" aria-labelledby="paper-authors-label" lang="en">
            {paper.authors.map((author, i) => <li key={author}>{author === 'Yihan Meng' ? <strong>{author}</strong> : author}<sup>{authorNotes[i]}</sup></li>)}
          </ul>
          <Collapsible className="paper-affiliation-details">
            <CollapsibleTrigger className="paper-affiliation-trigger">
              <ChevronRight size={13} aria-hidden="true" />
              <Localized en={`${affiliations.length} ${affiliations.length === 1 ? 'affiliation' : 'affiliations'}`} zh={`${affiliations.length} 个机构`} />
              {authorNotes.some(note => note.includes('*')) && <Localized en=" · * Corresponding" zh=" · * 通讯作者" />}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <span className="sr-only" id="paper-affiliations-label"><Localized en="Affiliations" zh="机构" /></span>
              <ol className="tide-affiliations" aria-labelledby="paper-affiliations-label" lang="en">
                {affiliations.map((name, i) => <li key={name}><sup>{i + 1}</sup>{name}</li>)}
              </ol>
            </CollapsibleContent>
          </Collapsible>
          <div className="paper-chinese-intro" lang="zh">
            <p>{paper.summaryZh ?? paper.summary}</p>
            <a href="#overview">阅读中文解读</a>
          </div>
          <div className="tide-paper-actions">
            <span className="tide-venue">{paper.venue} {paper.year}{paper.slug === 'sasbo' && <> · <Localized en="Oral" zh="口头报告" /></>}</span>
            <a className="pub-btn pub-btn--md pub-btn--primary" target="_blank" rel="noreferrer" href={asset(paper.paper)}>
              <PdfIcon size={14} aria-hidden="true" />PDF<ArrowUpRight size={13} className="pub-btn-ext" aria-hidden="true" />
            </a>
            {paper.code && (
              <a className="pub-btn pub-btn--md pub-btn--accent" target="_blank" rel="noreferrer" href={paper.code}>
                <GitHubIcon size={14} aria-hidden="true" /><Localized en="Code" zh="代码" /><ArrowUpRight size={13} className="pub-btn-ext" aria-hidden="true" />
              </a>
            )}
            {poster && (
              <a className="pub-btn pub-btn--md pub-btn--surface" target="_blank" rel="noreferrer" href={asset(poster.pdf)}>
                <Presentation size={14} aria-hidden="true" /><Localized en="Poster PDF" zh="海报 PDF" /><ArrowUpRight size={13} className="pub-btn-ext" aria-hidden="true" />
              </a>
            )}
            <a href="#citation" className="pub-btn pub-btn--md pub-btn--surface">
              <Quote size={13} aria-hidden="true" /><Localized en="Cite" zh="引用" />
            </a>
            {paper.publisher && (
              <a className="pub-btn pub-btn--md pub-btn--surface" href={paper.publisher} target="_blank" rel="noreferrer">
                <DoiIcon size={13} aria-hidden="true" /><Localized en="Publisher" zh="出版页面" /><ArrowUpRight size={13} className="pub-btn-ext" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </header>
      <div className="paper-body-grid">
        <div className="tide-document">
          {poster ? <PaperFeature primary image={poster.preview} compact={poster.compact} width={2600} height={1672} pdf={poster.pdf}
            alt="TIDE conference poster showing the method, benchmark results, and qualitative comparisons"
            title={{ en: 'Conference Poster · NeurIPS 2026', zh: '会议海报 · NeurIPS 2026' }} /> : methodPoster && <PaperFeature primary image={methodPoster.image} width={1280} height={720}
            alt={methodPoster.alt} title={{en: paper.shortTitle + ' · Method overview', zh: paper.shortTitle + ' · 方法概览'}} />}
          {abstract}
          <section id="overview" className="tide-abstract tide-bound" aria-labelledby="paper-overview-heading">
            <h2 id="paper-overview-heading"><Localized {...opening.title} /></h2>
            {opening.paragraphs.map(paragraph => <p key={paragraph.en}><Localized {...paragraph} /></p>)}
          </section>
          {children}
          <section className="tide-citation" id="citation">
            <div className="tide-reading">
              <CitationBlock paper={paper} />
            </div>
          </section>
          <WorkFooter kind="research" slug={slug} />
        </div>
      </div>
    </ArticleReadingLayout>
  );
}
