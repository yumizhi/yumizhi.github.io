'use client';

import { createContext, useContext, useLayoutEffect, useRef, type ReactNode } from 'react';
import { asset } from '@/lib/paths';
import { usePathname } from 'next/navigation';
import { motionTokens } from '@/lib/motion';

type Origin = { slug: string; url: string; offset: number; linkIndex: number | null; key?: string; keyboard?: boolean };
type HistoryNavigation = { currentEntry?: { key: string }; entries(): { key: string }[]; traverseTo(key: string): unknown };
const navigation = () => (window as Window & { navigation?: HistoryNavigation }).navigation;
const SearchNavigation = createContext<((href: string) => void) | null>(null);
export const useSearchNavigation = () => useContext(SearchNavigation);
type Capture = { rect: DOMRect; font: string; weight: string; color: string; spacing: string; text: string };
type Plate = { src: string; left: number; top: number; width: number; height: number };
type Intent = { media?: Plate; slug: string; path: string; source?: Capture; origin: Origin; returning: boolean };

const researchRoot = asset('/research/');
const paperSlug = (path: string) => path.startsWith(researchRoot) ? path.slice(researchRoot.length).match(/^([\w-]+)\/?$/)?.[1] : undefined;
const localUrl = () => location.pathname + location.search + location.hash;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const listEntry = (slug: string) => document.querySelector<HTMLElement>(`[data-paper="${slug}"], [aria-labelledby="home-${slug}-title"]`);
const entryHeading = (entry: HTMLElement | null) => entry?.querySelector<HTMLElement>('h2, h3') ?? null;

function capture(heading: HTMLElement | null): Capture | undefined {
  if (!heading || reduce() || typeof heading.animate !== 'function') return;
  const rect = heading.getBoundingClientRect();
  if (!rect.width || rect.top >= innerHeight || rect.bottom < 0) return;
  const css = getComputedStyle(heading);
  return { rect, font: css.font, weight: css.fontWeight, color: css.color, spacing: css.letterSpacing, text: heading.innerText };
}

