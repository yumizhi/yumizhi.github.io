'use client';

import './scroll-chrome.css';
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { usePathname } from 'next/navigation';
import { useMaterial } from './liquid-glass/use-material';

// Only the visible bar listens. Changes of direction have a dead band so
// small corrections while reading and elastic overscroll don't move targets.
export function useScrollChrome(host: RefObject<HTMLElement | null>) {
  const path = usePathname();
  const [mode, setMode] = useState<'top' | 'open' | 'compact'>('top');
  useEffect(() => {
    const bar = host.current;
    if (!bar) return;
    let compact = false;
    let pivot = 0;
    let last = '';
    let settle = 0;
    let ignoreCollapseUntil = 0;
    // The browser can composite the moving page directly. Resume the more
    // expensive DOM sampling only when the background has stopped moving.
    function rest() {
      bar?.removeAttribute('data-scrolling');
      settle = 0;
    }
    function scroll() {
      if (!settle) bar?.setAttribute('data-scrolling', '');
      window.clearTimeout(settle);
      settle = window.setTimeout(rest, 75);
      update();
    }
    function historyJump() {
      ignoreCollapseUntil = performance.now() + 180;
      compact = false;
      update();
    }
    function update() {
      const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight));
      if (performance.now() < ignoreCollapseUntil) {
        compact = false;
        pivot = y;
      } else {
        pivot = compact ? Math.max(pivot, y) : Math.min(pivot, y);
        if (y < 16 || (compact && pivot - y >= 14)) {
          compact = false;
          pivot = y;
        } else if (!compact && y >= 56 && y - pivot >= 32) {
          compact = true;
          pivot = y;
        }
      }
      const next = y < 6 ? 'top' : compact ? 'compact' : 'open';
      if (last !== next) { last = next; setMode(next); }
    }
    function listen() {
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('popstate', historyJump);
      window.removeEventListener('hashchange', historyJump);
      if (bar?.offsetHeight) {
        window.addEventListener('scroll', scroll, { passive:true });
        window.addEventListener('popstate', historyJump);
        window.addEventListener('hashchange', historyJump);
        update();
      } else {
        last = '';
        setMode('top');
      }
    }
    const observer = new ResizeObserver(listen);
    observer.observe(bar);
    return () => {
      observer.disconnect();
      window.clearTimeout(settle);
      rest();
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('popstate', historyJump);
      window.removeEventListener('hashchange', historyJump);
    };
  }, [path, host]);
  return mode;
}

export function RailGlass({ floating }: { floating: boolean }) {
  const kit = useMaterial(floating);
  const shell = useRef<HTMLSpanElement>(null);
  const [scrolling, setScrolling] = useState(false);

  useLayoutEffect(() => {
    const bar = shell.current?.closest<HTMLElement>('[data-chrome]');
    if (!bar) return;
    const sync = () => setScrolling(bar.hasAttribute('data-scrolling'));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(bar, { attributes: true, attributeFilter: ['data-scrolling'] });
    return () => observer.disconnect();
  }, [floating]);

  return <span ref={shell} aria-hidden="true" className="rail-glass">
    {kit && <span className="rail-optics" data-glass-host=""><kit.GlassLayer disabled={scrolling} tint={.73} blur={11} optics={kit.panelOptics} swell={false} pull={false}/></span>}
  </span>;
}
