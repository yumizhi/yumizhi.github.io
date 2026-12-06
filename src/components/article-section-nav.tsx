'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { ChevronDown, List } from 'lucide-react';
import { Localized, useLanguage } from './language';
import './article-section-nav.css';

type Section = { id: string; en: string; zh: string };
type Copy = { en: string; zh: string };

function revealRow(row: HTMLElement, panel: HTMLElement) {
  const bottom = row.offsetTop + row.offsetHeight;
  if (row.offsetTop < panel.scrollTop) panel.scrollTop = row.offsetTop;
  else if (bottom > panel.scrollTop + panel.clientHeight) panel.scrollTop = bottom - panel.clientHeight;
}

export function ArticleSectionNav({ sections, label }: { sections: readonly Section[]; label: Copy }) {
  const { language } = useLanguage();
  const [active, setActive] = useState(sections[0]?.id);
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const jumping = useRef(false);
  const keyboardOpen = useRef(false);
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const panelId = useId();
  const current = sections.find(section => section.id === active);
  const toggleName = [language === 'zh' ? '目录' : 'Contents', current?.[language]].filter(Boolean).join(', ');

  function finishJump() {
    clearTimeout(settle.current);
    jumping.current = false;
    delete document.documentElement.dataset.sectionJump;
  }

  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id));
    const links = Array.from(list.current?.querySelectorAll('a') ?? []);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const wide = window.matchMedia('(min-width: 76rem)');
    let frame = 0;
    let lastCurrent = -1;

    function update() {
      frame = 0;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
      const y = Math.max(0, Math.min(maxScroll, scrollY));
      const rootInset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const stops = targets.map(target => {
        if (!target) return Infinity;
        const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
        return Math.max(0, Math.min(maxScroll, target.getBoundingClientRect().top + scrollY - margin - rootInset));
      });
      const i = Math.max(0, stops.findLastIndex(stop => stop <= y + 2));
      const current = links[i];
      if (!current) return;
      setActive(sections[i].id);
      const tree = list.current!;
      if (!tree.getClientRects().length) return;
      const middle = (node: HTMLElement) => node.offsetTop + node.offsetHeight / 2;
      const next = links[i + 1];
      const fraction = next && stops[i + 1] > stops[i] && !reduced.matches
        ? Math.max(0, Math.min(1, (y - stops[i]) / (stops[i + 1] - stops[i]))) : 0;
      const position = middle(current) + (next ? (middle(next) - middle(current)) * fraction : 0);
      tree.style.setProperty('--toc-position', position + 'px');
      if (lastCurrent !== i && panel.current) revealRow(current, panel.current);
      lastCurrent = i;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function scroll() {
      schedule();
      if (jumping.current) {
        clearTimeout(settle.current);
        settle.current = setTimeout(finishJump, 180);
      }
    }
    function interrupt() {
      if (!jumping.current) return;
      finishJump();
      window.scrollTo({ top: scrollY, behavior: 'instant' });
    }
    function keyboard(event: KeyboardEvent) {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ', 'Escape'].includes(event.key)) interrupt();
      if (event.key === 'Escape' && nav.current?.dataset.open === 'true') {
        setOpen(false);
        toggle.current?.focus({ preventScroll: true });
      }
    }
    function outside(event: PointerEvent) {
      interrupt();
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    }
    function layoutChange() {
      setOpen(false);
      schedule();
    }
    const observer = new ResizeObserver(schedule);
    for (const node of [list.current, document.body, ...targets]) if (node) observer.observe(node);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('wheel', interrupt, { passive: true });
    window.addEventListener('touchstart', interrupt, { passive: true });
    window.addEventListener('pointerdown', outside, { passive: true });
    window.addEventListener('keydown', keyboard);
    wide.addEventListener('change', layoutChange);
    reduced.addEventListener('change', schedule);
    update();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      finishJump();
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('wheel', interrupt);
      window.removeEventListener('touchstart', interrupt);
      window.removeEventListener('pointerdown', outside);
      window.removeEventListener('keydown', keyboard);
      wide.removeEventListener('change', layoutChange);
      reduced.removeEventListener('change', schedule);
    };
  }, [sections]);

  useLayoutEffect(() => {
    if (!open || !panel.current || !nav.current) return;
    function place() {
      const box = panel.current!;
      const origin = nav.current!.getBoundingClientRect();
      const left = Math.max(8, Math.min(origin.right - box.offsetWidth, innerWidth - box.offsetWidth - 8));
      box.style.setProperty('--toc-left', left - origin.left + 'px');
      box.style.setProperty('--toc-room', Math.max(80, innerHeight - origin.bottom - 16) + 'px');
    }
    place();
    const selected = panel.current.querySelector<HTMLElement>('[aria-current]');
    if (selected) revealRow(selected, panel.current);
    if (keyboardOpen.current) {
      keyboardOpen.current = false;
      const first = panel.current.querySelector('a');
      first?.focus({ preventScroll: true });
      if (first) revealRow(first, panel.current);
    }
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [open]);

  function navigate(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(id);
    if (!target) return;
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    setOpen(false);
    // Keep native fragment navigation, including hashchange, focus and Back/Forward.
    jumping.current = true;
    document.documentElement.dataset.sectionJump = '';
    clearTimeout(settle.current);
    settle.current = setTimeout(finishJump, 350);
  }

  return <nav ref={nav} className="article-section-nav" aria-label={label[language]} data-open={open}
    onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <span className="toc-heading"><Localized en="On this page" zh="本页目录" /></span>
    <button ref={toggle} className="toc-toggle" type="button" aria-label={toggleName} aria-expanded={open} aria-controls={panelId}
      onClick={event => {
        keyboardOpen.current = !open && event.detail === 0;
        setOpen(!open);
      }}>
      <List size={15} aria-hidden="true" /><span className="toc-label"><Localized en="Contents" zh="目录" /></span>{current && <span className="toc-current" aria-hidden="true"> · {current[language]}</span>}<ChevronDown size={12} aria-hidden="true" />
    </button>
    <div className="toc-panel" ref={panel} id={panelId}>
      <ol className="toc-links" ref={list} onKeyDown={event => {
        const links = Array.from(event.currentTarget.querySelectorAll('a'));
        const i = links.indexOf(document.activeElement as HTMLAnchorElement);
        if (i < 0) return;
        const destination: Record<string,number> = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: links.length - 1 };
        if (!(event.key in destination)) return;
        event.preventDefault();
        const next = links[Math.max(0, Math.min(links.length - 1, destination[event.key]))];
        next.focus({preventScroll:true});
        if (panel.current) revealRow(next, panel.current);
      }}>
        {sections.map(section => <li key={section.id}><a href={'#' + section.id}
          aria-current={section.id === active ? 'location' : undefined}
          onClick={event => navigate(event, section.id)}><Localized en={section.en} zh={section.zh} /></a></li>)}
      </ol>
    </div>
    <noscript><style>{'.article-section-nav .toc-toggle{display:none}.article-section-nav .toc-panel{display:block;position:static;max-height:12rem;overflow:auto}'}</style></noscript>
  </nav>;
}
