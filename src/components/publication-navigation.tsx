'use client';

import { createContext, useContext, useLayoutEffect, useRef, type ReactNode } from 'react';
import { asset } from '@/lib/paths';
import { usePathname } from 'next/navigation';
import { routeTrack, turnDirection, measureReader, readingView, selectedOpening, composeTurn, publishTurn, anchored, type View } from '@/lib/route-track';
import { historyFrame } from '@/lib/route-history-layer';
import { motionTokens } from '@/lib/motion';

type Origin = { slug: string; url: string; offset: number; linkIndex: number | null; key?: string; keyboard?: boolean; focusId?: string; href?: string; occurrence?: number };
type HistoryNavigation = EventTarget & { currentEntry?: { key: string }; entries(): { key: string }[]; traverseTo(key: string): unknown };
const navigation = () => (window as Window & { navigation?: HistoryNavigation }).navigation;
const SearchNavigation = createContext<((href: string) => void) | null>(null);
export const useSearchNavigation = () => useContext(SearchNavigation);
type Capture = { ink: DOMRect; font: string; weight: string; color: string; spacing: string; text: string };
type Plate = { radius: number; identity: string; src: string; left: number; top: number; width: number; height: number };
type Intent = { media?: Plate; slug: string; path: string; source?: Capture; origin: Origin; returning: boolean };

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
const useShared = () => !['push','aperture'].includes(document.documentElement.dataset.routePrototype || '');
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const listEntry = (slug: string) => document.querySelector<HTMLElement>(`[data-paper="${slug}"], article[data-project="${slug}"], [aria-labelledby="home-${slug}-title"]`);
const detailWork = () => document.querySelector<HTMLElement>('article[data-work]');
const matchingLinks = (href: string) => Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href]')).filter(a => a.href === href);
const entryHeading = (entry: HTMLElement | null) => entry?.querySelector<HTMLElement>('h2, h3') ?? null;

function textBounds(node: HTMLElement) {
  const range = document.createRange();
  range.selectNodeContents(node);
  return range.getBoundingClientRect();
}

function capture(heading: HTMLElement | null): Capture | undefined {
  if (!heading || reduce() || typeof heading.animate !== 'function') return;
  const rect = heading.getBoundingClientRect();
  if (!rect.width || rect.top >= innerHeight || rect.bottom < 0) return;
  const name = heading.innerText.trim();
  if (!name || name.length > 32) return;
  const css = getComputedStyle(heading);
  const ink = textBounds(heading);
  if (!ink.width || ink.height > parseFloat(css.fontSize) * 1.6) return;
  return { ink, font: css.font, weight: css.fontWeight, color: css.color, spacing: css.letterSpacing, text: heading.innerText };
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
  return marginPlate(slug) ?? listEntry(slug)?.querySelector<HTMLImageElement>('.project-card-cover img[aria-hidden="false"], .project-studio-shot img:not([aria-hidden="true"]), .product-poster img:not([aria-hidden="true"])') ?? null;
}
function detailPlate() {
  return detailWork()?.querySelector<HTMLImageElement>('#paper-feature .paper-feature-image img, .stage-capture[aria-hidden="false"] img') ?? null;
}

function movePlate(from: Plate | undefined, image: HTMLImageElement | null, moving: { plate?: HTMLImageElement }) {
  const to = visiblePlate(image);
  if (!image || !from || !to || to.identity !== from.identity || Math.abs((to.width / to.height) / (from.width / from.height) - 1) > .015 || !image.animate) return () => {};
  const clone = new Image();
  clone.alt = '';
  clone.setAttribute('aria-hidden', 'true');
  clone.inert = true;
  clone.dataset.original = from.identity;
  clone.src = from.src;
  Object.assign(clone.style, { position: 'fixed', pointerEvents: 'none', zIndex: '7',
    top: from.top + 'px', left: from.left + 'px', width: from.width + 'px', height: from.height + 'px',
    maxWidth: 'none', transformOrigin: '0 0' });
  document.body.append(clone);
  moving.plate = clone;
  const timing = { duration: motionTokens.plate * 1000, easing: motionTokens.cssEase };
  const transform = `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})`;
  const move = clone.animate([{ transform: 'none', borderRadius: from.radius + 'px' },
    { transform, borderRadius: (to.radius * from.width / to.width) + 'px' }], timing);
  // The travelling image owns the pixels until it meets the destination.
  const reveal = image.animate([{ opacity: 0 }, { opacity: 0 }], { ...timing, fill: 'forwards' });
  function clean() { move.onfinish = null; move.cancel(); reveal.cancel(); clone.remove(); delete moving.plate; }
  move.onfinish = clean;
  return clean;
}

