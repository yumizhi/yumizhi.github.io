'use client';

import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

type Language = 'en' | 'zh';
const LanguageContext = createContext({language: 'en' as Language, setLanguage: (_language: Language) => {}});
type ReadingAnchor = { node: Element; top: number; path: string };

function currentParagraph(): ReadingAnchor | null {
  if (scrollY < 100) return null;
  const line = Math.min(innerHeight / 3, 220);
  const blocks = document.querySelectorAll('main :is(article, section[id]) :is(p, h2, h3, figure, table)');
  let closest: ReadingAnchor | null = null;
  for (const node of blocks) {
    const rect = node.getBoundingClientRect();
    if (rect.width === 0 || rect.bottom <= 72 || rect.top > innerHeight) continue;
    if (!closest || Math.abs(rect.top - line) < Math.abs(closest.top - line)) {
      closest = {node, top:rect.top, path:location.pathname};
    }
  }
  return closest;
}

export function LanguageProvider({children}: {children: ReactNode}) {
  const [language,setCurrent] = useState<Language>('en');
  const anchor = useRef<ReadingAnchor | null>(null);
  const hydrated = useRef(false);
  useLayoutEffect(() => {
    if (!hydrated.current) {
      hydrated.current = true;
      if (document.documentElement.dataset.siteLanguage === 'zh' && language === 'en') {
        setCurrent('zh');
        return;
      }
    }
    document.documentElement.lang = language === 'zh' ? 'zh-Hans' : 'en';
    document.documentElement.dataset.siteLanguage = language;
    const saved = anchor.current;
    anchor.current = null;
    if (!saved) return;
    const controller = new AbortController();
    let frame = 0;
    const cancel = () => { controller.abort(); cancelAnimationFrame(frame); };
    // A user gesture or another navigation always owns the scroll position.
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'popstate']) {
      window.addEventListener(event, cancel, { capture: true, passive: true, signal: controller.signal });
    }
    const align = () => {
      if (controller.signal.aborted || !saved.node.isConnected || saved.path !== location.pathname) return;
      const drift = saved.node.getBoundingClientRect().top - saved.top;
      if (Math.abs(drift) > .5) window.scrollBy({top:drift, behavior:'instant'});
    };
    align();
    // The first layout discovers the new language's font subsets. Reconcile
    // their final metrics with the same paragraph after the font swap paints.
    frame = requestAnimationFrame(() => {
      void document.fonts.ready.then(() => {
        // Bilingual figures can change intrinsic size after their localized
        // SVG decodes. Listen briefly for layout changes above the paragraph.
        if (controller.signal.aborted) return;
        const article = saved.node.closest('article') ?? saved.node.closest('main');
        const observer = new ResizeObserver(align);
        if (article) observer.observe(article);
        const untilSettled = window.setTimeout(cancel, 1500);
        document.addEventListener('load', align, {capture:true, signal:controller.signal});
        controller.signal.addEventListener('abort', () => {
          observer.disconnect();
          window.clearTimeout(untilSettled);
        }, {once:true});
        frame = requestAnimationFrame(align);
      });
    });
    return cancel;
  }, [language]);
  function setLanguage(next: Language) {
    if (language === next) return;
    anchor.current = currentParagraph();
    try { localStorage.setItem('homepage-language', next); } catch {}
    setCurrent(next);
  }
  return <LanguageContext.Provider value={{language,setLanguage}}>{children}</LanguageContext.Provider>;
}
export function useLanguage() { return useContext(LanguageContext); }
export function Localized({en,zh}: {en:ReactNode; zh:ReactNode}) {
  return <><span data-language="en" lang="en">{en}</span><span data-language="zh" lang="zh-Hans">{zh}</span></>;
}
