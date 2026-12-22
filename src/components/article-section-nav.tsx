'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { ChevronDown, List } from 'lucide-react';
import { Localized, useLanguage } from './language';
import './article-section-nav.css';

type Section = { id: string; en: string; zh: string };
type Copy = { en: string; zh: string };

function sectionScrollTop(target: HTMLElement, rootInset: number, maxScroll: number) {
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  return Math.max(0, Math.min(maxScroll, target.getBoundingClientRect().top + scrollY - margin - rootInset));
}

const sectionJumpDuration = 150;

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
  const jumpFrame = useRef(0);
  const jumpHash = useRef('');
  const landing = useRef<Animation | null>(null);
  const keyboardOpen = useRef(false);
  const panelId = useId();
  const current = sections.find(section => section.id === active);
  const toggleId = useId();

  function cancelJump() {
    cancelAnimationFrame(jumpFrame.current);
    jumpFrame.current = 0;
    jumpHash.current = '';
    landing.current?.cancel();
    landing.current = null;
  }

  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id));
    const links = Array.from(list.current?.querySelectorAll('a') ?? []);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const wide = window.matchMedia('(min-width: 76rem) and (min-height: 30rem)');
    let frame = 0;
    let lastCurrent = -1;

    function update() {
      frame = 0;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
      const y = Math.max(0, Math.min(maxScroll, scrollY));
      const rootInset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const stops = targets.map(target => target ? sectionScrollTop(target, rootInset, maxScroll) : Infinity);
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
    function keyboard(event: KeyboardEvent) {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ', 'Escape'].includes(event.key)) cancelJump();
      if (event.key === 'Escape' && nav.current?.dataset.open === 'true') {
        setOpen(false);
        toggle.current?.focus({ preventScroll: true });
      }
    }
    function outside(event: PointerEvent) {
      cancelJump();
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    }
    function layoutChange() {
      setOpen(false);
      schedule();
    }
    function traversal() {
      if (location.hash !== jumpHash.current) cancelJump();
    }
    const observer = new ResizeObserver(schedule);
    for (const node of [list.current, document.body, ...targets]) if (node) observer.observe(node);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('wheel', cancelJump, { passive: true });
    window.addEventListener('touchstart', cancelJump, { passive: true });
    window.addEventListener('pointerdown', outside, { passive: true });
    window.addEventListener('keydown', keyboard);
    window.addEventListener('popstate', traversal);
    wide.addEventListener('change', layoutChange);
    reduced.addEventListener('change', schedule);
    reduced.addEventListener('change', cancelJump);
    update();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      cancelJump();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('wheel', cancelJump);
      window.removeEventListener('touchstart', cancelJump);
      window.removeEventListener('pointerdown', outside);
      window.removeEventListener('keydown', keyboard);
      window.removeEventListener('popstate', traversal);
      wide.removeEventListener('change', layoutChange);
      reduced.removeEventListener('change', schedule);
      reduced.removeEventListener('change', cancelJump);
    };
  }, [sections]);

  useLayoutEffect(() => {
    if (!open || !panel.current || !nav.current) return;
    function place() {
      const box = panel.current!;
      const origin = nav.current!.getBoundingClientRect();
      const left = Math.max(8, Math.min(origin.right - box.offsetWidth, innerWidth - box.offsetWidth - 8));
      box.style.setProperty('--toc-left', left - origin.left + 'px');
      box.style.setProperty('--toc-room', Math.max(48, innerHeight - origin.bottom - 12) + 'px');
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
    // The floating rail can finish resizing while the menu is already open.
    const resize = new ResizeObserver(place);
    resize.observe(nav.current.closest('.reading-layout-tools') ?? nav.current);
    window.addEventListener('resize', place);
    return () => {
      resize.disconnect();
      window.removeEventListener('resize', place);
    };
  }, [open]);

  function navigate(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(id);
    if (!target) return;
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    setOpen(false);
    cancelJump();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const hash = event.currentTarget.hash;
    jumpHash.current = hash;
    const from = scrollY;
    const root = document.documentElement;
    const rootInset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const to = sectionScrollTop(target, rootInset, root.scrollHeight - innerHeight);
    const masthead = document.querySelector('.work-reader-sticky .reading-layout-tools');
    const siteHeader = document.querySelector('.site-header');
    const visibleHeight = innerHeight - Math.max(
      masthead && getComputedStyle(masthead).position !== 'absolute' ? masthead.getBoundingClientRect().height : 0,
      siteHeader?.getBoundingClientRect().height ?? 0,
    );
    const distance = Math.abs(to - from);

    // Nearby jumps scroll directly from the current position without the
    // browser's 1-frame jump-then-snap-back flash.
    if (distance <= visibleHeight / 2) {
      event.preventDefault();
      if (location.hash !== hash) {
        const oldURL = location.href;
        const state = history.state ? { ...history.state } : null;
        if (state) {
          delete state.publicationEntry;
          delete state.publicationDepth;
        }
        history.pushState(state, '', hash);
        window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL, newURL: location.href }));
      }
      target.focus({ preventScroll: true });
      if (distance <= 2) {
        window.scrollTo({ top: to, behavior: 'instant' });
        return;
      }
      const start = performance.now();
      function step(now: number) {
        const progress = Math.max(0, Math.min(1, (now - start) / sectionJumpDuration));
        const eased = 1 - (1 - progress) ** 3;
        window.scrollTo({ top: from + (to - from) * eased, behavior: 'instant' });
        jumpFrame.current = progress < 1 ? requestAnimationFrame(step) : 0;
      }
      jumpFrame.current = requestAnimationFrame(step);
      return;
    }

    // Distant jumps use the anchor's native fragment landing and mark the heading.
    jumpFrame.current = requestAnimationFrame(() => {
      jumpFrame.current = 0;
      if (location.hash !== hash) return;
      const heading = target.matches('h2, h3, h4, figcaption')
        ? target : target.querySelector('h2, h3, h4, figcaption');
      if (heading) {
        landing.current = heading.animate([
          { boxShadow: '-3px 0 0 -1px var(--nju)', offset: 0 },
          { boxShadow: '-3px 0 0 -1px var(--nju)', offset: .4 },
          { boxShadow: '0 0 0 -1px transparent' },
        ], { duration: 320, easing: 'ease-out' });
      }
    });
  }

  return <nav ref={nav} className="article-section-nav" aria-label={label[language]} data-open={open}
    onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <span className="toc-heading"><Localized en="On this page" zh="本页目录" /></span>
    <button ref={toggle} className="toc-toggle" type="button" aria-labelledby={toggleId} aria-expanded={open} aria-controls={panelId}
      onClick={event => {
        keyboardOpen.current = !open && event.detail === 0;
        setOpen(!open);
      }}>
      <List size={15} aria-hidden="true" /><span id={toggleId}><span className="toc-label"><Localized en="Contents" zh="目录" /></span>{current && <span className="toc-current"> · <Localized en={current.en} zh={current.zh} /></span>}</span><ChevronDown size={12} aria-hidden="true" />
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