function visiblePlate(image: HTMLImageElement | null): Plate | undefined {
  if (!image || reduce() || !image.complete || !image.naturalWidth) return;
  const rect = image.getBoundingClientRect();
  if (!rect.width || rect.top > innerHeight - 40 || rect.bottom < 40) return;
  const scale = Math.min(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  return { src: image.currentSrc, left: rect.left + (rect.width - width) / 2, top: rect.top + (rect.height - height) / 2, width, height };
}

function marginPlate(slug: string) {
  return document.querySelector<HTMLImageElement>(`.publication-margin [data-visible=true] img[data-shown=true][data-slug="${slug}"]`);
}

function movePlate(from: Plate | undefined, image: HTMLImageElement | null, moving: { plate?: HTMLImageElement }) {
  const to = visiblePlate(image);
  if (!image || !from || !to || to.src !== from.src || !image.animate) return () => {};
  const clone = new Image();
  clone.alt = '';
  clone.inert = true;
  clone.src = from.src;
  Object.assign(clone.style, { position: 'fixed', pointerEvents: 'none', zIndex: '7',
    top: from.top + 'px', left: from.left + 'px', width: from.width + 'px', height: from.height + 'px',
    maxWidth: 'none', transformOrigin: '0 0' });
  document.body.append(clone);
  moving.plate = clone;
  const timing = { duration: motionTokens.layout * 1000, easing: 'cubic-bezier(.22,1,.36,1)' };
  const transform = `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})`;
  const move = clone.animate([{ transform: 'none' }, { transform }], timing);
  // The travelling image owns the pixels until it meets the destination.
  const reveal = image.animate([{ opacity: 0 }, { opacity: 0 }], { ...timing, fill: 'forwards' });
  function clean() { move.onfinish = null; move.cancel(); reveal.cancel(); clone.remove(); delete moving.plate; }
  move.onfinish = clean;
  return clean;
}

/* Preserve the old line breaks during the short exchange inside the new heading. */
function reveal(old: Capture | undefined, heading: HTMLElement | null, moving: { title?: HTMLElement }) {
  if (!old || !heading || reduce()) return () => {};
  const rect = heading.getBoundingClientRect();
  if (!rect.width || rect.top >= innerHeight || rect.bottom < 0) return () => {};
  const crop = document.createElement('div');
  crop.inert = true;
  crop.setAttribute('aria-hidden', 'true');
  Object.assign(crop.style, { position: 'fixed', zIndex: '8', pointerEvents: 'none', overflow: 'hidden',
    left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: rect.height + 'px' });
  const ghost = document.createElement('div');
  ghost.textContent = old.text;
  Object.assign(ghost.style, { width: old.rect.width + 'px', font: old.font, fontWeight: old.weight,
    letterSpacing: old.spacing, color: old.color, height: old.rect.height + 'px', margin: '0' });
  crop.append(ghost);
  document.body.append(crop);
  moving.title = ghost;
  // Long titles have different line breaks in the two settings. Confine their
  // exchange to the heading aperture so letters never travel across the byline.
  const limit = (distance: number) => Math.min(16, Math.max(-16, distance));
  const dx = limit(old.rect.left - rect.left);
  const dy = limit(old.rect.top - rect.top);
  const options = { duration: motionTokens.navigation.duration * 1000, easing: 'linear' };
  const outgoing = ghost.animate([{ opacity: .9, transform: `translate(${dx}px,${dy}px)` },
    { opacity: 0, transform: 'translate(0,0)', offset: .34 }, { opacity: 0 }], options);
  const incoming = heading.animate([{ opacity: 0 }, { opacity: 0, offset: .30 }, { opacity: 1, offset: .82 }, { opacity: 1 }], options);
  function clean() { outgoing.onfinish = null; outgoing.cancel(); incoming.cancel(); crop.remove(); delete moving.title; }
  outgoing.onfinish = clean;
  return clean;
}

export function PublicationNavigation({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const intent = useRef<Intent | null>(null);
  const cleanup = useRef<() => void>(() => {});
  const moving = useRef<{ slug?: string; title?: HTMLElement; plate?: HTMLImageElement }>({});
  const reader = useRef<{ origin: Origin; depth: number } | null>(null);
  const cancel = () => { intent.current = null; cleanup.current(); moving.current = {}; cleanup.current = () => {}; };

  function depart(url: URL, origin: Origin, heading: HTMLElement | null) {
    origin.key = navigation()?.currentEntry?.key;
    history.replaceState({ ...history.state, publicationEntry: origin }, '');
    intent.current = { slug: origin.slug, path: url.pathname, origin, source: capture(heading),
      media: heading ? visiblePlate(marginPlate(origin.slug)) : undefined, returning: false };
  }
  function search(href: string) {
    const url = new URL(asset(href), location.href);
    cancel();
    const slug = paperSlug(url.pathname);
    if (url.origin === location.origin && slug && url.pathname !== location.pathname) {
      depart(url, { slug, url: localUrl(), offset: scrollY, linkIndex: null, keyboard: true }, null);
    }
  }

  useLayoutEffect(() => {
    function click(event: MouseEvent) {
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]');
      if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      if (link.matches('.paper-masthead-back, .tide-paper-footer > a:first-child')) {
        const current = reader.current;
        if (current && new URL(current.origin.url, location.origin).pathname === url.pathname) {
          event.preventDefault();
          const nav = navigation();
          if (current.origin.key && nav?.entries().some(entry => entry.key === current.origin.key)) nav.traverseTo(current.origin.key);
          else history.go(-current.depth);
          return;
        }
      }
      cancel();
      const slug = paperSlug(url.pathname);
      const entry = slug && listEntry(slug);
      const heading = entry && entryHeading(entry);
      if (slug && entry && heading && entry.contains(link)) {
        depart(url, { slug, url: localUrl(), offset: heading.getBoundingClientRect().top, keyboard: event.detail === 0,
          linkIndex: Array.from(entry.querySelectorAll('a')).indexOf(link) }, heading);
      }
    }
    function pop(event: PopStateEvent) {
      const detail = document.querySelector<HTMLElement>('.editorial-paper[data-study]');
      if (detail && detail.dataset.study === paperSlug(location.pathname)) { cancel(); return; }
      const departure = event.state?.publicationEntry as Origin | undefined;
      const returning = departure && detail?.dataset.study === departure.slug && departure.url === localUrl();
      const origin: Origin | undefined = returning ? departure : event.state?.publicationOrigin;
      if (!origin || (!returning && paperSlug(location.pathname) !== origin.slug)) { cancel(); return; }
      // Sample the presentation before cancelling a flight so reversal starts at its
      // current position. A palette result has no counterpart in the reading layout.
      const flight = moving.current.slug === origin.slug ? moving.current : {};
      let from = returning ? detail?.querySelector<HTMLElement>('h1') ?? null : entryHeading(listEntry(origin.slug));
      if (flight.title?.isConnected && Number(getComputedStyle(flight.title).opacity) > .5) from = flight.title;
      const plate = flight.plate?.isConnected ? flight.plate : returning ? detail?.querySelector<HTMLImageElement>('#paper-feature .paper-feature-image img') ?? null : marginPlate(origin.slug);
      const source = origin.linkIndex === null ? undefined : capture(from);
      const media = origin.linkIndex === null ? undefined : visiblePlate(plate);
      cancel();
      intent.current = { slug: origin.slug, path: location.pathname, origin, returning: Boolean(returning), source, media };
    }
    function hashChange() {
      const current = reader.current;
      if (!current || paperSlug(location.pathname) !== current.origin.slug) return;
      const depth = history.state?.publicationDepth ?? current.depth + 1;
      reader.current = { ...current, depth };
      history.replaceState({ ...history.state, publicationOrigin: current.origin, publicationDepth: depth }, '');
    }
    function interrupt() {
      if (!moving.current.slug) return;
      cleanup.current(); moving.current = {}; cleanup.current = () => {};
    }
    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
    const motionChanged = () => { if (motionPreference.matches) interrupt(); };
    motionPreference.addEventListener('change', motionChanged);
    document.addEventListener('click', click, true);
    window.addEventListener('popstate', pop);
    window.addEventListener('hashchange', hashChange);
    window.addEventListener('wheel', interrupt, { passive: true });
    window.addEventListener('touchmove', interrupt, { passive: true });
    window.addEventListener('pagehide', cancel);
    return () => {
      motionPreference.removeEventListener('change', motionChanged);
      document.removeEventListener('click', click, true); window.removeEventListener('popstate', pop);
      window.removeEventListener('hashchange', hashChange); window.removeEventListener('wheel', interrupt);
      window.removeEventListener('touchmove', interrupt); window.removeEventListener('pagehide', cancel);
      cancel();
    };
  }, []);

  useLayoutEffect(() => {
    const next = intent.current;
    reader.current = history.state?.publicationOrigin ? { origin: history.state.publicationOrigin, depth: history.state.publicationDepth ?? 1 } : null;
    if (!next || next.path !== location.pathname) { cancel(); return; }
    if (!next.returning) {
      reader.current = { origin: next.origin, depth: history.state?.publicationDepth ?? 1 };
      history.replaceState({ ...history.state, publicationOrigin: next.origin, publicationDepth: reader.current.depth }, '');
    }
    let frame = 0;
    let attempts = 0;
    function finish() {
      if (!next || next !== intent.current) return;
      const palette = next.origin.linkIndex === null;
      const entry = listEntry(next.slug);
      const heading = next.returning ? entryHeading(entry) : document.querySelector<HTMLElement>(`.editorial-paper[data-study="${next.slug}"] h1`);
      const pendingIndex = next.returning && document.querySelector('[data-research-ready="false"]');
      if (((!heading && !(next.returning && palette)) || pendingIndex) && attempts++ < 60) { frame = requestAnimationFrame(finish); return; }
      if (next.returning && palette) {
        window.scrollTo({ top: next.origin.offset, behavior: 'instant' });
        document.getElementById('site-search-trigger')?.focus({ preventScroll: true });
      } else if (next.returning && heading && entry && next.origin.linkIndex !== null) {
        window.scrollBy({ top: heading.getBoundingClientRect().top - next.origin.offset, behavior: 'instant' });
        const focus = entry.querySelectorAll('a')[next.origin.linkIndex];
        (focus ?? heading.querySelector<HTMLElement>('a'))?.focus({ preventScroll: true });
      } else if (heading && next.origin.keyboard) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
      moving.current = { slug: next.slug };
      const titleCleanup = reveal(next.source, heading, moving.current);
      let plateCleanup = () => {};
      let mediaFrame = 0;
      let tries = 0;
      const flight = moving.current;
      function settlePlate() {
        if (!next?.media || flight !== moving.current) return;
        const image = next.returning ? marginPlate(next.slug) : document.querySelector<HTMLImageElement>('#paper-feature .paper-feature-image img');
        // Focus activates the returning row. Give a cached decode up to four frames
        // without delaying the route, scroll restoration or keyboard input.
        if (next.returning && !image && ++tries <= 4) mediaFrame = requestAnimationFrame(settlePlate);
        else plateCleanup = movePlate(next.media, image, flight);
      }
      settlePlate();
      cleanup.current = () => { cancelAnimationFrame(mediaFrame); titleCleanup(); plateCleanup(); };
      intent.current = null;
    }
    frame = requestAnimationFrame(finish);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
  return <SearchNavigation.Provider value={search}>{children}</SearchNavigation.Provider>;
}
