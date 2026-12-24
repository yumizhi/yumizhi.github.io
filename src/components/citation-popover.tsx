'use client';

import { surfaceCardOptics } from './reading-glass';

import type { MouseEvent } from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { Popover } from '@base-ui/react/popover';
import { motion, useReducedMotion } from 'motion/react';
import { toast } from 'sonner';
import type { Paper } from '@/lib/content';
import { downloadPaperBibtex, formatPaperCitation, type CitationFormat } from '@/lib/citations';
import { confirmCopy } from '@/lib/copy-feedback';
import { BibtexIcon } from './icons/academic-icons';
import { CopyCheckIcon, DownloadAnimatedIcon } from './icons/animated-icons';
import { Localized, useLanguage } from './language';
import { useMaterial } from './liquid-glass/use-material';
import './publication-actions.css';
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

function CitationEditor({ paper, inline = false }: { paper: Paper; inline?: boolean }) {
  const zh = useLanguage().language === 'zh';
  const [format, setFormat] = useState<CitationFormat>('bibtex');
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy(event: MouseEvent<HTMLButtonElement>) {
    const origin = event.currentTarget;
    try {
      await navigator.clipboard.writeText(formatPaperCitation(paper, format));
      setCopied(true);
      confirmCopy(origin);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error(zh ? '无法访问剪贴板，请手动选中复制' : 'Clipboard unavailable. Select the text to copy.');
    }
  }

  return <Tabs.Root className="citation-editor" value={format} onValueChange={value => {
    setFormat(value as CitationFormat);
    setCopied(false);
  }}>
    <div className="citation-bar">
      {inline && <h2><Localized en="Citation" zh="引用" /></h2>}
      <CitationFormats zh={zh} format={format} />
      <div className="citation-actions">
        <button
          type="button"
          className="citation-download anim-icon-host"
          aria-label={zh ? `下载 ${paper.shortTitle} 的 .bib 文件` : `Download .bib for ${paper.shortTitle}`}
          onClick={() => downloadPaperBibtex(paper)}
        >
          <DownloadAnimatedIcon size={14} />.bib
        </button>
        <button type="button" className="citation-copy" onClick={copy}>
          <CopyCheckIcon copied={copied} size={14} />
          <span className="copy-label-stack">
            <span className="copy-label-sizer" aria-hidden="true">{zh ? '已复制' : 'Copied'}</span>
            <span className="copy-label-live" aria-live="polite">{copied ? (zh ? '已复制' : 'Copied') : (zh ? '复制' : 'Copy')}</span>
          </span>
        </button>
      </div>
    </div>
    {/* All formats share a grid cell. The longest citation sizes it at the
        current line length, including after font and language changes. */}
    <div className="citation-code-frame">
      {formats.map(({id}) => <Tabs.Content key={id} value={id} forceMount
        className="citation-tab-panel" inert={id !== format} aria-hidden={id !== format}>
        <pre className="citation-code"><code>{formatPaperCitation(paper,id)}</code></pre>
      </Tabs.Content>)}
    </div>
  </Tabs.Root>;
}

export function CitationPopover({ paper, compact = false }: { paper: Paper; compact?: boolean }) {
  const kit = useMaterial();
  const zh = useLanguage().language === 'zh';
  return (
    <Popover.Root>
      <Popover.Trigger
        className={
          compact
            ? 'pub-btn pub-btn--sm pub-btn--ghost citation-row-trigger'
            : 'pub-btn pub-btn--sm pub-btn--ghost publication-action publication-file citation-trigger'
        }
        aria-label={zh ? `引用 ${paper.shortTitle}` : `Cite ${paper.shortTitle}`}
      >
        <BibtexIcon className="citation-braces" size={13.5} aria-hidden="true" />
        <span><Localized en="Cite" zh="引用" /></span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" align="start" sideOffset={8} collisionPadding={12} className="citation-positioner">
          <Popover.Popup className={kit ? 'citation-popup citation-card' : 'citation-popup reader-glass'}
            render={kit ? <kit.GlassCard tint={.62} blur={10.25} optics={surfaceCardOptics} className="rounded-[20px]" /> : undefined}>
            <Popover.Title className="sr-only">
              {zh ? `${paper.shortTitle} 引用格式` : `Cite ${paper.shortTitle}`}
            </Popover.Title>
            <CitationEditor paper={paper}/>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function CitationBlock({ paper }: { paper: Paper }) {
  return <div className="citation-block"><CitationEditor paper={paper} inline/></div>;
}
