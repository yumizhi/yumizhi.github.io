'use client';

import { useEffect, useId, useState, type CSSProperties } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { GalleryHorizontalEnd, Maximize2, Monitor, Smartphone, X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { GlassChoice } from './ui/cupertino/choice';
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
  const [view, setView] = useState(views[0].id);
  const selected = views.find(item => item.id === view)!;
  const hasMobile = Boolean(selected.mobile);
  const effectiveDevice: 'desktop' | 'mobile' = hasMobile ? preferredDevice ?? device : 'desktop';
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
          <div className="project-stage">
            <motion.div
              layout
              layoutId={`image-${view}-${effectiveDevice}`}
              className="stage-window"
              data-device={effectiveDevice}
              transition={{ layout: timing }}
              style={{
                '--capture-ratio': activeRatio,
                '--mobile-capture-ratio': mobileRatio,
                borderRadius: effectiveDevice === 'mobile' ? 24 : project.slug === 'personal-agent' ? 8 : 16,
              } as CSSProperties}
            >
              {views.map(item => {
                const useMobileSrc = effectiveDevice === 'mobile' && item.mobile;
                return (
                  <motion.picture
                    layout="position"
                    key={item.id}
                    className="stage-capture"
                    initial={false}
                    animate={{ opacity: view === item.id ? 1 : 0 }}
                    transition={{ duration: reduced ? 0 : 0.24 }}
                    aria-hidden={view !== item.id}
                  >
                    <img
                      src={asset(useMobileSrc ? item.mobile! : item.image)}
                      width={useMobileSrc ? (item.mobileWidth ?? item.width) : item.width}
                      height={useMobileSrc ? (item.mobileHeight ?? item.height) : item.height}
                      alt={view === item.id ? item.alt : ''}
                      loading={view === item.id ? 'eager' : 'lazy'}
                    />
                  </motion.picture>
                );
              })}
            </motion.div>
            <div className="preview-dock">
              {views.length > 1 && (
                <GlassChoice
                  items={items}
                  value={view}
                  onChange={setView}
                  icon={GalleryHorizontalEnd}
                  label={language === 'zh' ? '切换预览' : 'Choose preview'}
                />
              )}
              {hasMobile && (
                <div
                  className="device-toggle reader-glass"
                  role="group"
                  aria-label={language === 'zh' ? '预览设备形态' : 'Preview device frame'}
                >
                  <button
                    type="button"
                    aria-pressed={effectiveDevice === 'desktop'}
                    aria-label={language === 'zh' ? '桌面端视图' : 'Desktop frame'}
                    onClick={() => setPreferredDevice('desktop')}
                  >
                    <Monitor size={14} aria-hidden="true" />
                    <span className="device-toggle-label"><Localized en="Desktop" zh="桌面" /></span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={effectiveDevice === 'mobile'}
                    aria-label={language === 'zh' ? '移动端视图' : 'Mobile frame'}
                    onClick={() => setPreferredDevice('mobile')}
                  >
                    <Smartphone size={14} aria-hidden="true" />
                    <span className="device-toggle-label"><Localized en="Mobile" zh="移动" /></span>
                  </button>
                </div>
              )}
              <Dialog.Trigger asChild>
                <button type="button" className="reader-glass preview-expand" aria-label={expand}>
                  <Maximize2 size={16} />
                </button>
              </Dialog.Trigger>
            </div>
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
              <Dialog.Content forceMount asChild aria-describedby={undefined}>
                <motion.div layoutRoot className="stage-lightbox">
                  <Dialog.Title className="sr-only">{project.title} — {selected.label}</Dialog.Title>
                  <motion.div
                    className={project.slug === 'epub-toolkit' ? 'stage-lightbox-media paper-plate' : 'stage-lightbox-media'}
                    layoutId={`image-${view}-${effectiveDevice}`}
                    transition={{ layout: timing }}
                    style={{ borderRadius: effectiveDevice === 'mobile' ? 24 : 16 }}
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
