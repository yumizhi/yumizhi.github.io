'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowUpRight, Maximize2, Minus, Plus, X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { Localized, useLanguage } from './language';
import { moveFigure, stopFigureFlight } from './figure-flight';
import { asset } from '@/lib/paths';
import './paper-feature.css';

type Copy = { en: string; zh: string };

export function PaperFeature({ image, compact, width, height, alt, title, caption, pdf, primary, id, illustration }: {
  image: string; compact?: string; width: number; height: number; alt: string | Copy; title: Copy;
  id?: string; illustration?: 'overview' | 'detail'; caption?: ReactNode; pdf?: string; primary?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [dialogImage, setDialogImage] = useState<string>();
  const [zoomed, setZoomed] = useState(false);
  const opener = useRef<HTMLButtonElement | null>(null);
  const inline = useRef<HTMLImageElement>(null);
  const full = useRef<HTMLImageElement | null>(null);
  const stagePress = useRef(false);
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
      <Dialog.Overlay className="paper-lightbox-overlay" data-glass-skip="" />
      <Dialog.Content
        className="paper-lightbox-stage"
        data-glass-skip=""
        aria-describedby={undefined}
        onCloseAutoFocus={event => { event.preventDefault(); opener.current?.focus({ preventScroll: true }); }}
        onPointerDown={event => { stagePress.current = event.target === event.currentTarget; }}
        onClick={event => {
          if (stagePress.current && event.target === event.currentTarget) changeOpen(false);
          stagePress.current = false;
        }}
      >
        <div className="paper-lightbox">
          <div className="paper-lightbox-bar">
            <Dialog.Title><Localized {...title} /></Dialog.Title>
            <div className="paper-lightbox-actions">
              {pdf && (
                <>
                  <a className="paper-lightbox-pdf" href={asset(pdf)} target="_blank" rel="noreferrer">
                    <Localized en="Open PDF" zh="打开 PDF" />
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                  <span className="paper-lightbox-sep" aria-hidden="true" />
                </>
              )}
              <button
                type="button"
                className="paper-lightbox-btn"
                aria-pressed={zoomed}
                aria-label={language === 'zh' ? '原尺寸' : 'Actual size'}
                onClick={() => { stopFigureFlight(inline.current); setZoomed(!zoomed); }}
              >
                {zoomed ? <Minus size={16} strokeWidth={1.85} /> : <Plus size={16} strokeWidth={1.85} />}
              </button>
              <Dialog.Close className="paper-lightbox-btn" aria-label={language === 'zh' ? '关闭大图' : 'Close full-size figure'}>
                <X size={17} strokeWidth={1.85} />
              </Dialog.Close>
            </div>
          </div>
          <div
            className="paper-lightbox-viewport"
            data-zoomed={zoomed}
            tabIndex={0}
            role="region"
            aria-label={title[language]}
          >
            <img
              ref={mountedImage}
              src={dialogImage || asset(image)}
              width={width}
              height={height}
              style={{ '--figure-ar': String(width / height) } as CSSProperties}
              alt={imageDescription}
              onClick={() => {
                if (!zoomed) {
                  stopFigureFlight(inline.current);
                  setZoomed(true);
                }
              }}
            />
          </div>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
