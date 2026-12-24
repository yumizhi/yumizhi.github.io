'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, LayoutGrid, List } from 'lucide-react';
import { papers, site, type Paper } from '@/lib/content';
import { matchesSearch, paperSearchKeywords } from '@/lib/search';
import { useFluidListMotion } from '@/lib/use-fluid-list';
import { asset } from '@/lib/paths';
import { CitationPopover } from './citation-popover';
import { DoiIcon, GitHubIcon, PdfIcon } from './icons/academic-icons';
import { ExternalArrowIcon } from './icons/animated-icons';
import { FilterTabs } from './filter-tabs';
import { Localized, useLanguage } from './language';
import { PaperTitle } from './paper-title';
import { TransitionLink } from './providers';
import { publicationProofs } from './publication-preview';
import { ResearchCard } from './research-card';
import { Button } from './ui/button';
import { AnimatedBackground } from './ui/motion-primitives/animated-background';
import { DirectorySearch } from './directory-search';
import './research-directory.css';

const topicDefs = [
  { value: 'All', en: 'All', zh: '全部' },
  { value: 'Watermarking', en: 'Watermarking', zh: '图像水印' },
  { value: 'Adversarial learning', en: 'Adversarial learning', zh: '对抗学习' },
] as const;

const validTopics = new Set<string>(topicDefs.map(t => t.value));

const displays = [
  {
    value: 'grid',
    label: (
      <>
        <LayoutGrid size={15} aria-hidden="true" />
        <span><Localized en="Grid" zh="网格" /></span>
      </>
    ),
  },
  {
    value: 'list',
    label: (
      <>
        <List size={16} aria-hidden="true" />
        <span><Localized en="List" zh="列表" /></span>
      </>
    ),
  },
];

function PublicationRow({ paper }: { paper: Paper }) {
  const href = '/research/' + paper.slug + '/';
  const [showAbstract, setShowAbstract] = useState(false);
  const proof = publicationProofs[paper.slug];

  return (
    <article
      className="publication-row"
      data-paper={paper.slug}
      data-testid={'research-row-' + paper.slug}
    >
      <time className="publication-year">{paper.year}</time>
      <div className="publication-row-body">
        <p className="paper-meta venue-name">
          {paper.venue}
          {paper.slug === 'sasbo' && (
            <span className="presentation-type"> · <Localized en="Oral" zh="口头报告" /></span>
          )}
        </p>
        <h2 lang="en">
          <TransitionLink href={href}>
            <PaperTitle>{paper.title}</PaperTitle>
          </TransitionLink>
        </h2>
        <p className="authors" lang="en">
          {paper.authors.map((name, index) => (
            <span key={name}>
              {index > 0 ? ', ' : ''}
              {name === site.name ? <strong>{name}</strong> : name}
            </span>
          ))}
        </p>
        <p className="paper-summary publication-synopsis">
          <Localized en={paper.summary} zh={paper.summaryZh ?? paper.summary} />
        </p>
        <div className="publication-row-actions">
          <button
            type="button"
            className="pub-btn pub-btn--sm pub-btn--secondary publication-abstract-toggle"
            aria-expanded={showAbstract}
            aria-controls={`abstract-${paper.slug}`}
            onClick={() => setShowAbstract(prev => !prev)}
          >
            <ChevronDown
              size={13.5}
              aria-hidden="true"
              className="publication-abstract-chevron"
              data-open={showAbstract || undefined}
            />
            <span>
              <Localized
                en={showAbstract ? 'Hide abstract' : 'Abstract'}
                zh={showAbstract ? '收起摘要' : '展开摘要'}
              />
            </span>
          </button>
          <a
            href={asset(paper.paper)}
            target="_blank"
            rel="noreferrer"
            className="pub-btn pub-btn--sm pub-btn--secondary"
          >
            <PdfIcon size={13.5} aria-hidden="true" />
            <span>PDF</span>
          </a>
          {paper.code && (
            <a
              href={paper.code}
              target="_blank"
              rel="noreferrer"
              className="pub-btn pub-btn--sm pub-btn--ghost anim-icon-host"
            >
              <GitHubIcon size={13.5} aria-hidden="true" />
              <span><Localized en="Code" zh="代码" /></span>
              <ExternalArrowIcon size={12} />
            </a>
          )}
          <CitationPopover paper={paper} compact />
          {paper.publisher && (
            <a
              href={paper.publisher}
              target="_blank"
              rel="noreferrer"
              className="pub-btn pub-btn--sm pub-btn--ghost anim-icon-host"
            >
              <DoiIcon size={13} aria-hidden="true" />
              <span>DOI</span>
              <ExternalArrowIcon size={12} />
            </a>
          )}
        </div>
        <div
          id={`abstract-${paper.slug}`}
          className="publication-abstract-disclosure"
          data-open={showAbstract ? '' : undefined}
          inert={!showAbstract}
          aria-hidden={!showAbstract || undefined}
        >
          <div className="publication-abstract-disclosure-inner">
            <p className="publication-row-abstract" lang="en">{paper.abstract}</p>
          </div>
        </div>
      </div>
      {proof && (
        <figure className="publication-row-plate">
          <div className="publication-row-media" data-fit={proof.fit}>
            <TransitionLink
              href={href}
              className="publication-row-media-link"
              tabIndex={-1}
              aria-hidden="true"
            >
              <img
                src={asset(proof.file)}
                alt=""
                data-slug={paper.slug}
                data-shown="true"
                decoding="async"
              />
            </TransitionLink>
          </div>
          <figcaption className="publication-row-caption">
            <Localized en={proof.en} zh={proof.zh} />
          </figcaption>
        </figure>
      )}
    </article>
  );
}

