'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ChevronDown, Eye, Link2, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { resources, type Resource } from '@/lib/content';
import { absoluteURL, asset } from '@/lib/paths';
import { FilterTabs } from './filter-tabs';
import { CopyCheckIcon, DownloadAnimatedIcon } from './icons/animated-icons';
import { Localized, useLanguage } from './language';
import { PDFViewer } from './pdf-viewer';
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
  const [type, setType] = useState('All');
  const [q, setQ] = useState('');
  const opener = useRef<HTMLButtonElement>(null);
  const searchField = useRef<HTMLInputElement>(null);
  const emptyCategories = useRef<HTMLDetailsElement>(null);
  const [selected, setSelected] = useState<Resource | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const found = resources.filter(
    r =>
      (type === 'All' || r.type === type) &&
      `${r.title} ${r.description} ${r.type} ${r.titleZh ?? ''} ${r.descriptionZh ?? ''}`.toLowerCase().includes(q.trim().toLowerCase()),
  );

  function openPreview(resource: Resource, button: HTMLButtonElement) {
    opener.current = button;
    setSelected(resource);
  }

  async function copyLink(r: Resource) {
    const title = zh ? r.titleZh ?? r.title : r.title;
    try {
      await navigator.clipboard.writeText(absoluteURL(r.file));
      setCopiedId(r.id);
      toast.success(zh ? `已复制 ${title} 链接` : `Copied link to ${r.title}`);
      window.setTimeout(() => setCopiedId(prev => (prev === r.id ? null : prev)), 1800);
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
            onChange={setType}
            label={zh ? '资料类型' : 'Resource types'}
            options={resourceTypes.filter(category => category.count > 0).map(({ value, en, zh }) => ({
              value,
              label: <Localized en={en} zh={zh} />,
            }))}
          />
          {resourceTypes.some(category => category.count === 0) && (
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
                      setType(category.value);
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
        <label className="search-field">
          <Search size={16} />
          <Input
            ref={searchField}
            aria-label={zh ? '搜索资料' : 'Search resources'}
            placeholder={zh ? '搜索资料' : 'Search resources'}
            value={q}
            onChange={e => setQ(e.target.value)}
          />
        </label>
      </div>
      <p className="result-count" role="status">
        <Localized en={`${found.length} ${found.length === 1 ? 'file' : 'files'} · PDF`} zh={`${found.length} 份文档 · PDF`} />
      </p>
      {found.length > 0 ? (
        <div className="resources-list">
          {found.map(r => {
            const title = zh ? r.titleZh ?? r.title : r.title;
            const copied = copiedId === r.id;
            const copyLabel = zh ? copied ? '已复制' : '复制链接' : copied ? 'Copied' : 'Copy link';
            return (
              <article key={r.id} className="resource-row">
                <button
                  type="button"
                  className="resource-thumb-btn paper-plate"
                  onClick={event => openPreview(r, event.currentTarget)}
                  aria-label={zh ? `查看 ${title} 首页缩略图` : `Open first-page preview of ${title}`}
                >
                  <img src={asset(r.preview)} width={52} height={68} alt="" loading="lazy" />
                </button>
                <div>
                  <h2>{title}</h2>
                  <p>{zh ? r.descriptionZh ?? r.description : r.description}</p>
                </div>
                <span className="resource-type">{zh ? resourceTypes.find(type => type.value === r.type)?.zh : r.type} · {r.year}<br />{r.size}</span>
                <div className="resource-actions">
                  <Button variant="outline" size="sm" onClick={event => openPreview(r, event.currentTarget)} aria-label={zh ? `预览 ${title}` : `Preview ${title}`}>
                    <Eye size={15} /> <Localized en="Preview" zh="预览" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyLink(r)}
                    aria-label={zh ? `${copyLabel}：${title}` : `${copyLabel} · ${title}`}
                  >
                    {copied ? <CopyCheckIcon copied size={14} /> : <Link2 size={14} aria-hidden="true" />}
                    {copyLabel}
                  </Button>
                  <Button asChild variant="ghost" size="sm" className="anim-icon-host">
                    <a href={asset(r.file)} download aria-label={zh ? `下载 ${title}` : `Download ${title}`}>
                      <DownloadAnimatedIcon size={15} />
                      <span className="download-label"><Localized en="Download" zh="下载" /></span>
                    </a>
                  </Button>
                </div>
              </article>
            );
          })}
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
