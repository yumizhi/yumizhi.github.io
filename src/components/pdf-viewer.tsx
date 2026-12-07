'use client';

import { useRef, useState, type RefObject } from 'react';
import { ChevronLeft, ChevronRight, Ellipsis, Link2, ZoomIn, ZoomOut } from 'lucide-react';
import { toast } from 'sonner';
import { DropdownMenu } from 'radix-ui';
import { useMaterial, useMaterialMenu } from './liquid-glass/use-material';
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
  const kit = useMaterial(!!resource);
  const menu = useMaterialMenu('morph');
  const zh = language === 'zh';
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copied = resource !== null && copiedId === resource.id;
  const title = useRef<HTMLHeadingElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [actionsOpen, setActionsOpen] = useState(false);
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
        setActionsOpen(false);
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
          if (canSwitch && !actionsOpen && !(zoomed && event.target === preview.current)) {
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
                <DialogDescription className="pdf-description">
                  <Localized en="First-page preview" zh="首页预览" />
                  {' · '}{zh ? resource.descriptionZh ?? resource.description : resource.description}
                </DialogDescription>
              </div>
              <div className="pdf-toolbar-actions">
                {canSwitch && items && (
                  kit ? <kit.GlassButtonGroup size="lg" material="clear" className="pdf-glass-pager" aria-label={zh ? '切换文档' : 'Switch document'}>
                    <kit.GlassButtonGroupItem aria-label={zh ? '上一份文档' : 'Previous document'} onClick={()=>switchDocument(-1)}><ChevronLeft aria-hidden="true"/></kit.GlassButtonGroupItem>
                    <kit.GlassButtonGroupText><kit.GlassSwap>{currentIndex+1}</kit.GlassSwap> / {items.length}</kit.GlassButtonGroupText>
                    <kit.GlassButtonGroupItem aria-label={zh ? '下一份文档' : 'Next document'} onClick={()=>switchDocument(1)}><ChevronRight aria-hidden="true"/></kit.GlassButtonGroupItem>
                  </kit.GlassButtonGroup> : <div className="pdf-nav-group" role="group" aria-label={zh ? '切换文档' : 'Switch document'}>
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
                <Button
                  variant="outline"
                  size="sm"
                  data-glass-host={kit ? "" : undefined}
                  aria-controls="pdf-page-preview"
                  aria-pressed={zoomed}
                  onClick={() => {
                    setZoomedId(zoomed ? null : resource.id);
                    if (zoomed) preview.current?.scrollTo(0, 0);
                  }}
                >
                  {kit && <kit.GlassLayer/>}
                  {kit ? <kit.GlassSwap>{zoomed ? <ZoomOut/> : <ZoomIn/>}</kit.GlassSwap> : zoomed ? <ZoomOut/> : <ZoomIn/>}
                  <Localized en={zoomed ? 'Fit to width' : 'Zoom preview'} zh={zoomed ? '恢复适宽' : '放大预览'} />
                </Button>
                <DropdownMenu.Root modal={false} open={actionsOpen} onOpenChange={setActionsOpen}>
                  <DropdownMenu.Trigger asChild>
                    <Button data-glass-host={menu.host} type="button" variant="outline" size="icon" aria-label={zh ? '更多 PDF 操作' : 'More PDF actions'}>
                      {menu.anchor}
                      <Ellipsis size={17} aria-hidden="true" />
                    </Button>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Content className="pdf-action-menu" sideOffset={menu.surface ? -44 : 5} align="end"
                    data-glass-popup={menu.host} data-glass-skip={menu.host}
                    data-open={actionsOpen ? '' : undefined} data-ending-style={actionsOpen ? undefined : ''}>
                    {menu.surface}
                    <div data-glass-list={menu.host}>
                    <DropdownMenu.Item onSelect={() => { void copyFileLink(); }}>
                      {copied ? <CopyCheckIcon copied size={14} /> : <Link2 size={14} aria-hidden="true" />}
                      <Localized en={copied ? 'Copied' : 'Copy link'} zh={copied ? '已复制' : '复制链接'} />
                    </DropdownMenu.Item>
                    <DropdownMenu.Item asChild>
                      <a href={asset(resource.file)} download>
                        <DownloadAnimatedIcon size={14} />
                        <Localized en="Download" zh="下载" />
                      </a>
                    </DropdownMenu.Item>
                    </div>
                  </DropdownMenu.Content>
                </DropdownMenu.Root>
              </div>
            </div>
            {zoomed && (
              <p id="pdf-pan-hint" className="pdf-pan-hint">
                <Localized
                  en="Swipe to pan, or focus the preview and use the arrow keys."
                  zh="滑动可查看各处，也可将焦点移到预览区后使用方向键。"
                />
              </p>
            )}
            <div
              id="pdf-page-preview"
              ref={preview}
              className="pdf-static-preview"
              data-zoomed={zoomed}
              tabIndex={0}
              role="region"
              aria-describedby={zoomed ? "pdf-pan-hint" : undefined}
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