export function ResearchIndex() {
  const { language } = useLanguage();
  const [topic, setTopic] = useState('All');
  const [query, setQuery] = useState('');
  const [view, setView] = useState('list');
  const [ready, setReady] = useState(false);
  const collectionRef = useRef<HTMLDivElement>(null);
  const captureMotion = useFluidListMotion(collectionRef, [topic, view, query], view);

  useLayoutEffect(() => {
    const read = () => {
      const params = new URLSearchParams(location.search);
      let pref: string | null = null;
      try { pref = localStorage.getItem('publication-view'); } catch {}
      const nextTopic = params.get('topic') ?? 'All';
      setTopic(validTopics.has(nextTopic) ? nextTopic : 'All');
      setQuery(params.get('q') ?? '');
      const nextView = (params.get('view') ?? pref) === 'grid' ? 'grid' : 'list';
      setView(nextView);
      setReady(true);
    };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);

  function update(key: string, value: string) {
    captureMotion();
    const url = new URL(location.href);
    if (value && !(key === 'topic' && value === 'All')) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    history.replaceState(history.state, '', url);
    if (key === 'q') setQuery(value);
    if (key === 'topic') setTopic(value);
    if (key === 'view') {
      setView(value);
      try { localStorage.setItem('publication-view', value); } catch {}
    }
  }

  const topics = topicDefs.map(({ value, en, zh }) => ({
    value,
    label: <Localized en={en} zh={zh} />,
  }));

  const found = papers.filter(
    p =>
      (topic === 'All' || p.topic === topic) &&
      matchesSearch(p.title, paperSearchKeywords(p), query),
  );
  const searchLabel = language === 'en' ? 'Search research' : '搜索论文';

  return (
    <>
      <div className="filter-toolbar research-directory-toolbar">
        <FilterTabs
          value={topic}
          onChange={value => update('topic', value)}
          label={language === 'en' ? 'Filter research' : '筛选论文'}
          options={topics}
        />
        <div className="filter-controls">
          <DirectorySearch label={searchLabel} value={query} onChange={value => update('q', value)} />
          <FilterTabs
            value={view}
            onChange={value => update('view', value)}
            label={language === 'en' ? 'Research display' : '显示方式'}
            options={displays}
          />
        </div>
      </div>

      <div ref={collectionRef} className={view === 'list' && found.length ? 'publication-ledger' : undefined} data-research-ready={ready}>
        {view === 'grid' ? (
          <div className="research-grid index-grid">
            {found.map(p => {
              const featuredSpan = p.slug === 'tide';
              return (
                <div
                  key={p.slug}
                  data-flip-id={p.slug}
                  className={featuredSpan ? 'research-grid-item--featured' : undefined}
                >
                  <ResearchCard paper={p} />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="publication-list">
            <AnimatedBackground
              enableHover
              className="publication-row-highlight"
              transition={{ type: 'spring', bounce: 0, duration: 0.22 }}
            >
              {found.map(p => (
                <div
                  key={p.slug}
                  data-id={p.slug}
                  data-flip-id={p.slug}
                  className="publication-list-item"
                >
                  <PublicationRow paper={p} />
                </div>
              ))}
            </AnimatedBackground>
          </div>
        )}
      </div>

      {!found.length && (
        <div className="empty-state">
          <h2><Localized en="No matching publications" zh="未找到匹配论文" /></h2>
          <p>
            <Localized
              en="Try searching by venue (NeurIPS, PAKDD, IJCNN), year, or clear filters."
              zh="试试按会议（NeurIPS、PAKDD、IJCNN）、年份搜索，或清除筛选。"
            />
          </p>
          <Button variant="outline" shape="soft" size="sm" onClick={() => { update('q', ''); update('topic', 'All'); }}>
            <Localized en="Clear filters" zh="清除筛选" />
          </Button>
        </div>
      )}
    </>
  );
}
