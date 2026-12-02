'use client';

import { useLayoutEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { motionTokens } from '@/lib/motion';

type Origin = { slug: string; url: string; offset: number; linkIndex: number };
type Capture = { rect: DOMRect; font: string; weight: string; color: string; spacing: string; text: string };
type Plate = { src: string; left: number; top: number; width: number; height: number };
type Intent = { media?: Plate; slug: string; path: string; source?: Capture; origin: Origin; returning: boolean };

const paperSlug = (path: string) => path.match(/\/research\/([\w-]+)\/?$/)?.[1];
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

function movePlate(from: Plate | undefined, image: HTMLImageElement | null) {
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
  const timing = { duration: motionTokens.layout * 1000, easing: 'cubic-bezier(.22,1,.36,1)' };
  const transform = `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})`;
  const move = clone.animate([{ transform: 'none' }, { transform }], timing);
  const reveal = image.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: .7 }, { opacity: 1 }], timing);
  function clean() { move.onfinish = null; move.cancel(); reveal.cancel(); clone.remove(); }
  move.onfinish = clean;
  return clean;
}

/* Capture only the participating title. Its old line breaks stay intact while the
   new typesetting arrives. Normal links own navigation, including prefetching. */
function reveal(old: Capture | undefined, heading: HTMLElement | null) {
  if (!old || !heading || reduce()) return () => {};
  const rect = heading.getBoundingClientRect();
  if (!rect.width || rect.top >= innerHeight || rect.bottom < 0) return () => {};
  const ghost = document.createElement('div');
  ghost.setAttribute('aria-hidden', 'true');
  ghost.inert = true;
  ghost.textContent = old.text;
  Object.assign(ghost.style, { position: 'fixed', zIndex: '8', pointerEvents: 'none', left: old.rect.left + 'px',
    top: old.rect.top + 'px', width: old.rect.width + 'px', font: old.font, fontWeight: old.weight,
    letterSpacing: old.spacing, color: old.color, overflow: 'hidden', height: old.rect.height + 'px', margin: '0' });
  document.body.append(ghost);
  const dx = rect.left - old.rect.left;
  const dy = rect.top - old.rect.top;
  const options = { duration: motionTokens.navigation.duration * 1000, easing: 'cubic-bezier(.22,1,.36,1)' };
  const outgoing = ghost.animate([{ opacity: 1, transform: 'translate(0,0)' },
    { opacity: 0, transform: `translate(${dx}px,${dy}px)` }], options);
  const incoming = heading.animate([{ opacity: 0, transform: `translate(${-dx}px,${-dy}px)` },
    { opacity: 1, transform: 'translate(0,0)' }], options);
  function clean() { outgoing.onfinish = null; outgoing.cancel(); incoming.cancel(); ghost.remove(); }
  outgoing.onfinish = clean;
  return clean;
}

export function PublicationNavigation() {
  const pathname = usePathname();
  const intent = useRef<Intent | null>(null);
  const cleanup = useRef<() => void>(() => {});
  const cancel = () => { intent.current = null; cleanup.current(); cleanup.current = () => {}; };

  useLayoutEffect(() => {
    function click(event: MouseEvent) {
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]');
      if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        link.target === '_blank' || link.hasAttribute('download')) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      cancel();
      const slug = paperSlug(url.pathname);
      const entry = slug && listEntry(slug);
      const heading = entry && entryHeading(entry);
      if (slug && entry && heading && entry.contains(link)) {
        const origin: Origin = { slug, url: localUrl(), offset: heading.getBoundingClientRect().top,
          linkIndex: Array.from(entry.querySelectorAll('a')).indexOf(link) };
        history.replaceState({ ...history.state, publicationEntry: origin }, '');
        intent.current = { slug, path: url.pathname, origin, source: capture(heading), media: visiblePlate(marginPlate(slug)), returning: false };
      } else if (link.matches('.paper-masthead-back, .tide-paper-footer > a:first-child')) {
        const origin: Origin | undefined = history.state?.publicationOrigin;
        if (origin && new URL(origin.url, location.origin).pathname === url.pathname) {
          // This history entry was created directly from the recorded list/home.
          event.preventDefault();
          history.back();
        }
      }
    }
    function pop(event: PopStateEvent) {
      cancel();
      const detail = document.querySelector<HTMLElement>('.editorial-paper[data-study]');
      const origin: Origin | undefined = event.state?.publicationEntry ?? event.state?.publicationOrigin;
      if (!origin) return;
      if (detail?.dataset.study === origin.slug && origin.url === localUrl()) {
        intent.current = { slug: origin.slug, path: location.pathname, origin, returning: true, source: capture(detail.querySelector('h1')), media: visiblePlate(detail.querySelector('#paper-feature .paper-feature-image img')) };
      } else if (paperSlug(location.pathname) === origin.slug) {
        intent.current = { slug: origin.slug, path: location.pathname, origin, returning: false, source: capture(entryHeading(listEntry(origin.slug))), media: visiblePlate(marginPlate(origin.slug)) };
      }
    }
    function interrupt() { cleanup.current(); cleanup.current = () => {}; }
    document.addEventListener('click', click, true);
    window.addEventListener('popstate', pop);
    window.addEventListener('wheel', interrupt, { passive: true });
    window.addEventListener('touchstart', interrupt, { passive: true });
    window.addEventListener('pagehide', cancel);
    return () => {
      document.removeEventListener('click', click, true); window.removeEventListener('popstate', pop);
      window.removeEventListener('wheel', interrupt); window.removeEventListener('touchstart', interrupt); window.removeEventListener('pagehide', cancel);
      cancel();
    };
  }, []);

  useLayoutEffect(() => {
    const next = intent.current;
    if (!next || next.path !== location.pathname) { cancel(); return; }
    if (!next.returning) history.replaceState({ ...history.state, publicationOrigin: next.origin }, '');
    let frame = 0;
    let attempts = 0;
    function finish() {
      if (!next || next !== intent.current) return;
      const entry = listEntry(next.slug);
      const heading = next.returning ? entryHeading(entry) : document.querySelector<HTMLElement>(`.editorial-paper[data-study="${next.slug}"] h1`);
      const pendingIndex = next.returning && document.querySelector('[data-research-ready="false"]');
      if ((!heading || pendingIndex) && attempts++ < 60) { frame = requestAnimationFrame(finish); return; }
      if (next.returning && heading && entry) {
        window.scrollBy({ top: heading.getBoundingClientRect().top - next.origin.offset, behavior: 'instant' });
        const focus = entry.querySelectorAll('a')[next.origin.linkIndex];
        (focus ?? heading.querySelector<HTMLElement>('a'))?.focus({ preventScroll: true });
      }
      const titleCleanup = reveal(next.source, heading);
      const image = next.returning ? marginPlate(next.slug) : document.querySelector<HTMLImageElement>('#paper-feature .paper-feature-image img');
      const plateCleanup = movePlate(next.media, image);
      cleanup.current = () => { titleCleanup(); plateCleanup(); };
      intent.current = null;
    }
    frame = requestAnimationFrame(finish);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
  return null;
}
