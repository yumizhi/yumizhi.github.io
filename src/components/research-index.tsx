'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, LayoutGrid, List, Search } from 'lucide-react';
import { papers, site, type Paper } from '@/lib/content';
import { matchesSearch, paperSearchKeywords } from '@/lib/search';
import { motionTokens } from '@/lib/motion';
import { asset } from '@/lib/paths';
import { CitationPopover } from './citation-popover';
import { DoiIcon, PdfIcon } from './icons/academic-icons';
import { ExternalArrowIcon } from './icons/animated-icons';
import { FilterTabs } from './filter-tabs';
import { Localized, useLanguage } from './language';
import { TransitionLink } from './providers';
import { ResearchCard } from './research-card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import './research-directory.css';

const topicDefs = [
  { value: 'All', en: 'All', zh: '全部' },
  { value: 'Watermarking', en: 'Watermarking', zh: '图像水印' },
  { value: 'Adversarial learning', en: 'Adversarial learning', zh: '对抗学习' },
] as const;

const validTopics = new Set<string>(topicDefs.map(t => t.value));

const displays = [
  { value: 'grid', label: <><LayoutGrid size={16} aria-hidden="true" /><span className="sr-only"><Localized en="Grid view" zh="网格视图" /></span></> },
  { value: 'list', label: <><List size={17} aria-hidden="true" /><span className="sr-only"><Localized en="List view" zh="列表视图" /></span></> },
];

function PublicationRow({ paper }: { paper: Paper }) {
  const href = '/research/' + paper.slug + '/';
  const [showAbstract, setShowAbstract] = useState(false);

  return (
    <article className="publication-row">
      <time className="publication-year">{paper.year}</time>
      <div>
        <motion.p layoutId={'meta-' + paper.slug} className="paper-meta venue-name">
          {paper.venue}{paper.slug === 'sasbo' && <> · <Localized en="Oral" zh="口头报告" /></>}
        </motion.p>
        <motion.h2 layoutId={'title-' + paper.slug}>
          <TransitionLink href={href}>{paper.title}</TransitionLink>
        </motion.h2>
        <motion.p layoutId={'authors-' + paper.slug} className="authors" lang="en">
          {paper.authors.map((name, index) => (
            <span key={name}>{index > 0 ? ', ' : ''}{name === site.name ? <strong>{name}</strong> : name}</span>
          ))}
        </motion.p>
        <p className="paper-summary publication-synopsis">
          <Localized en={paper.summary} zh={paper.summaryZh ?? paper.summary} />
        </p>
        <div className="publication-row-actions">
          <button
            type="button"
            className="publication-row-link"
            aria-expanded={showAbstract}
            onClick={() => setShowAbstract(prev => !prev)}
          >
            <ChevronDown
              size={13}
              aria-hidden="true"
              style={{ transform: showAbstract ? 'rotate(180deg)' : undefined, transition: 'transform 160ms ease' }}
            />
            <Localized en={showAbstract ? 'Hide abstract' : 'Abstract'} zh={showAbstract ? '收起摘要' : '展开摘要'} />
          </button>
          <a href={asset(paper.paper)} target="_blank" rel="noreferrer" className="publication-row-link">
            <PdfIcon size={13} />
            <span>PDF</span>
          </a>
          <CitationPopover paper={paper} compact />
          {paper.publisher && (
            <a href={paper.publisher} target="_blank" rel="noreferrer" className="publication-row-link anim-icon-host">
              <DoiIcon size={13} />
              <span>DOI</span>
              <ExternalArrowIcon size={11} />
            </a>
          )}
        </div>
        {showAbstract && (
          <p className="publication-row-abstract" lang="en">{paper.abstract}</p>
        )}
      </div>
    </article>
  );
}

export function ResearchIndex() {
  const { language } = useLanguage();
  const reduced = useReducedMotion();
  const [topic, setTopic] = useState('All');
  const [query, setQuery] = useState('');
  const [view, setView] = useState('grid');

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get('topic');
    if (param && validTopics.has(param)) {
      setTopic(param);
    }
  }, []);

  const topics = topicDefs.map(item => {
    const count = item.value === 'All' ? papers.length : papers.filter(p => p.topic === item.value).length;
    return {
      value: item.value,
      label: (
        <>
          <Localized en={item.en} zh={item.zh} />
          <span className="filter-count" aria-hidden="true">{count}</span>
        </>
      ),
    };
  });

  const found = papers.filter(
    p =>
      (topic === 'All' || p.topic === topic) &&
      matchesSearch(p.title, paperSearchKeywords(p), query),
  );
  const searchLabel = language === 'en' ? 'Search research' : '搜索论文';
  const firstAuthorCount = papers.filter(p => p.authors[0] === site.name).length;

  return (
    <>
      <div className="research-summary-strip" aria-label={language === 'zh' ? '研究概览' : 'Publication summary'}>
        <span>
          <strong>{papers.length}</strong>{' '}
          <Localized en="Publications" zh="篇论文" />
        </span>
        <span className="research-summary-dot" aria-hidden="true">·</span>
        <span>
          <strong>{firstAuthorCount}</strong>{' '}
          <Localized en="First-Author" zh="篇第一作者" />
        </span>
        <span className="research-summary-dot" aria-hidden="true">·</span>
        <span>NeurIPS · PAKDD Oral · IJCNN</span>
      </div>
      <div className="filter-toolbar">
        <FilterTabs
          value={topic}
          onChange={setTopic}
          label={language === 'en' ? 'Filter research' : '筛选论文'}
          options={topics}
        />
        <div className="filter-controls">
          <label className="search-field">
            <Search size={16} />
            <Input
              aria-label={searchLabel}
              placeholder={searchLabel}
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </label>
          <FilterTabs
            value={view}
            onChange={setView}
            label={language === 'en' ? 'Research display' : '显示方式'}
            options={displays}
          />
        </div>
      </div>
      <p className="result-count" role="status">
        <Localized
          en={found.length + (found.length === 1 ? ' publication' : ' publications')}
          zh={found.length + ' 篇论文'}
        />
      </p>
      <LayoutGroup>
        <motion.div layout={!reduced} className={view === 'grid' ? 'research-grid index-grid' : 'publication-list'}>
          <AnimatePresence initial={false} mode="popLayout">
            {found.map(p => {
              const featuredSpan = view === 'grid' && p.slug === 'tide';
              return (
                <motion.div
                  layout={reduced ? false : 'position'}
                  key={p.slug}
                  className={featuredSpan ? 'research-grid-item--featured' : undefined}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.2, ease: motionTokens.ease }}
                >
                  {view === 'grid' ? (
                    <ResearchCard paper={p} sharedLayout />
                  ) : (
                    <PublicationRow paper={p} />
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </LayoutGroup>
      {!found.length && (
        <div className="empty-state">
          <h2><Localized en="No matching publications" zh="未找到匹配论文" /></h2>
          <p>
            <Localized
              en="Try searching by venue (NeurIPS, PAKDD, IJCNN), year, or clear filters."
              zh="试试按会议（NeurIPS、PAKDD、IJCNN）、年份搜索，或清除筛选。"
            />
          </p>
          <Button variant="outline" onClick={() => { setQuery(''); setTopic('All'); }}>
            <Localized en="Clear filters" zh="清除筛选" />
          </Button>
        </div>
      )}
    </>
  );
}
