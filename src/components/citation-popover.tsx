'use client';

import { cardOptics } from './reading-glass';

import { useId, useLayoutEffect, useRef, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { Popover } from '@base-ui/react/popover';
import { motion, useReducedMotion } from 'motion/react';
import { toast } from 'sonner';
import type { Paper } from '@/lib/content';
import { downloadPaperBibtex, formatPaperCitation, type CitationFormat } from '@/lib/citations';
import { BibtexIcon } from './icons/academic-icons';
import { CopyCheckIcon, DownloadAnimatedIcon } from './icons/animated-icons';
import { Localized, useLanguage } from './language';
import { Button } from './ui/coss/button';
import { useMaterial } from './liquid-glass/use-material';
import './citation-popover.css';

const formats: { id: CitationFormat; label: string }[] = [
  { id: 'bibtex', label: 'BibTeX' },
  { id: 'apa', label: 'APA' },
  { id: 'gbt', label: 'GB/T 7714' },
];

function CitationFormats({ zh, format }: { zh: boolean; format: CitationFormat }) {
  const kit=useMaterial();
  const pillId = useId();
  const reducedMotion = useReducedMotion();

  return (
    <Tabs.List data-glass-host={kit ? "" : undefined} className="citation-format-tabs" aria-label={zh ? '引用格式' : 'Citation format'}>
      {kit && <kit.GlassLens value={format}/>}
      {formats.map(item => (
        <Tabs.Trigger key={item.id} value={item.id} className="citation-format-tab">
          {item.id === format && (kit ? <span aria-hidden="true" data-glass-highlight="" className="citation-format-pill"/> :
            <motion.span
              aria-hidden="true"
              className="citation-format-pill"
              layoutId={reducedMotion ? undefined : pillId}
              transition={{ type: 'spring', stiffness: 420, damping: 36 }}
            />
          )}
          <span className="citation-format-label">{item.label}</span>
        </Tabs.Trigger>
      ))}
    </Tabs.List>
  );
}

function CitationText({ paper, format, className }: { paper: Paper; format: CitationFormat; className: string }) {
  const stack = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();

  useLayoutEffect(() => {
    const content = stack.current;
    if (!content) return;

    const measure = () => setHeight(content.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="citation-code-frame" style={{ height }}>
      <div className="citation-code-stack" ref={stack}>
        {formats.map(({ id }) => (
          <Tabs.Content
            key={id}
            value={id}
            forceMount
            className="citation-tab-panel"
            inert={id !== format}
            aria-hidden={id !== format}
          >
            <pre className={className}><code>{formatPaperCitation(paper, id)}</code></pre>
          </Tabs.Content>
        ))}
      </div>
    </div>
  );
}

export function CitationPopover({
  paper,
  compact = false,
}: {
  paper: Paper;
  compact?: boolean;
}) {
  const kit=useMaterial();
  const { language } = useLanguage();
  const zh = language === 'zh';
  const [format, setFormat] = useState<CitationFormat>('bibtex');
  const [copied, setCopied] = useState(false);

  const text = formatPaperCitation(paper, format);
  function selectFormat(value: string) {
    setFormat(value as CitationFormat);
    setCopied(false);
  }
  const activeLabel = formats.find(item => item.id === format)?.label ?? 'BibTeX';

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success(zh ? `已复制 ${paper.shortTitle} 的 ${activeLabel} 引用` : `Copied ${activeLabel} citation for ${paper.shortTitle}`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error(zh ? '无法访问剪贴板，请手动选中复制' : 'Clipboard unavailable. Select the text to copy.');
    }
  }

  function handleDownload() {
    downloadPaperBibtex(paper);
    toast.success(zh ? `已下载 ${paper.slug}-${paper.year}.bib` : `Downloaded ${paper.slug}-${paper.year}.bib`);
  }

  return (
    <Popover.Root>
      <Popover.Trigger
        render={
          <Button
            variant="ghost"
            size="sm"
            className={compact ? 'citation-row-trigger' : 'publication-action publication-file citation-trigger'}
            aria-label={zh ? `引用 ${paper.shortTitle}` : `Cite ${paper.shortTitle}`}
          />
        }
      >
        <BibtexIcon size={14} />
        <Localized en="Cite" zh="引用" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" align="start" sideOffset={8} collisionPadding={12} className="citation-positioner">
          <Popover.Popup className={kit ? 'citation-popup citation-card' : 'citation-popup reader-glass'}
            render={kit ? <kit.GlassCard tint={.78} blur={5} optics={cardOptics} className="rounded-[28px]" /> : undefined}>
            <Popover.Title className="sr-only">
              {zh ? `${paper.shortTitle} 引用格式` : `Cite ${paper.shortTitle}`}
            </Popover.Title>
            <Tabs.Root value={format} onValueChange={selectFormat}>
            <div className="citation-popup-bar">
              <CitationFormats zh={zh} format={format} />
              {kit ? <kit.GlassButtonGroup aria-label={zh ? '引用操作' : 'Citation actions'} size="sm" className="citation-tools bg-neutral-100 dark:bg-neutral-800">
                <kit.GlassButtonGroupItem aria-label={zh ? `下载 ${paper.shortTitle} 的 .bib 文件` : `Download .bib for ${paper.shortTitle}`} onClick={handleDownload}>
                  <DownloadAnimatedIcon size={14} /><span>.bib</span>
                </kit.GlassButtonGroupItem>
                <kit.GlassButtonGroupItem onClick={handleCopy}>
                  <CopyCheckIcon copied={copied} size={14} />
                  <kit.GlassSwap>{copied ? (zh ? '已复制' : 'Copied') : (zh ? '复制 ' : 'Copy ') + activeLabel}</kit.GlassSwap>
                </kit.GlassButtonGroupItem>
              </kit.GlassButtonGroup> : <div className="citation-popup-actions">
                <button
                  type="button"
                  className="citation-mini-btn anim-icon-host"
                  onClick={handleDownload}
                  aria-label={zh ? `下载 ${paper.shortTitle} 的 .bib 文件` : `Download .bib for ${paper.shortTitle}`}
                  title=".bib"
                >
                  <DownloadAnimatedIcon size={14} />
                  <span>.bib</span>
                </button>
                <button
                  type="button"
                  className="citation-mini-btn citation-mini-btn--primary"
                  onClick={handleCopy}
                >
                  <CopyCheckIcon copied={copied} size={13} />
                  <span>{copied ? (zh ? '已复制' : 'Copied') : (zh ? `复制 ${activeLabel}` : `Copy ${activeLabel}`)}</span>
                </button>
              </div>}
            </div>
            <CitationText paper={paper} format={format} className="citation-code" />
            </Tabs.Root>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function CitationBlock({ paper }: { paper: Paper }) {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const [format, setFormat] = useState<CitationFormat>('bibtex');
  const [copied, setCopied] = useState(false);

  const text = formatPaperCitation(paper, format);
  function selectFormat(value: string) {
    setFormat(value as CitationFormat);
    setCopied(false);
  }
  const activeLabel = formats.find(item => item.id === format)?.label ?? 'BibTeX';

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success(zh ? `已复制 ${activeLabel} 引用` : `Copied ${activeLabel} citation`);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(zh ? '无法访问剪贴板，请手动选中复制' : 'Clipboard unavailable. Select the text below to copy.');
    }
  }

  function handleDownload() {
    downloadPaperBibtex(paper);
    toast.success(zh ? `已下载 ${paper.slug}-${paper.year}.bib` : `Downloaded ${paper.slug}-${paper.year}.bib`);
  }

  const copyLabelEn = `Copy ${activeLabel}`;
  const copyLabelZh = `复制 ${activeLabel}`;

  return (
    <Tabs.Root className="citation-block" value={format} onValueChange={selectFormat}>
      <div className="tide-bib-heading">
        <div className="citation-block-title">
          <h2><Localized en="Citation" zh="引用" /></h2>
          <CitationFormats zh={zh} format={format} />
        </div>
        <div className="citation-block-actions">
          <Button variant="ghost" size="sm" className="citation-download-btn anim-icon-host" onClick={handleDownload}>
            <DownloadAnimatedIcon size={14} />
            <span>.bib</span>
          </Button>
          <Button variant="outline" size="sm" onClick={handleCopy}>
            <CopyCheckIcon copied={copied} size={14} />
            {copied ? <Localized en="Copied" zh="已复制" /> : <Localized en={copyLabelEn} zh={copyLabelZh} />}
          </Button>
        </div>
      </div>
      <CitationText paper={paper} format={format} className="bibtex" />
      <span className="sr-only" role="status">{copied ? 'Copied to clipboard' : ''}</span>
    </Tabs.Root>
  );
}
