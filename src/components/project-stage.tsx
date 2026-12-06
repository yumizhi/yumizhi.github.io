'use client';

import { useEffect, useId, useState, type CSSProperties } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { PillSwitch } from './pill-switch';
import { useCaptureExchange } from './use-capture-exchange';
import { PreviewMaterial } from './preview-material';
import { Localized, useLanguage } from './language';
import { asset } from '@/lib/paths';
import type { Project } from '@/lib/content';

export function ProjectStage({ project }: { project: Project }) {
  const group = useId();
  const reduced = useReducedMotion();
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [preferredDevice, setPreferredDevice] = useState<'desktop' | 'mobile' | null>(null);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 620px)');
    const update = () => setDevice(media.matches ? 'mobile' : 'desktop');
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const views = project.previews?.length ? project.previews : [{
    id: 'overview', label: 'Overview', labelZh: '概览', image: project.image, width: 1440, height: 1050,
    mobile: undefined, mobileWidth: undefined, mobileHeight: undefined, alt: project.imageAlt,
    caption: undefined, captionZh: undefined,
  }];
  const [view, setView] = useState(project.slug === 'originmark' ? 'generate' : views[0].id);
  const selected = views.find(item => item.id === view)!;
  function stepView(offset: number) {
    setView(current => {
      const index = views.findIndex(item => item.id === current);
      return views[(index + offset + views.length) % views.length].id;
    });
  }
  const title = language === 'zh' ? selected.labelZh ?? selected.label : selected.label;
  const hasMobile = Boolean(selected.mobile);
  const effectiveDevice = hasMobile ? preferredDevice ?? device : 'desktop';
  const captureFrame = useCaptureExchange(view, effectiveDevice);
  const timing = reduced ? { duration: 0 } : { type: 'spring' as const, stiffness: 360, damping: 34 };
  const items = views.map(item => ({ value: item.id, label: language === 'zh' ? item.labelZh ?? item.label : item.label }));
  const expand = language === 'zh' ? `放大${selected.labelZh ?? selected.label}截图` : `Expand ${project.title} ${selected.label.toLowerCase()} screenshot`;

  const desktopRatio = selected.width / selected.height;
  const mobileRatio = (selected.mobileWidth ?? selected.width) / (selected.mobileHeight ?? selected.height);
  const activeRatio = effectiveDevice === 'mobile' ? mobileRatio : desktopRatio;

  return (
    <LayoutGroup id={group}>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <div className="project-demo" data-stage-project={project.slug} data-device={effectiveDevice} data-light-capture={project.slug === 'epub-toolkit' || undefined}>
          <div className="preview-dock">
            {views.length > 1 && <PillSwitch items={items} value={view} onChange={setView} label={language === 'zh' ? '切换预览' : 'Choose preview'} />}
            {views.some(item => item.mobile) && <PillSwitch<'desktop' | 'mobile'> label={language === 'zh' ? '预览设备' : 'Preview device frame'}
              items={[{ value: 'desktop', label: language === 'zh' ? '桌面' : 'Desktop' }, { value: 'mobile', label: language === 'zh' ? '移动' : 'Mobile', disabled: !hasMobile }]}
              value={effectiveDevice} onChange={setPreferredDevice} />}
            <Dialog.Trigger asChild>
              <button type="button" className="preview-expand" aria-label={expand}><Maximize2 size={16} aria-hidden="true" /></button>
            </Dialog.Trigger>
          </div>
          {views.some(item => item.mobile) && <p className="preview-device-note" role="status" aria-live="polite">
            {!hasMobile && <Localized en="Only a desktop screenshot is available for this view." zh="此场景仅有桌面截图。" />}
          </p>}
          <div className="project-stage">
            <PreviewMaterial surface="project" />
            <motion.div
              layout="position"
              layoutDependency={effectiveDevice + String(open)}
              layoutId="product-screenshot"
              className="stage-window"
              ref={captureFrame}
              data-device={effectiveDevice}
              transition={{ layout: timing }}
              style={{
                '--capture-ratio': activeRatio,
                '--mobile-capture-ratio': mobileRatio,
              } as CSSProperties}
            >
              {views.map(item => {
                const useMobileSrc = effectiveDevice === 'mobile' && item.mobile;
                return (
                  <picture
                    data-view={item.id}
                    key={item.id}
                    className="stage-capture"
                    aria-hidden={view !== item.id}
                  >
                    <img
                      src={asset(useMobileSrc ? item.mobile! : item.image)}
                      width={useMobileSrc ? (item.mobileWidth ?? item.width) : item.width}
                      height={useMobileSrc ? (item.mobileHeight ?? item.height) : item.height}
                      alt={view === item.id ? item.alt : ''}
                      loading={view === item.id ? 'eager' : 'lazy'}
                    />
                  </picture>
                );
              })}
            </motion.div>
          </div>
          {selected.caption && (
            <p className="preview-caption">
              <Localized en={selected.caption} zh={selected.captionZh ?? selected.caption} />
            </p>
          )}
        </div>
        <AnimatePresence>
          {open && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay forceMount asChild>
                <motion.div
                  className="stage-lightbox-overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.2 }}
                />
              </Dialog.Overlay>
              <Dialog.Content forceMount asChild aria-describedby={undefined}
                onKeyDown={event => {
                  if (views.length < 2 || event.altKey || event.ctrlKey || event.metaKey) return;
                  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                    event.preventDefault();
                    stepView(event.key === 'ArrowRight' ? 1 : -1);
                  }
                }}>
                <motion.div layoutRoot className="stage-lightbox">
                  <Dialog.Title className="sr-only">{project.title} — {title}</Dialog.Title>
                  <motion.div
                    className={project.slug === 'epub-toolkit' ? 'stage-lightbox-media paper-plate' : 'stage-lightbox-media'}
                    layoutId="product-screenshot"
                    transition={{ layout: timing }}
                    data-device={effectiveDevice}
                  >
                    <picture>
                      <img
                        src={asset(effectiveDevice === 'mobile' && selected.mobile ? selected.mobile : selected.image)}
                        width={effectiveDevice === 'mobile' && selected.mobileWidth ? selected.mobileWidth : selected.width}
                        height={effectiveDevice === 'mobile' && selected.mobileHeight ? selected.mobileHeight : selected.height}
                        alt={selected.alt}
                      />
                    </picture>
                  </motion.div>
                  {views.length > 1 && <div className="stage-lightbox-pager">
                    <button type="button" onClick={() => stepView(-1)} aria-label={language === 'zh' ? '上一张截图' : 'Previous screenshot'}><ChevronLeft size={18} /></button>
                    <span aria-live="polite">{title}</span>
                    <button type="button" onClick={() => stepView(1)} aria-label={language === 'zh' ? '下一张截图' : 'Next screenshot'}><ChevronRight size={18} /></button>
                  </div>}
                  <Dialog.Close asChild>
                    <button
                      className="stage-lightbox-close reader-glass"
                      aria-label={language === 'zh' ? '关闭截图' : 'Close screenshot'}
                    >
                      <X size={18} />
                    </button>
                  </Dialog.Close>
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </LayoutGroup>
  );
}
