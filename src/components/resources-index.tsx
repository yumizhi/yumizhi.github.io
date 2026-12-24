'use client';

import { Suspense, useEffect, useRef, useState, type MouseEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { ChevronDown, Eye, Link2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { DirectorySearch } from './directory-search';
import { resources, type Resource } from '@/lib/content';
import { confirmCopy } from '@/lib/copy-feedback';
import { useFluidListMotion } from '@/lib/use-fluid-list';
import { absoluteURL, asset } from '@/lib/paths';
import { useMaterial } from './liquid-glass/use-material';
import { FilterTabs } from './filter-tabs';
import { DownloadAnimatedIcon } from './icons/animated-icons';
import { Localized, useLanguage } from './language';
import { PDFViewer } from './pdf-viewer';
import { AnimatedBackground } from './ui/motion-primitives/animated-background';
import './icons/icons.css';
import './resources-shelf.css';

const resourceTypes = [
  { value: 'All', en: 'All', zh: '全部' },
  { value: 'Paper', en: 'Papers', zh: '论文' },
  { value: 'CV', en: 'CV', zh: '简历' },
  { value: 'Slides', en: 'Slides', zh: '幻灯片' },
  { value: 'Poster', en: 'Posters', zh: '海报' },
].map(type => ({
  ...type,
  count: resources.filter(resource => type.value === 'All' || resource.type === type.value).length,
}));

function RequestedFile({ onSelect }: { onSelect: (resource: Resource | null) => void }) {
  const id = useSearchParams().get('file');
  useEffect(() => {
    onSelect(resources.find(resource => resource.id === id) ?? null);
  }, [id, onSelect]);
  return null;
}

export function ResourcesIndex() {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const kit = useMaterial();
  const [compactViewport, setCompactViewport] = useState(false);
  useEffect(() => {
    const media = matchMedia('(max-width:37rem)');
    const update = () => setCompactViewport(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const compact = compactViewport ? kit : null;
  const [type, setType] = useState('All');
  const [q, setQ] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  const captureListMotion = useFluidListMotion(listRef, [type, q]);
  const changeType = (next: string) => { captureListMotion(); setType(next); };
  const changeQuery = (next: string) => { captureListMotion(); setQ(next); };
  const opener = useRef<HTMLButtonElement>(null);
  const searchField = useRef<HTMLInputElement>(null);
  const emptyCategories = useRef<HTMLDetailsElement>(null);
  const [selected, setSelected] = useState<Resource | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const found = resources.filter(
    r =>
      (type === 'All' || r.type === type) &&
      `${r.title} ${r.description} ${r.type} ${r.titleZh ?? ''} ${r.descriptionZh ?? ''}`.toLowerCase().includes(q.trim().toLowerCase()),
  );

  function openPreview(resource: Resource, button: HTMLButtonElement) {
    opener.current = button;
    setSelected(resource);
  }

  async function copyLink(r: Resource, origin: HTMLButtonElement) {
    const title = zh ? r.titleZh ?? r.title : r.title;
    try {
      await navigator.clipboard.writeText(absoluteURL(r.file));
      setCopiedId(r.id);
      confirmCopy(origin);
      toast.success(zh ? `已复制 ${title} 链接` : `Copied link to ${r.title}`);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopiedId(prev => (prev === r.id ? null : prev)), 1800);
    } catch {
      toast.error(zh ? '无法访问剪贴板' : 'Clipboard unavailable.');
    }
  }

  return (
    <>
      <Suspense><RequestedFile onSelect={setSelected} /></Suspense>
      <div className="filter-toolbar">
        <div className="resource-filters">
          <FilterTabs
            value={type}
            onChange={changeType}
            label={zh ? '资料类型' : 'Resource types'}
            options={resourceTypes.filter(category => category.count > 0).map(({ value, en, zh }) => ({
              value,
              label: <Localized en={en} zh={zh} />,
            }))}
          />
          {compact && kit ? (
            <kit.GlassSelect surface="hybrid" className="resource-select"
              label={zh ? '资料类型' : 'Resource type'} placeholder={zh ? '全部类别' : 'All categories'}
              value={type} onValueChange={value => changeType(value ?? 'All')}
              options={resourceTypes.map(item => ({
                value:item.value, label:zh ? item.zh + '（' + item.count + '）' : item.en + ' (' + item.count + ')',
              }))} />
          ) : resourceTypes.some(category => category.count === 0) && (
            <details ref={emptyCategories} className="resource-category-disclosure">
              <summary>
                <Localized en="All categories" zh="全部类别" />
                <ChevronDown size={14} aria-hidden="true" />
              </summary>
              <div className="resource-category-options">
                {resourceTypes.map(category => (
                  <button
                    key={category.value}
                    type="button"
                    aria-pressed={category.value === type}
                    onClick={() => {
                      changeType(category.value);
                      const disclosure = emptyCategories.current;
                      if (disclosure) {
                        disclosure.open = false;
                        disclosure.querySelector('summary')?.focus();
                      }
                    }}
                  >
                    <Localized en={`${category.en} (${category.count})`} zh={`${category.zh}（${category.count}）`} />
                  </button>
                ))}
              </div>
            </details>
          )}
        </div>
        <DirectorySearch ref={searchField} label={zh ? '搜索资料' : 'Search resources'}
          placeholder={compact && !zh ? 'Search' : undefined} value={q} onChange={changeQuery}/>
      </div>
      <p className="result-count" role="status">
        <Localized en={`${found.length} ${found.length === 1 ? 'file' : 'files'} · PDF`} zh={`${found.length} 份文档 · PDF`} />
      </p>
      {found.length > 0 ? (
        <div ref={listRef} className="resources-list relative isolate">
          <AnimatedBackground
            enableHover
            className="rounded-xl bg-[color-mix(in_srgb,var(--bg-surface)_80%,transparent)] dark:bg-[color-mix(in_srgb,var(--bg-surface)_88%,transparent)] inset-x-0 sm:-inset-x-3.5 inset-y-1"
            transition={{ type: 'spring', bounce: 0, duration: 0.22 }}
          >
            {found.map(r => {
              const title = zh ? r.titleZh ?? r.title : r.title;
              const copied = copiedId === r.id;
              const copyLabel = zh ? copied ? '已复制' : '复制链接' : copied ? 'Copied' : 'Copy link';
              const preview = {
                onClick: (event: MouseEvent<HTMLButtonElement>) => openPreview(r, event.currentTarget),
                'aria-label': zh ? `预览 ${title}` : `Preview ${title}`,
              };
              const copy = {
                onClick: (event: MouseEvent<HTMLButtonElement>) => copyLink(r, event.currentTarget),
                'aria-label': zh ? `${copyLabel}：${title}` : `${copyLabel} · ${title}`,
              };
              const download = { href: asset(r.file), download: true, 'aria-label': zh ? `下载 ${title}` : `Download ${title}` };
              return (
                <article key={r.id} data-id={r.id} data-flip-id={r.id} className="resource-row relative">
                  <button
                    type="button"
                    className="resource-thumb-btn paper-plate z-[1]"
                    onClick={event => openPreview(r, event.currentTarget)}
                    aria-label={zh ? `查看 ${title} 首页缩略图` : `Open first-page preview of ${title}`}
                  >
                    <img src={asset(r.preview)} width={52} height={68} alt="" loading="lazy" />
                  </button>
                  <div className="relative z-[1]">
                    <h2>{title}</h2>
                    <p>{zh ? r.descriptionZh ?? r.description : r.description}</p>
                  </div>
                  <span className="resource-type relative z-[1]">{zh ? resourceTypes.find(type => type.value === r.type)?.zh : r.type} · {r.year}<br />{r.size}</span>
                  <div className="resource-actions relative z-[1]">
                    <Button variant="outline" size="sm" {...preview}>
                      <Eye size={15} /> <Localized en="Preview" zh="预览" />
                    </Button>
                    <Button variant="ghost" size="sm" {...copy}>
                      <span
                        className="anim-copy-wrap"
                        data-copied={copied || undefined}
                        style={{ width: 14, height: 14 }}
                        aria-hidden="true"
                      >
                        <span className="anim-copy-glyph" data-copied={copied || undefined}>
                          <Link2 size={14} className="size-3.5" aria-hidden="true" />
                        </span>
                        <span className="anim-check-glyph" data-copied={copied || undefined}>
                          <svg
                            width={14}
                            height={14}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.1"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="size-3.5"
                          >
                            <path className="anim-check-path" d="M20 6 9.5 17 4.5 12" />
                          </svg>
                        </span>
                      </span>
                      <Localized
                        en={
                          <span className="copy-label-stack">
                            <span className="copy-label-sizer" aria-hidden="true">Copy link</span>
                            <span className="copy-label-sizer" aria-hidden="true">Copied</span>
                            <span>{copied ? 'Copied' : 'Copy link'}</span>
                          </span>
                        }
                        zh={
                          <span className="copy-label-stack">
                            <span className="copy-label-sizer" aria-hidden="true">复制链接</span>
                            <span className="copy-label-sizer" aria-hidden="true">已复制</span>
                            <span>{copied ? '已复制' : '复制链接'}</span>
                          </span>
                        }
                      />
                    </Button>
                    <Button asChild variant="ghost" size="sm" className="anim-icon-host">
                      <a {...download}>
                        <DownloadAnimatedIcon size={15} />
                        <span className="download-label"><Localized en="Download" zh="下载" /></span>
                      </a>
                    </Button>
                  </div>
                </article>
              );
            })}
          </AnimatedBackground>
        </div>
      ) : (
        <div className="empty-state">
          <h2>
            <Localized
              en={q ? 'No matching files' : `No ${type === 'Slides' ? 'slides' : `${type.toLowerCase()}s`} published yet`}
              zh={q ? '未找到匹配文档' : '暂无相关资料'}
            />
          </h2>
          <p>
            <Localized
              en={q ? 'Try another title or clear the filters.' : 'New resources will appear here when they are available.'}
              zh={q ? '试试其他标题，或清除筛选。' : '相关资料发布后会显示在这里。'}
            />
          </p>
          <Button variant="outline" onClick={() => { setQ(''); setType('All'); }}>
            <Localized en="Show all resources" zh="显示全部资料" />
          </Button>
        </div>
      )}
      <PDFViewer
        opener={opener}
        fallbackFocus={searchField}
        resource={selected && zh ? { ...selected, title: selected.titleZh ?? selected.title } : selected}
        items={found}
        onSelect={setSelected}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
