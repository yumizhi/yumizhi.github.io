'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, Maximize2, Minus, Plus, X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { Localized, useLanguage } from './language';
import { moveFigure, stopFigureFlight } from './figure-flight';
import { asset } from '@/lib/paths';
import { useMaterial } from './liquid-glass/use-material';
import './paper-feature.css';

type Copy = { en: string; zh: string };

export function PaperFeature({ image, compact, width, height, alt, title, caption, pdf, primary, id, illustration }: {
  image: string; compact?: string; width: number; height: number; alt: string | Copy; title: Copy;
  id?: string; illustration?: 'overview' | 'detail'; caption?: ReactNode; pdf?: string; primary?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const kit = useMaterial(open);
  const [dialogImage, setDialogImage] = useState<string>();
  const [zoomed, setZoomed] = useState(false);
  const opener = useRef<HTMLButtonElement | null>(null);
  const inline = useRef<HTMLImageElement>(null);
  const full = useRef<HTMLImageElement | null>(null);
  const mountedImage = useCallback((image: HTMLImageElement | null) => {
    full.current = image;
    if (image && inline.current) moveFigure(inline.current, image, true);
  }, []);
  useEffect(() => {
    const source = inline.current;
    return () => stopFigureFlight(source);
  }, []);
  function changeOpen(next: boolean) {
    if (next && compact) setDialogImage(inline.current?.currentSrc || asset(image));
    if (!next && full.current && inline.current) moveFigure(inline.current, full.current, false);
    setOpen(next);
  }
  // Keep the decoded inline plate on screen while the full-resolution poster loads.
  useEffect(() => {
    if (!open || !compact || !dialogImage || dialogImage === new URL(asset(image), location.href).href) return;
    let current = true;
    const original = new Image();
    original.src = asset(image);
    original.decode().then(() => { if (current) setDialogImage(original.src); }).catch(() => {});
    return () => { current = false; };
  }, [open, compact, dialogImage, image]);
  const { language } = useLanguage();
  const imageDescription = typeof alt === 'string' ? alt : alt[language];
  const inspect = { en: 'Zoom', zh: '放大查看' };

  return <Dialog.Root open={open} onOpenChange={changeOpen}>
    <figure className={['paper-feature', illustration && 'technical-figure', illustration === 'overview' && 'struct-arch-figure'].filter(Boolean).join(' ')} id={id ?? (primary ? 'paper-feature' : undefined)}>
      <button type="button" className="paper-feature-image" aria-label={inspect[language] + ' · ' + title[language]}
        aria-haspopup="dialog" onClick={event => { opener.current = event.currentTarget; setZoomed(Boolean(illustration && window.matchMedia('(max-width: 46rem)').matches)); changeOpen(true); }}>
        <img ref={inline} src={asset(image)}
          srcSet={compact ? asset(compact) + ' 800w, ' + asset(image) + ' ' + width + 'w' : undefined}
          sizes={compact ? '(max-width: 48rem) calc(100vw - 3rem), 44rem' : undefined} width={width} height={height} alt={imageDescription} loading={primary ? 'eager' : 'lazy'} fetchPriority={primary ? 'high' : undefined} />
        <span className="paper-zoom"><Maximize2 size={14} aria-hidden="true" /><Localized {...inspect} /></span>
      </button>
      {!primary && <figcaption className="paper-feature-caption">
        <div><strong><Localized {...title} /></strong>{caption && <p>{caption}</p>}</div>
      </figcaption>}
    </figure>
    <Dialog.Portal>
      <Dialog.Overlay className="paper-lightbox-overlay" />
      <Dialog.Content className="paper-lightbox" aria-describedby={undefined} onCloseAutoFocus={event => { event.preventDefault(); opener.current?.focus({ preventScroll: true }); }}>
        <div className="paper-lightbox-bar">
          <Dialog.Title><Localized {...title} /></Dialog.Title>
          {pdf && <a href={asset(pdf)} target="_blank" rel="noreferrer"><Localized en="Open PDF" zh="打开 PDF" /><ArrowUpRight size={13} aria-hidden="true" /></a>}
          {kit ? <kit.GlassButtonGroup size="lg" className="bg-neutral-100 dark:bg-neutral-800 figure-actions"
            aria-label={language === 'zh' ? '图片操作' : 'Figure controls'}>
            <kit.GlassButtonGroupItem aria-pressed={zoomed} aria-label={language === 'zh' ? '原尺寸' : 'Actual size'}
              onClick={() => { stopFigureFlight(inline.current); setZoomed(!zoomed); }}>
              <kit.GlassSwap>{zoomed ? <Minus/> : <Plus/>}</kit.GlassSwap>
            </kit.GlassButtonGroupItem>
            <kit.GlassButtonGroupItem aria-label={language === 'zh' ? '关闭大图' : 'Close full-size figure'} onClick={()=>changeOpen(false)}><X/></kit.GlassButtonGroupItem>
          </kit.GlassButtonGroup> : <>
            <button type="button" aria-pressed={zoomed} aria-label={language === 'zh' ? '原尺寸' : 'Actual size'} onClick={() => { stopFigureFlight(inline.current); setZoomed(!zoomed); }}>
              {zoomed ? <Minus size={17}/> : <Plus size={17}/>}
            </button>
            <Dialog.Close aria-label={language === 'zh' ? '关闭大图' : 'Close full-size figure'}><X size={19}/></Dialog.Close>
          </>}
        </div>
        <div className="paper-lightbox-viewport" data-zoomed={zoomed} tabIndex={0} role="region" aria-label={title[language]}>
          <img ref={mountedImage} src={dialogImage || asset(image)} width={width} height={height} alt={imageDescription} />
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
