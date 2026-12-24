'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { RailGlass, useChromeSpring, useScrollChrome } from './scroll-chrome';
import { Ellipsis } from 'lucide-react';
import { Localized, useLanguage } from './language';

export function ReaderMore() {
  const { language } = useLanguage();
  return <button id="reader-more-trigger" className="reader-more" type="button" aria-haspopup="dialog"
    aria-label={language === 'zh' ? '更多' : 'More'} onClick={event => document.dispatchEvent(new CustomEvent('site-menu-request', { detail: event.currentTarget }))}>
    <Ellipsis size={17} aria-hidden="true" />
    <span><Localized en="More" zh="更多" /></span>
  </button>;
}

export function ReaderToolbar({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const { mode, floating } = useScrollChrome();

  useChromeSpring(ref, mode === 'compact', {
    prop: '--rail-p',
    primarySelector: '.reading-layout-tools > .rail-glass[data-glass-host]',
  });
  useLayoutEffect(() => {
    const toolbar = ref.current!;
    const documentRoot = document.documentElement;
    function measure() {
      const target = document.getElementById(location.hash.slice(1));
      const previousInset = target ? parseFloat(getComputedStyle(target).scrollMarginTop) : 0;
      const pinned = target && Math.abs(target.getBoundingClientRect().top - previousInset) <= 2;
      documentRoot.style.setProperty('--reader-toolbar-height', toolbar.offsetHeight + 'px');
      if (pinned) {
        const inset = parseFloat(getComputedStyle(target).scrollMarginTop);
        if (Math.abs(inset - previousInset) > 1) window.scrollBy({ top: previousInset - inset, behavior: 'instant' });
      }
    }
    let frame = 0;
    function unobscure(event: FocusEvent) {
      const target = event.target;
      if (!(target instanceof HTMLElement) || !toolbar.offsetHeight ||
        !target.closest('.reading-layout-content')) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (target !== document.activeElement || documentRoot.hasAttribute('data-section-jump')) return;
        const top = target.getBoundingClientRect().top;
        const bottom = toolbar.getBoundingClientRect().bottom;
        const clearance = target.id && location.hash === '#' + target.id ? 0 : 8;
        if (top < bottom + clearance) window.scrollBy({ top: top - bottom - clearance, behavior: 'instant' });
      });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(toolbar);
    measure();
    document.addEventListener('focusin', unobscure);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener('focusin', unobscure);
      documentRoot.style.removeProperty('--reader-toolbar-height');
    };
  }, []);
  return <aside ref={ref} className="work-reader-sticky" data-chrome={mode} data-spring-rail="" data-floating={floating || undefined}><div className="reading-layout-tools"><RailGlass floating={floating}/>{children}</div></aside>;
}
