import { studyOpenings } from './paper-figures/study-openings';
import { TideParadigmCompare } from './pedagogical-schematics';
import type { ReactNode } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronRight } from 'lucide-react';
import { papers, type Paper } from '@/lib/content';
import { asset } from '@/lib/paths';
import { ArticleProgress } from './article-progress';
import { CitationBlock } from './citation-popover';
import { Localized } from './language';
import { TransitionLink } from './providers';
import { PaperNav } from './tide/paper-controls';
import { PaperMastheadBack, PaperReaderToolbar, PaperReadNext } from './paper-navigation';
import { PaperFeature } from './paper-feature';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/cupertino/collapsible';
import './tide/paper.css';
import './article-editorial.css';

type PaperArticleProps = {
  paper: Paper;
  title?: ReactNode;
  authorNotes: string[];
  affiliations: string[];
  poster?: { preview: string; pdf: string };
  children: ReactNode;
};

export function PaperArticle({ paper, title, authorNotes, affiliations, poster, children }: PaperArticleProps) {
  const opening = studyOpenings[paper.slug as keyof typeof studyOpenings];
  const nextIndex = (papers.findIndex(item => item.slug === paper.slug) + 1) % papers.length;
  const current = { slug: paper.slug, shortTitle: paper.shortTitle, venue: paper.venue, year: paper.year };
  const paperLinks = papers.map(({ slug, shortTitle, venue, year }) => ({ slug, shortTitle, venue, year }));

  const abstract = (
    <section id="abstract" className="paper-abstract tide-bound" aria-labelledby="paper-abstract-heading">
      <h2 id="paper-abstract-heading"><Localized en="Abstract" zh="原文摘要" /></h2>
      <p lang="en">{paper.abstract}</p>
    </section>
  );

  return (
    <article className="tide-paper editorial-paper" data-study={paper.slug}>
      <ArticleProgress />
      <div className="paper-reader-sticky">
        <PaperReaderToolbar current={current} choices={paperLinks}>
          <PaperNav />
        </PaperReaderToolbar>
      </div>
      <header className="paper-masthead-band">
        <div className="tide-masthead">
          <PaperMastheadBack />
          <h1 lang="en">{title ?? paper.title}</h1>
          <ul className="tide-byline" aria-label="Authors" lang="en">
            {paper.authors.map((author, i) => <li key={author}>{author === 'Yihan Meng' ? <strong>{author}</strong> : author}<sup>{authorNotes[i]}</sup></li>)}
          </ul>
          <Collapsible className="paper-affiliation-details">
            <CollapsibleTrigger className="paper-affiliation-trigger">
              <ChevronRight size={13} aria-hidden="true" />
              <Localized en={`${affiliations.length} ${affiliations.length === 1 ? 'affiliation' : 'affiliations'}`} zh={`${affiliations.length} 个机构`} />
              {authorNotes.some(note => note.includes('*')) && <Localized en=" · * Corresponding" zh=" · * 通讯作者" />}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <ol className="tide-affiliations" aria-label="Affiliations" lang="en">
                {affiliations.map((name, i) => <li key={name}><sup>{i + 1}</sup>{name}</li>)}
              </ol>
            </CollapsibleContent>
          </Collapsible>
          <div className="tide-paper-actions">
            <span className="tide-venue">{paper.venue} {paper.year}{paper.slug === 'sasbo' && <> · <Localized en="Oral" zh="口头报告" /></>}</span>
            <a target="_blank" rel="noreferrer" href={asset(paper.paper)}>PDF<ArrowUpRight size={13} aria-hidden="true" /></a>
            {poster && <a target="_blank" rel="noreferrer" href={asset(poster.pdf)}><Localized en="Poster PDF" zh="海报 PDF" /><ArrowUpRight size={13} aria-hidden="true" /></a>}
            <a href="#citation"><Localized en="Cite" zh="引用" /></a>
            {paper.publisher && <a href={paper.publisher} target="_blank" rel="noreferrer"><Localized en="Publisher" zh="出版页面" /><ArrowUpRight size={13} aria-hidden="true" /></a>}
          </div>
        </div>
      </header>
      <div className="paper-body-grid">
        <div className="tide-document">
          {poster && <PaperFeature primary image={poster.preview} width={2600} height={1672} pdf={poster.pdf}
            alt="TIDE conference poster showing the method, benchmark results, and qualitative comparisons"
            title={{ en: 'Conference Poster · NeurIPS 2026', zh: '会议海报 · NeurIPS 2026' }} />}
          {abstract}
          <section id="overview" className="tide-abstract tide-bound" aria-labelledby="paper-overview-heading">
            <h2 id="paper-overview-heading"><Localized {...opening.title} /></h2>
            <div className="guiding-questions">
              <strong><Localized en="Guiding Questions" zh="先思考三个核心问题" /></strong>
              <ol>
                {opening.questions.map(q => (
                  <li key={q.en}><Localized {...q} /></li>
                ))}
              </ol>
            </div>
            {opening.paragraphs.map(paragraph => (
              <p key={paragraph.en}><Localized {...paragraph} /></p>
            ))}
            {paper.slug === 'tide' && <TideParadigmCompare />}
          </section>
          {children}
          <section className="tide-citation" id="citation">
            <div className="tide-reading">
              <CitationBlock paper={paper} />
            </div>
          </section>
          <footer className="tide-paper-footer">
            <TransitionLink href="/research/"><ArrowLeft size={15} aria-hidden="true" /><Localized en="All publications" zh="全部论文" /></TransitionLink>
            <PaperReadNext next={paperLinks[nextIndex]} />
          </footer>
        </div>
      </div>
    </article>
  );
}
