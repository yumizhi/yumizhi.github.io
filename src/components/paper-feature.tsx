'use client';

import { useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, Maximize2, Minus, Plus, X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { Localized, useLanguage } from './language';
import { asset } from '@/lib/paths';

type Copy = { en: string; zh: string };

export function PaperFeature({ image, width, height, alt, title, caption, pdf, primary }: {
  image: string; width: number; height: number; alt: string; title: Copy;
  caption?: ReactNode; pdf?: string; primary?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const opener = useRef<HTMLButtonElement | null>(null);
  const { language } = useLanguage();
  const inspect = { en: 'Inspect full size', zh: '放大查看' };

  return <Dialog.Root open={open} onOpenChange={setOpen}>
    <figure className="paper-feature paper-plate" id={primary ? 'paper-feature' : undefined}>
      <button type="button" className="paper-feature-image" aria-label={inspect[language] + ' · ' + title[language]}
        aria-haspopup="dialog" onClick={event => { opener.current = event.currentTarget; setZoomed(false); setOpen(true); }}>
        <img src={asset(image)} width={width} height={height} alt={alt} loading={primary ? 'eager' : 'lazy'} fetchPriority={primary ? 'high' : undefined} />
      </button>
      <figcaption className="paper-feature-caption">
        <div><strong><Localized {...title} /></strong>{caption && <p>{caption}</p>}</div>
        <div className="paper-feature-actions">
          <button type="button" aria-haspopup="dialog" onClick={event => { opener.current = event.currentTarget; setZoomed(false); setOpen(true); }}>
            <Maximize2 size={14} aria-hidden="true" /><Localized {...inspect} />
          </button>
          {pdf && <a href={asset(pdf)} target="_blank" rel="noreferrer"><Localized en="Open PDF" zh="打开 PDF" /><ArrowUpRight size={14} aria-hidden="true" /></a>}
        </div>
      </figcaption>
    </figure>
    <Dialog.Portal>
      <Dialog.Overlay className="paper-lightbox-overlay" />
      <Dialog.Content className="paper-lightbox" aria-describedby={undefined} onCloseAutoFocus={event => { event.preventDefault(); opener.current?.focus(); }}>
        <div className="paper-lightbox-bar">
          <Dialog.Title><Localized {...title} /></Dialog.Title>
          <button type="button" aria-pressed={zoomed} aria-label={language === 'zh' ? '原尺寸' : 'Actual size'} onClick={() => setZoomed(!zoomed)}>
            {zoomed ? <Minus size={17} /> : <Plus size={17} />}
          </button>
          <Dialog.Close aria-label={language === 'zh' ? '关闭大图' : 'Close full-size figure'}><X size={19} /></Dialog.Close>
        </div>
        <div className="paper-lightbox-viewport" data-zoomed={zoomed} tabIndex={0} role="region" aria-label={title[language]}>
          <img src={asset(image)} width={width} height={height} alt={alt} />
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
