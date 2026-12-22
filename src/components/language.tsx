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

function loadVisibleChinese() {
  if (
    typeof navigator !== 'undefined' &&
    /(Mac|iPhone|iPad)/i.test(navigator.platform || navigator.userAgent)
  ) {
    return;
  }
  const samples = new Map<string, Set<string>>();
  for (const block of document.querySelectorAll('main :is(h1, h2, h3, h4, p, figcaption, li)')) {
    const box = block.getBoundingClientRect();
    if (box.width === 0 || box.bottom <= 0 || box.top >= innerHeight) continue;
    const style = getComputedStyle(block);
    const family = style.fontFamily.match(/Noto Sans SC Variable/)?.[0];
    if (!family) continue;
    const font = `${style.fontWeight} 1rem "${family}"`;
    const characters = samples.get(font) ?? new Set<string>();
    const localized = block.querySelector('[data-language="zh"]');
    for (const character of (localized ?? block).textContent ?? '') {
      if (/[^\x00-\x7f]/.test(character)) characters.add(character);
    }
    samples.set(font, characters);
  }
  for (const [font, characters] of samples) {
    if (characters.size) void document.fonts.load(font, [...characters].join('')).catch(() => {});
  }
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
    const saved = anchor.current;
    anchor.current = null;
    if (saved) document.documentElement.dataset.languageAligning = '';
    document.documentElement.lang = language === 'zh' ? 'zh-Hans' : 'en';
    document.documentElement.dataset.siteLanguage = language;
    if (!saved) {
      if (language === 'zh') loadVisibleChinese();
      return;
    }
    const root = document.documentElement;
    const controller = new AbortController();
    const signals = { capture: true, passive: true, signal: controller.signal };
    let frame = 0;
    let alignedScroll = scrollY;
    const cancel = () => {
      controller.abort();
      cancelAnimationFrame(frame);
      delete root.dataset.languageAligning;
    };
    const align = () => {
      if (controller.signal.aborted || !saved.node.isConnected || saved.path !== location.pathname) return;
      const drift = saved.node.getBoundingClientRect().top - saved.top;
      if (Math.abs(drift) > .5) window.scrollBy({top:drift, behavior:'instant'});
      alignedScroll = scrollY;
    };
    const observer = new ResizeObserver(align);
    const article = saved.node.closest('article') ?? saved.node.closest('main');
    // Calibrate in layout before the new translation and after late font or
    // image changes. User scrolling ends the correction immediately.
    root.dataset.languageAligning = '';
    if (article) observer.observe(article);
    observer.observe(saved.node);
    const untilSettled = window.setTimeout(cancel, 1500);
    controller.signal.addEventListener('abort', () => {
      observer.disconnect();
      window.clearTimeout(untilSettled);
    }, {once:true});
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'popstate']) {
      window.addEventListener(event, cancel, signals);
    }
    window.addEventListener('keydown', event => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) cancel();
    }, signals);
    window.addEventListener('scroll', () => {
      if (Math.abs(scrollY - alignedScroll) > 1) cancel();
    }, signals);
    document.addEventListener('load', align, signals);
    document.fonts.addEventListener('loadingdone', align, { signal: controller.signal });
    align();
    frame = requestAnimationFrame(() => {
      if (language === 'zh') loadVisibleChinese();
      align();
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
