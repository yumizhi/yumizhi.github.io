'use client';

import { flushSync } from 'react-dom';

let activePrefTransition: ViewTransition | null = null;
let lastPointerOrigin: { x: number; y: number; time: number } | null = null;

if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointerdown',
    (event: PointerEvent) => {
      lastPointerOrigin = { x: event.clientX, y: event.clientY, time: performance.now() };
    },
    { capture: true, passive: true },
  );
}

function resolveOrigin(originEl?: Element | null): { x: number; y: number } {
  if (lastPointerOrigin && performance.now() - lastPointerOrigin.time < 450) {
    return { x: lastPointerOrigin.x, y: lastPointerOrigin.y };
  }
  if (originEl?.isConnected) {
    const box = originEl.getBoundingClientRect();
    if (box.width > 0 && box.height > 0) {
      return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    }
  }
  return { x: window.innerWidth * 0.82, y: 44 };
}

function refreshGlassHosts() {
  for (const host of document.querySelectorAll('[data-glass-host]')) {
    host.dispatchEvent(new Event('glass-measure'));
  }
}

function resolvesToDark(theme: string): boolean {
  if (theme === 'dark') return true;
  if (theme === 'light') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/**
 * Smoothly expands the new light/dark appearance in a 120fps circular reveal
 * from the tapped control while keeping the live DOM immediately interactive.
 */
export function switchThemeWithMotion(
  nextTheme: string,
  commit: (value: string) => void,
  originEl?: Element | null,
) {
  if (typeof document === 'undefined') {
    commit(nextTheme);
    return;
  }
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wasDark = root.classList.contains('dark');
  const willBeDark = resolvesToDark(nextTheme);

  if (reduced || wasDark === willBeDark || typeof document.startViewTransition !== 'function') {
    commit(nextTheme);
    requestAnimationFrame(refreshGlassHosts);
    return;
  }

  activePrefTransition?.skipTransition();
  const { x, y } = resolveOrigin(originEl);
  const maxRadius = Math.ceil(
    Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)),
  );

  root.dataset.prefTransition = 'theme';

  try {
    const vt = document.startViewTransition(() => {
      flushSync(() => {
        commit(nextTheme);
      });
    });
    activePrefTransition = vt;

    vt.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`,
              `circle(${maxRadius}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`,
            ],
          },
          {
            duration: 460,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        );
      })
      .catch(() => {});

    vt.finished
      .catch(() => {})
      .finally(() => {
        if (activePrefTransition === vt) activePrefTransition = null;
        delete root.dataset.prefTransition;
        refreshGlassHosts();
      });
  } catch {
    delete root.dataset.prefTransition;
    commit(nextTheme);
    requestAnimationFrame(refreshGlassHosts);
  }
}

/**
 * Smoothly cross-blooms English <-> Chinese typography over 240ms without
 * moving real DOM reading coordinates, while keeping the tapped GlassTabs lens live on top.
 */
export function switchLanguageWithMotion<T extends 'en' | 'zh'>(
  nextLanguage: T,
  commit: (value: T) => void,
  originEl?: Element | null,
) {
  if (typeof document === 'undefined') {
    commit(nextLanguage);
    return;
  }
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || typeof document.startViewTransition !== 'function') {
    commit(nextLanguage);
    requestAnimationFrame(refreshGlassHosts);
    return;
  }

  activePrefTransition?.skipTransition();
  const tabsHost = originEl?.closest<HTMLElement>('.preference-tabs');
  if (tabsHost) tabsHost.dataset.activePref = '';
  root.dataset.prefTransition = 'language';

  try {
    const vt = document.startViewTransition(() => {
      flushSync(() => {
        commit(nextLanguage);
      });
    });
    activePrefTransition = vt;

    vt.finished
      .catch(() => {})
      .finally(() => {
        if (activePrefTransition === vt) activePrefTransition = null;
        delete root.dataset.prefTransition;
        if (tabsHost) delete tabsHost.dataset.activePref;
        refreshGlassHosts();
      });
  } catch {
    delete root.dataset.prefTransition;
    if (tabsHost) delete tabsHost.dataset.activePref;
    commit(nextLanguage);
    requestAnimationFrame(refreshGlassHosts);
  }
}
