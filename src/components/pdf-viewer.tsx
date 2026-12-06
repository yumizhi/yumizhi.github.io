'use client';

import { useRef, useState, type RefObject } from 'react';
import { ChevronLeft, ChevronRight, Link2, ZoomIn, ZoomOut } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { Resource } from '@/lib/content';
import { absoluteURL, asset } from '@/lib/paths';
import { CopyCheckIcon, DownloadAnimatedIcon } from './icons/animated-icons';
import { Localized, useLanguage } from './language';
import './pdf-viewer.css';

export function PDFViewer({
  resource,
  items,
  onSelect,
  onClose,
  opener,
  fallbackFocus,
}: {
  resource: Resource | null;
  items?: Resource[];
  onSelect?: (next: Resource) => void;
  onClose: () => void;
  opener: RefObject<HTMLButtonElement | null>;
  fallbackFocus?: RefObject<HTMLElement | null>;
}) {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copied = resource !== null && copiedId === resource.id;
  const title = useRef<HTMLHeadingElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [zoomedId, setZoomedId] = useState<string | null>(null);
  const zoomed = resource !== null && zoomedId === resource.id;

  const currentIndex = resource && items ? items.findIndex(item => item.id === resource.id) : -1;
  const canSwitch = Boolean(items && onSelect && items.length > 1 && currentIndex >= 0);

  function switchDocument(step: number) {
    if (!canSwitch || !items || !onSelect) return;
    setZoomedId(null);
    preview.current?.scrollTo(0, 0);
    onSelect(items[(currentIndex + step + items.length) % items.length]);
  }

  async function copyFileLink() {
    if (!resource) return;
    try {
      await navigator.clipboard.writeText(absoluteURL(resource.file));
      setCopiedId(resource.id);
      toast.success(zh ? `已复制 ${resource.title} 链接` : `Copied link to ${resource.title}`);
      window.setTimeout(() => setCopiedId(current => current === resource.id ? null : current), 1800);
    } catch {
      toast.error(zh ? '无法访问剪贴板' : 'Clipboard unavailable.');
    }
  }

  return (
    <Dialog open={!!resource} onOpenChange={open => {
      if (!open) {
        setZoomedId(null);
        onClose();
      }
    }}>
      <DialogContent
        className="pdf-dialog"
        onOpenAutoFocus={event => {
          if (title.current) {
            event.preventDefault();
            title.current.focus({ preventScroll: true });
          }
        }}
        onCloseAutoFocus={event => {
          const target = opener.current?.isConnected ? opener.current : fallbackFocus?.current;
          if (target?.isConnected) {
            event.preventDefault();
            target.focus({ preventScroll: true });
          }
        }}
        onKeyDownCapture={event => {
          if (canSwitch && !(zoomed && event.target === preview.current)) {
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
              event.preventDefault();
              switchDocument(event.key === 'ArrowRight' ? 1 : -1);
            }
          }

          // Safari's Option-Tab needs help wrapping at the edge of the focus trap.
          if (event.key !== 'Tab' || !event.altKey) return;
          const controls = event.currentTarget.querySelectorAll<HTMLElement>(
            'button:not(:disabled), a[href], [tabindex="0"]'
          );
          const first = controls[0], last = controls[controls.length - 1];
          if (document.activeElement === (event.shiftKey ? first : last)) {
            event.preventDefault();
            (event.shiftKey ? last : first)?.focus();
          }
        }}
      >
        {resource && (
          <>
            <div className="pdf-toolbar">
              <div>
                <DialogTitle ref={title} tabIndex={-1}>{resource.title}</DialogTitle>
                <DialogDescription>
                  <Localized en="First-page preview" zh="首页预览" />
                  {' · '}{zh ? resource.descriptionZh ?? resource.description : resource.description}
                </DialogDescription>
              </div>
              <div className="pdf-toolbar-actions">
                {canSwitch && items && (
                  <div className="pdf-nav-group" role="group" aria-label={zh ? '切换文档' : 'Switch document'}>
                    <button
                      type="button"
                      className="pdf-nav-btn"
                      aria-label={zh ? '上一份文档' : 'Previous document'}
                      onClick={() => switchDocument(-1)}
                    >
                      <ChevronLeft size={14} aria-hidden="true" />
                    </button>
                    <span>{currentIndex + 1} / {items.length}</span>
                    <button
                      type="button"
                      className="pdf-nav-btn"
                      aria-label={zh ? '下一份文档' : 'Next document'}
                      onClick={() => switchDocument(1)}
                    >
                      <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                )}
                <Button asChild size="sm">
                  <a href={asset(resource.file)} target="_blank" rel="noreferrer">
                    <Localized en="Open full PDF" zh="打开完整 PDF" />
                    <span className="sr-only"><Localized en=" (opens in a new tab)" zh="（新标签页）" /></span>
                  </a>
                </Button>
                <Button variant="ghost" size="sm" onClick={copyFileLink}>
                  {copied ? <CopyCheckIcon copied size={14} /> : <Link2 size={14} aria-hidden="true" />}
                  <Localized en={copied ? 'Copied' : 'Copy link'} zh={copied ? '已复制' : '复制链接'} />
                </Button>
                <Button asChild variant="outline" size="sm" className="anim-icon-host">
                  <a href={asset(resource.file)} download>
                    <Localized en="Download" zh="下载" /> <DownloadAnimatedIcon size={14} />
                  </a>
                </Button>
              </div>
            </div>
            <div className="pdf-preview-tools">
              <Button
                variant="outline"
                size="sm"
                aria-pressed={zoomed}
                onClick={() => {
                  setZoomedId(zoomed ? null : resource.id);
                  if (zoomed) preview.current?.scrollTo(0, 0);
                }}
              >
                {zoomed ? <ZoomOut aria-hidden="true" /> : <ZoomIn aria-hidden="true" />}
                <Localized en="Zoom preview" zh="放大预览" />
              </Button>
            </div>
            <div
              ref={preview}
              className="pdf-static-preview"
              data-zoomed={zoomed}
              tabIndex={0}
              role="region"
              aria-label={zh ? '首页预览' : 'First-page preview'}
            >
              <div className="pdf-page-plate paper-plate">
                <img key={resource.id} src={asset(resource.preview)} alt={resource.title} />
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
