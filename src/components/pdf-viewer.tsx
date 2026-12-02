'use client';

import { useEffect, useState, type RefObject } from 'react';
import { ChevronLeft, ChevronRight, Link2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { Resource } from '@/lib/content';
import { absoluteURL, asset } from '@/lib/paths';
import { CopyCheckIcon, DownloadAnimatedIcon } from './icons/animated-icons';
import { Localized, useLanguage } from './language';

export function PDFViewer({
  resource,
  items,
  onSelect,
  onClose,
  opener,
}: {
  resource: Resource | null;
  items?: Resource[];
  onSelect?: (next: Resource) => void;
  onClose: () => void;
  opener: RefObject<HTMLButtonElement | null>;
}) {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copied = resource !== null && copiedId === resource.id;

  const currentIndex = resource && items ? items.findIndex(item => item.id === resource.id) : -1;
  const canSwitch = Boolean(items && onSelect && items.length > 1 && currentIndex >= 0);

  useEffect(() => {
    if (!resource || !canSwitch || !items || !onSelect) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        onSelect!(items![(currentIndex + 1) % items!.length]);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        onSelect!(items![(currentIndex - 1 + items!.length) % items!.length]);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [resource, canSwitch, items, onSelect, currentIndex]);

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
    <Dialog open={!!resource} onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className="pdf-dialog" onKeyDownCapture={event => {
        // Safari's Option-Tab traverses links and buttons, but its native
        // traversal stops at the final control inside a trapped dialog.
        if (event.key !== 'Tab' || !event.altKey) return;
        const controls = event.currentTarget.querySelectorAll<HTMLElement>(
          'button:not(:disabled), a[href], [tabindex="0"]'
        );
        const first = controls[0], last = controls[controls.length - 1];
        const boundary = event.shiftKey ? first : last;
        if (document.activeElement === boundary) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
      }} onCloseAutoFocus={event => {
        if (opener.current?.isConnected) {
          event.preventDefault();
          opener.current.focus({preventScroll: true});
        }
      }}>
        {resource && (
          <>
            <div className="pdf-toolbar">
              <div>
                <DialogTitle>{resource.title}</DialogTitle>
                <DialogDescription>{resource.description}</DialogDescription>
              </div>
              <div className="pdf-toolbar-actions">
                {canSwitch && items && onSelect && (
                  <div className="pdf-nav-group" role="group" aria-label={zh ? '切换文档' : 'Switch document'}>
                    <button
                      type="button"
                      className="pdf-nav-btn"
                      aria-label={zh ? '上一份文档' : 'Previous document'}
                      onClick={() => onSelect(items[(currentIndex - 1 + items.length) % items.length])}
                    >
                      <ChevronLeft size={14} aria-hidden="true" />
                    </button>
                    <span>{currentIndex + 1} / {items.length}</span>
                    <button
                      type="button"
                      className="pdf-nav-btn"
                      aria-label={zh ? '下一份文档' : 'Next document'}
                      onClick={() => onSelect(items[(currentIndex + 1) % items.length])}
                    >
                      <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                )}
                <Button variant="ghost" size="sm" onClick={copyFileLink}>
                  {copied ? <CopyCheckIcon copied size={14} /> : <Link2 size={14} aria-hidden="true" />}
                  <Localized en={copied ? 'Copied' : 'Copy link'} zh={copied ? '已复制' : '复制链接'} />
                </Button>
                <Button asChild variant="outline" size="sm" className="anim-icon-host">
                  <a href={asset(resource.file)} target="_blank" rel="noreferrer">
                    <Localized en="Open PDF" zh="打开 PDF" />
                  </a>
                </Button>
                <Button asChild size="sm" className="anim-icon-host">
                  <a href={asset(resource.file)} download>
                    <Localized en="Download" zh="下载" /> <DownloadAnimatedIcon size={14} />
                  </a>
                </Button>
              </div>
            </div>
            <div className="pdf-static-preview" tabIndex={0} role="region" aria-label={zh ? '首页预览' : 'First page preview'}>
              <div className="pdf-page-plate paper-plate"><img key={resource.id} src={asset(resource.preview)} alt={`First page preview of ${resource.title}`} /></div>
            </div>
            <p className="pdf-fallback">
              <Localized
                en="Open the full document in your browser, download a copy, or use ← / → to browse files."
                zh="在浏览器中打开完整文档、下载到本地，或使用方向键 ← / → 切换文档。"
              />
            </p>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
