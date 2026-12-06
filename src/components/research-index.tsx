'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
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
import { PublicationPreview, previewMedia } from './publication-preview';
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
  { value: 'grid', label: <><LayoutGrid size={16} aria-hidden="true" /><span><Localized en="Grid" zh="网格" /></span></> },
  { value: 'list', label: <><List size={17} aria-hidden="true" /><span><Localized en="List" zh="列表" /></span></> },
];

function PublicationRow({ paper }: { paper: Paper }) {
  const href = '/research/' + paper.slug + '/';
  const [showAbstract, setShowAbstract] = useState(false);

  return (
    <article className="publication-row" data-paper={paper.slug} data-testid={'research-row-' + paper.slug}>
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
              style={{ transform: showAbstract ? 'rotate(180deg)' : undefined }}
            />
            <Localized en={showAbstract ? 'Hide abstract' : 'Abstract'} zh={showAbstract ? '收起摘要' : '展开摘要'} />
          </button>
          <a href={asset(paper.paper)} target="_blank" rel="noreferrer" className="publication-row-link">
            <PdfIcon size={13} />
            <span>PDF</span>
          </a>
          {paper.code && <a href={paper.code} target="_blank" rel="noreferrer" className="publication-row-link anim-icon-host">Code<ExternalArrowIcon size={11} /></a>}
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
  const [view, setView] = useState('list');
  const [ready, setReady] = useState(false);
  const [composition, setComposition] = useState('publications');
  const [preview, setPreview] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const pending = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  function cancelPending() { clearTimeout(pending.current); }
  function choosePreview(slug: string, fromKeyboard = false) {
    if (!window.matchMedia(previewMedia).matches) return;
    cancelPending();
    const activate = () => { setDismissed(false); setPreview(slug); };
    if (preview || fromKeyboard) activate();
    else pending.current = setTimeout(activate, 96);
  }
  useLayoutEffect(() => {
    let first = true;
    const read = () => {
      const params = new URLSearchParams(location.search);
      let pref: string | null = null;
      try { pref = localStorage.getItem('publication-view'); } catch {}
      const topic = params.get('topic') ?? 'All';
      setTopic(validTopics.has(topic) ? topic : 'All');
      setQuery(params.get('q') ?? '');
      const view = (params.get('view') ?? pref) === 'grid' ? 'grid' : 'list';
      setView(view);
      // Restore the actual preview before focus returns to its row.
      const entry = history.state?.publicationEntry;
      if (entry?.url === location.pathname + location.search + location.hash && entry.linkIndex != null) {
        setPreview(entry.slug);
      }
      if (first && (view !== 'list' || topic !== 'All' || params.get('q'))) setComposition('restored-publications');
      first = false;
      setReady(true);
    };
    read();
    window.addEventListener('popstate', read);
    return () => { window.removeEventListener('popstate', read); cancelPending(); };
  }, []);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { cancelPending(); setDismissed(true); setPreview(null); }
    };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, []);
  function update(key: string, value: string) {
    const url = new URL(location.href);
    if (value && !(key === 'topic' && value === 'All')) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    history.replaceState(history.state, '', url);
    setPreview(null);
    setDismissed(false);
    cancelPending();
    if (key === 'q') setQuery(value);
    if (key === 'topic') setTopic(value);
    if (key === 'view') {
      setView(value);
      try { localStorage.setItem('publication-view', value); } catch {}
    }
  }

  const topics = topicDefs.map(({value, en, zh}) => ({
    value, label: <Localized en={en} zh={zh} />,
  }));

  const found = papers.filter(
    p =>
      (topic === 'All' || p.topic === topic) &&
      matchesSearch(p.title, paperSearchKeywords(p), query),
  );
  const searchLabel = language === 'en' ? 'Search research' : '搜索论文';

  return (
    <>
      <div className="filter-toolbar">
        <FilterTabs
          value={topic}
          onChange={value => update('topic', value)}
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
              onChange={e => update('q', e.target.value)}
            />
          </label>
          <FilterTabs
            value={view}
            onChange={value => update('view', value)}
            label={language === 'en' ? 'Research display' : '显示方式'}
            options={displays}
          />
        </div>
      </div>
      <div className={view === 'list' && found.length ? 'publication-spread' : undefined} data-research-ready={ready}
        onPointerLeave={() => { cancelPending(); setPreview(null); }}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) { cancelPending(); setPreview(null); } }}>
      {/* Restoring a URL or saved preference is the initial composition. A separate
          projection group keeps the server fallback out of the first layout transition. */}
      <LayoutGroup key={composition} id={composition}>
        <motion.div layout={!reduced} className={view === 'grid' ? 'research-grid index-grid' : 'publication-list'}>
          <AnimatePresence initial={false} mode="popLayout">
            {found.map(p => {
              const featuredSpan = view === 'grid' && p.slug === 'tide';
              return (
                <motion.div
                  layout={reduced ? false : 'position'}
                  key={p.slug}
                  onPointerEnter={event => { if (view === 'list' && event.pointerType === 'mouse') choosePreview(p.slug); }}
                  onFocusCapture={() => { if (view === 'list') choosePreview(p.slug, true); }}
                  className={featuredSpan ? 'research-grid-item--featured' : undefined}
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduced ? undefined : { opacity: 0 }}
                  transition={{ duration: reduced ? 0 : motionTokens.exit, ease: motionTokens.ease }}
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
      {view === 'list' && found.length > 0 && <PublicationPreview slug={found.find(p => p.slug === preview)?.slug ?? found[0].slug} hidden={dismissed} />}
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
          <Button variant="outline" onClick={() => { update('q', ''); update('topic', 'All'); }}>
            <Localized en="Clear filters" zh="清除筛选" />
          </Button>
        </div>
      )}
    </>
  );
}