/* Carry a short, single-line name only when its glyphs fit both endpoints. */
function reveal(old: Capture | undefined, heading: HTMLElement | null, moving: { title?: HTMLElement }) {
  if (!old || !heading || reduce()) return () => {};
  const rect = heading.getBoundingClientRect();
  if (!rect.width || rect.top >= innerHeight || rect.bottom < 0) return () => {};
  // A single-line work name can keep its actual position and proportions.
  // Measure the glyphs because a title link and an h1 have very different boxes.
  if (old.text.trim() === heading.innerText.trim() && old.text.length <= 32) {
    const end = textBounds(heading);
    // Keep both endpoints in the title band. A catalogue name lower on the
    // screen would otherwise travel through the newly visible article copy.
    const inset = 2;
    if (old.ink.top < rect.top - inset || old.ink.bottom > rect.bottom + inset ||
        old.ink.left < rect.left - inset || old.ink.right > rect.right + inset) return () => {};
    const ghost = document.createElement('div');
    ghost.inert = true;
    ghost.dataset.workTitleFlight = '';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.textContent = old.text;
    Object.assign(ghost.style, { position: 'fixed', zIndex: '8', pointerEvents: 'none', left: '0', top: '0',
      font: old.font, fontWeight: old.weight, letterSpacing: old.spacing, color: old.color,
      whiteSpace: 'nowrap', transformOrigin: '0 0' });
    document.body.append(ghost);
    const native = textBounds(ghost);
    if (native.width && end.width && old.ink.width &&
        Math.abs(old.ink.width / native.width - old.ink.height / native.height) < .2 &&
        Math.abs((end.width / end.height) / (native.width / native.height) - 1) < .12) {
      moving.title = ghost;
      const at = (box: DOMRect) => {
        const scale = box.width / native.width;
        return `translate(${box.x - native.x * scale}px,${box.y - native.y * scale}px) scale(${scale})`;
      };
      const timing = { duration: motionTokens.plate * 1000, easing: motionTokens.cssEase };
      const flight = ghost.animate([{ transform: at(old.ink) }, { transform: at(end) }], timing);
      const hidden = heading.animate([{ opacity: 0 }, { opacity: 0 }], { ...timing, fill: 'forwards' });
      function finish() { flight.onfinish = null; hidden.cancel(); flight.cancel(); ghost.remove(); delete moving.title; }
      flight.onfinish = finish;
      return finish;
    }
    ghost.remove();
  }
  return () => {};
}

