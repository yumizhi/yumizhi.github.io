'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, type ReactNode } from 'react';
import { useReducedMotionPreference } from '@/components/use-reduced-motion-preference';

let historyTraversal = false;
let lastCommittedPath: string | null = null;

function isReaderPath(pathname: string): boolean {
  return /^\/(research|projects)\/[\w-]+(?:\/architecture)?\/?$/.test(pathname);
}

function routeOrder(pathname: string): number {
  if (pathname === '/') return 0;
  if (pathname.startsWith('/research')) return 1;
  if (pathname.startsWith('/projects')) return 2;
  if (pathname.startsWith('/writing')) return 3;
  if (pathname.startsWith('/resources')) return 4;
  if (pathname.startsWith('/cv')) return 5;
  return 1;
}

export default function Template({ children }: { children: ReactNode }) {
  const path = usePathname();
  const reduced = useReducedMotionPreference();
  const reader = isReaderPath(path);

  useEffect(() => {
    const onPopState = () => {
      historyTraversal = true;
      requestAnimationFrame(() => { historyTraversal = false; });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useLayoutEffect(() => {
    const prev = lastCommittedPath;
    lastCommittedPath = path;
    if (!prev || prev === path || reader || isReaderPath(prev) || reduced || historyTraversal) return;
    if (document.querySelector('[data-shared-plate]')) return;

    const dir = routeOrder(path) >= routeOrder(prev) ? 1 : -1;
    const animations: Animation[] = [];
    const surface = document.querySelector<HTMLElement>('.ph-shell, .directory-page, .cv-page');
    if (surface?.animate) {
      animations.push(
        surface.animate(
          [{ translate: `0 ${dir * 22}px` }, { translate: '0 0' }],
          { id: 'route-arrival', duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        ),
      );
    }
    // Secondary follow-through on directory collections while keeping Home's
    // .ph-shell portrait and introduction moving together as one composition.
    if (surface?.classList.contains('directory-page')) {
      const collection = surface.querySelector<HTMLElement>(
        '.publication-ledger, .research-grid, .resources-list, .project-card-list, .writing-list',
      );
      if (collection?.animate) {
        animations.push(
          collection.animate(
            [{ translate: `0 ${dir * 14}px` }, { translate: '0 0' }],
            { id: 'route-collection-follow', duration: 450, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
          ),
        );
      }
    }
    return () => {
      for (const anim of animations) anim.cancel();
    };
  }, [path, reader, reduced]);

  return <div data-reader-route={reader} className="site-page-enter">{children}</div>;
}
