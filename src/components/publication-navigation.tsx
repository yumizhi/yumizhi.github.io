'use client';

import { createContext, useContext, useLayoutEffect, useRef, type ReactNode } from 'react';
import { jumpToSection } from './section-navigation';
import { asset } from '@/lib/paths';
import { usePathname } from 'next/navigation';
type Origin = { slug: string; url: string; offset: number; linkIndex: number | null; key?: string; keyboard?: boolean; focusId?: string; href?: string; occurrence?: number };
type HistoryNavigation = EventTarget & { currentEntry?: { key: string }; entries(): { key: string }[]; traverseTo(key: string): unknown };
const navigation = () => (window as Window & { navigation?: HistoryNavigation }).navigation;
const SearchNavigation = createContext<((href: string) => void) | null>(null);
export const useSearchNavigation = () => useContext(SearchNavigation);
type Plate = { radius: number; identity: string; src: string; left: number; top: number; width: number; height: number };
type Intent = { media?: Plate; slug: string; path: string; locate?: boolean; origin: Origin; returning: boolean };

const workRoot = (kind: string) => asset('/' + kind + '/');
const workSlug = (path: string) => {
  for (const kind of ['research', 'projects']) {
    const prefix = workRoot(kind);
    if (path.startsWith(prefix)) {
      const match = path.slice(prefix.length).match(/^([\w-]+)(\/architecture)?\/?$/);
      return match ? match[1] + (match[2] && kind === 'projects' ? '-architecture' : '') : undefined;
    }
  }
};
const localUrl = () => location.pathname + location.search + location.hash;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const listEntry = (slug: string) => document.querySelector<HTMLElement>(`[data-paper="${slug}"], article[data-project="${slug}"], [aria-labelledby="home-${slug}-title"]`);
const detailWork = () => document.querySelector<HTMLElement>('article[data-work]');
const matchingLinks = (href: string) => Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href]')).filter(a => a.href === href);
const entryHeading = (entry: HTMLElement | null) => entry?.querySelector<HTMLElement>('h2, h3') ?? null;

// Mark the selected work at its first line. Only the margin mark moves;
// long titles keep their final line breaks throughout the handoff.
function visibleHeading(node: HTMLElement | null) {
  if (!node || reduce()) return;
  const rect = node.getBoundingClientRect();
  if (rect.width && rect.top >= 0 && rect.top < innerHeight - 26) return rect;
}

function locate(node: HTMLElement | null, arriving: boolean) {
  const box = visibleHeading(node);
  if (!box || !node || !node.animate) return;
  const height = Math.min(30, parseFloat(getComputedStyle(node).fontSize) * .94);
  const mark = document.createElement('span');
  mark.setAttribute('aria-hidden', 'true');
  mark.dataset.workLocator = '';
  Object.assign(mark.style, {
    position:'absolute', pointerEvents:'none', zIndex:'6', width:'3px', height:height+'px',
    borderRadius:'2px', background:'var(--nju)', left:Math.max(3,box.left-12)+'px',
    top:(scrollY+box.top+height*.21)+'px', transformOrigin:arriving?'center top':'center bottom',
  });
  document.body.append(mark);
  const motion = mark.animate(arriving
    ? [{transform:'scaleY(.55)'},{transform:'scaleY(1)',offset:.32},{transform:'scaleY(0)'}]
    : [{transform:'scaleY(0)'},{transform:'scaleY(.65)'}],
    {id:'work-locator', duration:arriving?210:90, easing:'cubic-bezier(.2,.8,.2,1)',fill:'both'});
  const clear = () => { motion.cancel(); mark.remove(); };
  if (arriving) motion.onfinish = clear;
  else {
    // Let the normal loading state take over on a slow connection.
    const timeout = window.setTimeout(clear, 350);
    return () => { window.clearTimeout(timeout); clear(); };
  }
  return clear;
}