export function PublicationNavigation({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  const scrollPositions = useRef(new Map<string, number>());
  const scrollEntry = useRef<string | undefined>(undefined);
  const pendingScroll = useRef<{ path: string; y: number } | null>(null);
  const fallback = useRef<{path: string; frame: NonNullable<ReturnType<typeof historyFrame>>} | null>(null);
  const originView = useRef<View | undefined>(undefined);
  const entryBounds = useRef<ReturnType<typeof selectedOpening>>(undefined);
  const reversedFace = useRef<{transform:string;clipPath:string} | undefined>(undefined);
  const recent = useRef({from:'',to:''});
  function snapshot(path: string) {
    if (path === asset(previousPath.current) || reduce() || (fallback.current?.path === path && fallback.current.frame.pending())) return;
    let reverseStart: number | undefined;
    reversedFace.current=undefined;
    if (recent.current.from===path && recent.current.to===asset(previousPath.current)) {
      const paper=document.getAnimations().find(a=>a instanceof CSSAnimation && /^paper-(open|close)$/.test(a.animationName));
      if (paper instanceof CSSAnimation) {
        const opens=paper.animationName==='paper-open';
        const kind=workSlug(opens?recent.current.to:recent.current.from)?'route-reading':'route-page';
        const painted=getComputedStyle(document.documentElement,`::view-transition-${opens?'new':'old'}(${kind})`);
        if (painted.clipPath!=='none') {
          reversedFace.current={transform:painted.transform,clipPath:painted.clipPath};
          const timing=paper.effect?.getComputedTiming();
          if (timing && typeof timing.duration==='number') reverseStart=1-Math.min(1,Number(paper.currentTime)/timing.duration);
        }
      }
      const incoming=document.getAnimations().find(a=>a instanceof CSSAnimation && /^turn-(back|forward)-in$/.test(a.animationName));
      const mode=document.documentElement.dataset.routePrototype;
      if (incoming && mode!=='aperture') {
        const participant=workSlug(recent.current.to)?'route-reading':'route-page';
        const transform=getComputedStyle(document.documentElement,`::view-transition-new(${participant})`).transform;
        const travel=mode==='push'?parseFloat(document.documentElement.style.getPropertyValue('--turn-span')):Math.min(104,Math.max(38,innerWidth*.07));
        if (transform && transform!=='none' && travel>0) reverseStart=Math.min(1,Math.abs(new DOMMatrixReadOnly(transform).m41)/travel);
      }
    }
    const frame = historyFrame(Boolean(workSlug(path) && workSlug(asset(previousPath.current))),reverseStart);
    fallback.current?.frame.discard();
    fallback.current = frame ? {path, frame} : null;
  }
  function leavingFor(path: string, direction?: 'forward' | 'back') {
    if (asset(previousPath.current) === path) return;
    document.querySelectorAll<HTMLElement>('[style*="route-artwork"]').forEach(node=>node.style.removeProperty('view-transition-name'));
    if (fallback.current && !fallback.current.frame.pending()) {
      fallback.current.frame.discard(); fallback.current = null;
    }
    if (typeof document.startViewTransition !== 'function') snapshot(path);
    const track=routeTrack();
    originView.current=readingView();
    entryBounds.current=undefined;
    const root=document.documentElement;
    root.dataset.fromReader=String(Boolean(workSlug(asset(previousPath.current))));
    root.dataset.toReader=String(Boolean(workSlug(path)));
    if (!anchored()) delete root.dataset.sheet;
    measureReader('old',track.edge);
    recent.current = {from:asset(previousPath.current),to:path};
    document.documentElement.dataset.turn = direction ?? turnDirection(previousPath.current,path.slice(asset('/').length-1));
    document.documentElement.dataset.routeRelation = workSlug(path) && workSlug(asset(previousPath.current)) ? 'works' : 'pages';
    document.documentElement.dataset.routeScene = workSlug(path) || workSlug(asset(previousPath.current)) ? 'reading' : 'directory';
  }
  const intent = useRef<Intent | null>(null);
  const cleanup = useRef<() => void>(() => {});
  const moving = useRef<{ slug?: string; title?: HTMLElement; plate?: HTMLImageElement }>({});
  const routeEntry = useRef<{ address: string; state: History['state'] } | null>(null);
  const reader = useRef<{ origin: Origin; depth: number } | null>(null);
  const cancel = () => { intent.current = null; cleanup.current(); moving.current = {}; cleanup.current = () => {}; };

  function depart(url: URL, origin: Origin, heading: HTMLElement | null) {
    entryBounds.current = origin.linkIndex===null?undefined:selectedOpening(listEntry(origin.slug));
    const image = sourcePlate(origin.slug);
    const media = origin.linkIndex !== null && useShared() ? visiblePlate(image) : undefined;
    if (media && image && typeof document.startViewTransition === 'function') image.style.viewTransitionName='route-artwork';
    origin.key = navigation()?.currentEntry?.key;
    history.replaceState({ ...history.state, publicationEntry: origin }, '');
    intent.current = { slug: origin.slug, path: url.pathname, origin, source: capture(heading),
      media, returning: false };
  }
  function search(href: string) {
    const url = new URL(asset(href), location.href);
    cancel();
    if (url.origin === location.origin) leavingFor(url.pathname);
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
    let traverseDirection: 'back' | 'forward' = 'back';
    function navigationStarted(event: Event) {
      // Anchor clicks also fire popstate. Leave new fragment entries to the
      // native smooth scroll; replay offsets only when visiting an existing one.
      rememberScroll();
      const change = event as Event & { navigationType?: string; destination?: {url:string;index:number} };
      traversing = change.navigationType === 'traverse';
      if (traversing && change.destination) {
        const index = nav?.entries().findIndex(entry => entry.key === nav.currentEntry?.key) ?? -1;
        traverseDirection = index >= 0 && change.destination.index > index ? 'forward' : 'back';
        snapshot(new URL(change.destination.url).pathname);
      }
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
      }
      if (y !== undefined && !samePage) {
        pendingScroll.current = {path:location.pathname, y};
      } else {
        pendingScroll.current = null;
        if (y !== undefined) window.scrollTo({top:y, behavior:'instant'});
        else target?.scrollIntoView({behavior:'instant'});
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
        return;
      }
      leavingFor(url.pathname, link.matches('[data-work-back],.atlas-back,[rel=prev]') ? 'back' : undefined);
      if (link.matches('[data-work-back], .atlas-back')) {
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
      snapshot(location.pathname);
      leavingFor(location.pathname,traverseDirection);
      const detail = document.querySelector<HTMLElement>('article[data-work]');
      if (detail && detail.dataset.work === workSlug(location.pathname)) { cancel(); return; }
      const departure = event.state?.publicationEntry as Origin | undefined;
      const returning = departure && detail?.dataset.work === departure.slug && departure.url === localUrl();
      const origin: Origin | undefined = returning ? departure : event.state?.publicationOrigin;
      if (!origin || (!returning && workSlug(location.pathname) !== origin.slug)) { cancel(); return; }
      // Sample the presentation before cancelling a flight so reversal starts at its
      // current position. A palette result has no counterpart in the reading layout.
      const flight = moving.current.slug === origin.slug ? moving.current : {};
      let from = returning ? detail?.querySelector<HTMLElement>('h1') ?? null : entryHeading(listEntry(origin.slug));
      if (flight.title?.isConnected && Number(getComputedStyle(flight.title).opacity) > .5) from = flight.title;
      const plate = flight.plate?.isConnected ? flight.plate : returning ? detailPlate() : sourcePlate(origin.slug);
      const source = origin.linkIndex === null ? undefined : capture(from);
      const media = origin.linkIndex === null ? undefined : visiblePlate(plate);
      cancel();
      intent.current = { slug: origin.slug, path: location.pathname, origin, returning: Boolean(returning), source, media };
    }
    function hashChange() {
      scrollEntry.current = navigation()?.currentEntry?.key;
      if (scrollEntry.current) scrollPositions.current.set(scrollEntry.current, scrollY);
      // Native fragment links create a fresh entry without the router's state.
      // Preserve the opaque route snapshot so a later traversal can reuse this document.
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
      fallback.current?.frame.discard(); fallback.current = null;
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
      history.scrollRestoration = oldRestoration;
      nav?.removeEventListener('navigate', navigationStarted);
      window.removeEventListener('pagehide', savePositions);
      window.removeEventListener('scroll', rememberScroll);
      window.removeEventListener('popstate', captureTraversal);
      motionPreference.removeEventListener('change', motionChanged);
      document.removeEventListener('click', click, true); window.removeEventListener('popstate', pop);
      window.removeEventListener('hashchange', hashChange); window.removeEventListener('wheel', interrupt);
      window.removeEventListener('touchmove', interrupt); window.removeEventListener('pagehide', cancel);
      fallback.current?.frame.discard(); fallback.current = null;
      cancel();
    };
  }, []);

  useLayoutEffect(() => {
    const next = intent.current;
    if (pendingScroll.current?.path === location.pathname) {
      if (!next) window.scrollTo({ top: pendingScroll.current.y, behavior: 'instant' });
      pendingScroll.current = null;
    }
    scrollEntry.current = navigation()?.currentEntry?.key;
    measureReader('new',parseFloat(document.documentElement.style.getPropertyValue('--turn-edge'))||0);
    previousPath.current = pathname;
    routeEntry.current = { address: location.pathname + location.search, state: history.state };
    reader.current = history.state?.publicationOrigin ? { origin: history.state.publicationOrigin, depth: history.state.publicationDepth ?? 1 } : null;
    const presentFrame = () => {
      const after=readingView(),before=originView.current;
      const requestedBack=document.documentElement.dataset.turn==='back';
      const landing=requestedBack && next?.returning ? selectedOpening(listEntry(next.slug)) : undefined;
      const home=location.pathname===asset('/');
      // The global Home link has no matching catalogue item. Reveal the actual
      // portrait/intro together, rather than shrinking an unrelated work title
      // onto the person's name at the last frame of the return.
      const closing=requestedBack && (!home || Boolean(landing));
      const anchor=landing ?? entryBounds.current ?? (home && !closing ? after?.lead : undefined);
      const plan=anchored() && before && after ? composeTurn(before,after,closing,anchor) : undefined;
      if (plan) publishTurn(plan);
      if (fallback.current?.path === location.pathname) fallback.current.frame.play(plan,reversedFace.current);
      reversedFace.current=undefined;
    };
    if (!next) { presentFrame(); return; }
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
      presentFrame();
      moving.current = { slug: next.slug };
      let titleCleanup = () => {};
      let plateCleanup = () => {};
      let mediaFrame = 0;
      let tries = 0;
      const flight = moving.current;
      function settlePlate() {
        if (flight !== moving.current || !next) return;
        const image = next.returning ? sourcePlate(next.slug) : detailPlate();
        // Focus activates the returning row. Give a cached decode up to four frames
        // without delaying the route, scroll restoration or keyboard input.
        if (next.media && next.returning && !image && ++tries <= 4) mediaFrame = requestAnimationFrame(settlePlate);
        else {
          if (!useShared()) return;
          const target = visiblePlate(image);
          if (!next.returning && image && target && next.media && target.identity === next.media.identity &&
              Math.abs((target.width / target.height) / (next.media.width / next.media.height) - 1) < .015 &&
              typeof document.startViewTransition === 'function') {
            // Both images are decoded, visible and contain the same artwork.
            // Let the compositor carry those pixels above the two text surfaces.
            image.style.viewTransitionName = 'route-artwork';
          } else {
            plateCleanup = movePlate(next.media, image, flight);
            if (!flight.plate) titleCleanup = reveal(next.source, heading, flight);
          }
        }
      }
      settlePlate();
      cleanup.current = () => { cancelAnimationFrame(mediaFrame); titleCleanup(); plateCleanup(); };
      intent.current = null;
    }
    finish();
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
  return <SearchNavigation.Provider value={search}>{children}</SearchNavigation.Provider>;
}