function visiblePlate(image: HTMLImageElement | null): Plate | undefined {
  if (!image || reduce() || !image.complete || !image.naturalWidth) return;
  const rect = image.getBoundingClientRect();
  if (!rect.width || !rect.height || rect.top > innerHeight - 40 || rect.bottom < 40) return;
  if (typeof image.checkVisibility === 'function' && !image.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return;
  if (Number(getComputedStyle(image).opacity) < .95) return;
  if (getComputedStyle(image).objectFit === 'cover' && Math.abs(rect.width / rect.height - image.naturalWidth / image.naturalHeight) > .03) return;
  // A cropped card and a full poster do not have the same painted frame.
  for (let parent = image.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    if (!/(hidden|clip|auto|scroll)/.test(getComputedStyle(parent).overflow)) continue;
    const clip = parent.getBoundingClientRect();
    if (rect.left < clip.left - 2 || rect.right > clip.right + 2 || rect.top < clip.top - 2 || rect.bottom > clip.bottom + 2) return;
  }
  const scale = Math.min(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  return { radius: parseFloat(getComputedStyle(image).borderTopLeftRadius) || 0, identity: image.dataset.original || image.src, src: image.currentSrc, left: rect.left + (rect.width - width) / 2, top: rect.top + (rect.height - height) / 2, width, height };
}

function marginPlate(slug: string) {
  return document.querySelector<HTMLImageElement>(`.publication-margin [data-visible=true] img[data-shown=true][data-slug="${slug}"]`);
}

function sourcePlate(slug: string) {
  const candidates = [
    marginPlate(slug),
    document.querySelector<HTMLImageElement>(`.publication-row[data-paper="${slug}"] .publication-row-media img`),
    listEntry(slug)?.querySelector<HTMLImageElement>('.project-card-cover img[aria-hidden="false"], .project-studio-shot img:not([aria-hidden="true"]), .product-poster img:not([aria-hidden="true"])') ?? null,
  ];
  return candidates.find(image => visiblePlate(image)) ?? candidates.find(Boolean) ?? null;
}
function detailPlate() {
  return detailWork()?.querySelector<HTMLImageElement>('#paper-feature .paper-feature-image img, .stage-capture[aria-hidden="false"] img') ?? null;
}

// Use a single decoded image for the flight. The document, controls and
// captions remain live. Never delay navigation for a missing destination.
function movePlate(from: Plate | undefined, image: HTMLImageElement | null, returning: boolean) {
  const to = visiblePlate(image);
  if (!document.startViewTransition || !image || !from || !to || to.identity !== from.identity || !image.animate ||
      Math.abs((to.width / to.height) / (from.width / from.height) - 1) > .015) return;
  const copy = new Image();
  copy.alt = '';
  copy.inert = true;
  copy.dataset.sharedPlate = '';
  copy.dataset.original = from.identity;
  copy.src = from.src;
  if (!copy.complete || !copy.naturalWidth) return;
  Object.assign(copy.style, { position:'fixed', pointerEvents:'none', zIndex:'7', maxWidth:'none',
    left:to.left+'px', top:to.top+'px', width:to.width+'px', height:to.height+'px',
    borderRadius:to.radius+'px', transformOrigin:'0 0', background:'var(--paper-plate-mat, var(--background))' });
  document.body.append(copy);
  const scale = from.width / to.width;
  const move = copy.animate([
    { transform:'translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px) scale('+scale+')',
      borderRadius:from.radius/scale+'px' },
    { transform:'none', borderRadius:to.radius+'px' },
  ], {id:'shared-plate', duration:returning?175:225,
    easing:'cubic-bezier(.2, .85, .28, 1)',fill:'both'});
  // Keep the empty poster frame and its zoom affordance out of the flight.
  const container = image.closest<HTMLElement>('.paper-feature-image') ?? image;
  const hidden = container.animate([{opacity:0},{opacity:0}], {duration:1,fill:'both'});
  const clear = () => { move.cancel(); hidden.cancel(); copy.remove(); };
  move.onfinish = clear;
  return clear;
}

export function PublicationNavigation({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  const scrollPositions = useRef(new Map<string, number>());
  const scrollEntry = useRef<string | undefined>(undefined);
  const pendingScroll = useRef<{ path: string; y: number } | null>(null);
  const explicitReturn = useRef(false);
  const intent = useRef<Intent | null>(null);
  const cleanup = useRef<() => void>(() => {});
  const routeEntry = useRef<{ address: string; state: History['state'] } | null>(null);
  const reader = useRef<{ origin: Origin; depth: number } | null>(null);
  const cancel = () => { intent.current = null; cleanup.current(); cleanup.current = () => {}; };

  function depart(url: URL, origin: Origin, heading: HTMLElement | null) {
    const locateWork = origin.linkIndex !== null && !!visibleHeading(heading);
    const media = origin.linkIndex !== null ? visiblePlate(sourcePlate(origin.slug)) : undefined;
    if (locateWork) cleanup.current = locate(heading, false) ?? (() => {});
    origin.key = navigation()?.currentEntry?.key;
    history.replaceState({ ...history.state, publicationEntry: origin }, '');
    intent.current = { slug: origin.slug, path: url.pathname, origin, locate: locateWork,
      media, returning: false };
  }
  function search(href: string) {
    const url = new URL(asset(href), location.href);
    cancel();
    explicitReturn.current = false;
    const slug = workSlug(url.pathname);
    if (url.origin === location.origin && slug && url.pathname !== location.pathname) {
      const readerMore = document.querySelector<HTMLElement>('#reader-more-trigger');
      depart(url, { slug, url: localUrl(), offset: scrollY, linkIndex: null, keyboard: true,
        focusId: readerMore?.offsetWidth ? 'reader-more-trigger' : 'site-search-trigger' }, null);
    }
  }

  useLayoutEffect(() => {
    const oldRestoration = history.scrollRestoration;
    const nav = navigation();
    const initialKey = nav?.currentEntry?.key;
    // Native restoration can run against the outgoing DOM during a client-side
    // traversal. Only take ownership when the browser exposes stable entry keys.
    if (initialKey) history.scrollRestoration = 'manual';
    scrollEntry.current = initialKey;
    const storageKey = 'portfolio-scroll-positions';
    if (initialKey) {
      try {
        const saved: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? '[]');
        if (Array.isArray(saved)) for (const entry of saved) {
          if (Array.isArray(entry) && typeof entry[0] === 'string' && Number.isFinite(entry[1])) {
            scrollPositions.current.set(entry[0], entry[1]);
          }
        }
      } catch { /* Private browsing may disable session storage. */ }
      const visit = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
      const y = scrollPositions.current.get(initialKey);
      if (y !== undefined && (visit?.type === 'reload' || visit?.type === 'back_forward')) {
        window.scrollTo({top:y, behavior:'instant'});
      }
    }
    function rememberScroll() {
      if (scrollEntry.current && !pendingScroll.current) scrollPositions.current.set(scrollEntry.current, scrollY);
    }
    let traversing = false;
    let sectionOrigin: { key: string; trigger: WeakRef<HTMLElement> } | undefined;
    function navigationStarted(event: Event) {
      // Replay offsets only when visiting an existing entry.
      rememberScroll();
      traversing = (event as Event & { navigationType?: string }).navigationType === 'traverse';
    }
    function captureTraversal() {
      if (!initialKey) return;
      const key = nav?.currentEntry?.key;
      scrollEntry.current = key;
      if (!traversing) return;
      traversing = false;
      const y = key ? scrollPositions.current.get(key) : undefined;
      const samePage = location.pathname === asset(previousPath.current);
      const sameDocumentHash = samePage && location.hash;
      let target: HTMLElement | null = null;
      if (sameDocumentHash) {
        let id = location.hash.slice(1);
        try { id = decodeURIComponent(id); } catch { /* Keep a literal percent sign. */ }
        target = document.getElementById(id);
        if (target) {
          if (target.tabIndex < 0 && !target.hasAttribute('tabindex')) target.tabIndex = -1;
          target.focus({preventScroll:true});
        }
      } else if (samePage && sectionOrigin && sectionOrigin.key === key) {
        // Back to an unfragmented article has no heading to receive focus.
        // Keep the next Tab at the restored link, even after a quick reversal.
        const trigger = sectionOrigin.trigger.deref();
        if (trigger?.isConnected) trigger.focus({preventScroll:true});
      }
      if (y !== undefined && !samePage) {
        pendingScroll.current = {path:location.pathname, y};
      } else {
        pendingScroll.current = null;
        const targetTop = target
          ? target.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(target).scrollMarginTop) || 0)
          : null;
        if (y !== undefined && (targetTop === null || y >= targetTop - 2)) {
          window.scrollTo({top:y, behavior:'instant'});
        } else {
          target?.scrollIntoView({behavior:'instant'});
        }
      }
    }
    function savePositions() {
      rememberScroll();
      if (!initialKey) return;
      try {
        const historyKeys = new Set(nav?.entries().map(entry => entry.key));
        const positions = [...scrollPositions.current].filter(([key]) => historyKeys.has(key));
        sessionStorage.setItem(storageKey, JSON.stringify(positions));
      } catch { /* The in-memory positions still work for a client-side traversal. */ }
    }
    nav?.addEventListener('navigate', navigationStarted);
    window.addEventListener('pagehide', savePositions);
    window.addEventListener('scroll', rememberScroll, { passive: true });
    window.addEventListener('popstate', captureTraversal);
    function click(event: MouseEvent) {
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]');
      if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) {
        if (url.search === location.search && url.hash !== location.hash && history.state) {
          routeEntry.current = { address: url.pathname + url.search, state: history.state };
        }
        if (url.search === location.search && link.matches('.toc-links a, .reading-layout-content a[href^="#"], .project-quick-index a')) {
          const target = document.getElementById(url.hash.slice(1));
          if (target) {
            event.preventDefault();
            cancel();
            if (!location.hash && nav?.currentEntry) {
              const toggle = link.closest('.article-section-nav')?.querySelector<HTMLElement>('.toc-toggle');
              sectionOrigin = { key: nav.currentEntry.key, trigger: new WeakRef(toggle?.offsetWidth ? toggle : link) };
            }
            cleanup.current = jumpToSection(target, url.hash) ?? (() => {});
          }
        }
        return;
      }
      explicitReturn.current = false;
      if (link.matches('[data-work-back], .atlas-back')) {
        const current = reader.current;
        if (current && new URL(current.origin.url, location.origin).pathname === url.pathname) {
          event.preventDefault();
          explicitReturn.current = true;
          const nav = navigation();
          if (current.origin.key && nav?.entries().some(entry => entry.key === current.origin.key)) nav.traverseTo(current.origin.key);
          else history.go(-current.depth);
          return;
        }
      }
      cancel();
      pendingScroll.current = null;
      const slug = workSlug(url.pathname);
      if (!slug) return;
      const entry = listEntry(slug);
      const heading = entry && entryHeading(entry);
      if (entry && heading && entry.contains(link)) {
        depart(url, { slug, url: localUrl(), offset: heading.getBoundingClientRect().top, keyboard: event.detail === 0,
          linkIndex: Array.from(entry.querySelectorAll('a')).indexOf(link) }, heading);
      } else {
        const picker = link.hasAttribute('data-work-picker');
        const focusId = picker ? (link.closest('[role=dialog]') ? 'work-picker-sheet' : 'work-picker-menu') : link.id;
        depart(url, { slug, url: localUrl(), offset: scrollY, linkIndex: null, keyboard: event.detail === 0,
          focusId, href: link.href, occurrence: matchingLinks(link.href).indexOf(link) }, null);
      }
    }
    function pop(event: PopStateEvent) {
      const fromBackLink = explicitReturn.current;
      explicitReturn.current = false;
      const detail = document.querySelector<HTMLElement>('article[data-work]');
      if (detail && detail.dataset.work === workSlug(location.pathname)) { cancel(); return; }
      const departure = event.state?.publicationEntry as Origin | undefined;
      const returning = departure && detail?.dataset.work === departure.slug && departure.url === localUrl();
      const origin: Origin | undefined = returning ? departure : event.state?.publicationOrigin;
      if (!origin || (!returning && workSlug(location.pathname) !== origin.slug)) { cancel(); return; }
      // Browser traversal restores the entry directly. Only the site's own
      // Back link can request a matching image after restoring its source.
      const localReturn = fromBackLink && returning && origin.linkIndex !== null;
      const travelling = document.querySelector<HTMLImageElement>('body > img[data-shared-plate]');
      const media = localReturn ? visiblePlate(travelling ?? detailPlate()) : undefined;
      const locateWork = localReturn && !!visibleHeading(detail?.querySelector('h1') ?? null);
      cancel();
      intent.current = { slug: origin.slug, path: location.pathname, origin,
        returning: Boolean(returning), locate: locateWork, media };
    }
    function hashChange() {
      scrollEntry.current = navigation()?.currentEntry?.key;
      if (scrollEntry.current) scrollPositions.current.set(scrollEntry.current, scrollY);
      // Native fragment links create a fresh entry without the router's state.
      // Preserve the router state so a later traversal can reuse this document.
      const sameRoute = routeEntry.current?.address === location.pathname + location.search;
      const entry = history.state ?? (sameRoute ? routeEntry.current?.state : null);
      if (!entry) return;
      const current = reader.current;
      const restored = { ...entry };
      if (!history.state) delete restored.publicationEntry;
      if (current && workSlug(location.pathname) === current.origin.slug) {
        const depth = history.state?.publicationDepth ?? current.depth + 1;
        reader.current = { ...current, depth };
        restored.publicationOrigin = current.origin;
        restored.publicationDepth = depth;
      }
      history.replaceState(restored, '');
    }
    function interrupt() {
      cleanup.current();
      cleanup.current = () => {};
      if (intent.current) {
        intent.current.media = undefined;
        intent.current.locate = false;
      }
    }
    function pointer() {
      if (document.documentElement.hasAttribute('data-section-jump')) interrupt();
    }
    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
    const motionChanged = () => { if (motionPreference.matches) interrupt(); };
    motionPreference.addEventListener('change', motionChanged);
    document.addEventListener('click', click, true);
    window.addEventListener('popstate', pop);
    window.addEventListener('hashchange', hashChange);
    window.addEventListener('resize', interrupt);
    window.addEventListener('keydown', interrupt);
    window.addEventListener('wheel', interrupt, { passive: true });
    window.addEventListener('pointerdown', pointer, { passive: true });
    window.addEventListener('touchmove', interrupt, { passive: true });
    window.addEventListener('pagehide', cancel);
    return () => {
      history.scrollRestoration = oldRestoration;
      nav?.removeEventListener('navigate', navigationStarted);
      window.removeEventListener('pagehide', savePositions);
      window.removeEventListener('scroll', rememberScroll);
      window.removeEventListener('popstate', captureTraversal);
      motionPreference.removeEventListener('change', motionChanged);
      document.removeEventListener('click', click, true); window.removeEventListener('popstate', pop);
      window.removeEventListener('hashchange', hashChange); window.removeEventListener('wheel', interrupt);
      window.removeEventListener('resize', interrupt); window.removeEventListener('keydown', interrupt);
      window.removeEventListener('pointerdown', pointer);
      window.removeEventListener('touchmove', interrupt); window.removeEventListener('pagehide', cancel);
      cancel();
    };
  }, []);

  useLayoutEffect(() => {
    cleanup.current();
    cleanup.current = () => {};
    const next = intent.current;
    if (pendingScroll.current?.path === location.pathname) {
      // Back to a list restores its source below. Forward into an article
      // needs that history entry's reading position, even with a known source.
      if (!next?.returning) window.scrollTo({ top: pendingScroll.current.y, behavior: 'instant' });
      pendingScroll.current = null;
    }
    scrollEntry.current = navigation()?.currentEntry?.key;
    previousPath.current = pathname;
    routeEntry.current = { address: location.pathname + location.search, state: history.state };
    reader.current = history.state?.publicationOrigin ? { origin: history.state.publicationOrigin, depth: history.state.publicationDepth ?? 1 } : null;
    if (!next) return;
    // A newer click may arrive before the previous route commits.
    if (next.path !== location.pathname) return;
    if (!next.returning) {
      reader.current = { origin: next.origin, depth: history.state?.publicationDepth ?? 1 };
      history.replaceState({ ...history.state, publicationOrigin: next.origin, publicationDepth: reader.current.depth }, '');
    }
    let frame = 0;
    let attempts = 0;
    function finish() {
      if (!next || next !== intent.current) return;
      const storedPosition = next.origin.linkIndex === null;
      const entry = listEntry(next.slug);
      const sourceLink = next.origin.href ? matchingLinks(next.origin.href)[next.origin.occurrence ?? 0] : null;
      const heading = next.returning ? entryHeading(entry) ?? sourceLink?.querySelector<HTMLElement>('strong') ?? sourceLink ?? null
        : detailWork()?.querySelector<HTMLElement>('h1') ?? null;
      const pendingIndex = next.returning && document.querySelector('[data-research-ready="false"]');
      if (((!heading && !(next.returning && storedPosition)) || pendingIndex) && attempts++ < 60) { frame = requestAnimationFrame(finish); return; }
      if (next.returning && storedPosition) {
        window.scrollTo({ top: next.origin.offset, behavior: 'instant' });
        const originControl = next.origin.focusId && document.getElementById(next.origin.focusId);
        const focus = originControl || sourceLink;
        focus?.focus({ preventScroll: true });
      } else if (next.returning && heading && entry && next.origin.linkIndex !== null) {
        window.scrollBy({ top: heading.getBoundingClientRect().top - next.origin.offset, behavior: 'instant' });
        const focus = entry.querySelectorAll('a')[next.origin.linkIndex];
        (focus ?? heading.querySelector<HTMLElement>('a'))?.focus({ preventScroll: true });
      } else if (heading && next.origin.keyboard) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
      cleanup.current();
      // A restored list mounts its preview after its media query and filter
      // settle. Restore focus immediately and give that cached image one paint.
      const handoff = () => {
        if (intent.current !== next) return;
        const target = next.returning ? sourcePlate(next.slug) : detailPlate();
        cleanup.current = movePlate(next.media, target, next.returning)
          ?? (next.locate ? locate(heading, true) : undefined) ?? (() => {});
        intent.current = null;
      };
      if (next.returning && next.media && !sourcePlate(next.slug)) frame = requestAnimationFrame(handoff);
      else handoff();
    }
    finish();
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
  return <SearchNavigation.Provider value={search}>{children}</SearchNavigation.Provider>;
}
