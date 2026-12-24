'use client';

import './scroll-chrome.css';
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { usePathname } from 'next/navigation';
import { toolbarExclusions } from './reading-glass';
import { useMaterial } from './liquid-glass/use-material';

type Chrome = { mode: 'top' | 'open' | 'compact'; floating: boolean };
const ScrollChrome = createContext<Chrome>({ mode: 'top', floating: false });
export const useScrollChrome = () => useContext(ScrollChrome);

// Underdamped harmonic parameters matching Liquid Glass UI's SPRINGS feel:
// brisk contraction (~13% overshoot + elastic settle) and buoyant expansion (~14.5% overshoot).
const SHRINK_SPRING = { omega: 15.2, zeta: 0.54 } as const;
const EXPAND_SPRING = { omega: 14.0, zeta: 0.52 } as const;

function advanceSpring(state: { x: number; v: number }, target: number, omega: number, zeta: number, dt: number): boolean {
  const step = Math.min(dt, 0.032);
  const f = -omega * omega * (state.x - target) - 2 * zeta * omega * state.v;
  state.v += f * step;
  state.x += state.v * step;
  if (Math.abs(state.x - target) < 0.0012 && Math.abs(state.v) < 0.008) {
    state.x = target;
    state.v = 0;
    return false;
  }
  return true;
}

/**
 * Drives `--chrome-p` (or a custom CSS progress variable) on a real 120Hz underdamped spring
 * synchronized with the shared Liquid Glass WebGL2 engine loop, applying volume-conserving
 * gel squash-and-stretch (`stretchGlass`) and per-frame `glass-measure` updates.
 */
export function useChromeSpring(
  rootRef: RefObject<HTMLElement | null>,
  compact: boolean,
  options?: {
    active?: boolean;
    prop?: string;
    primarySelector?: string;
    secondarySelector?: string;
  },
) {
  const kit = useMaterial();
  const active = options?.active ?? true;
  const prop = options?.prop ?? '--chrome-p';
  const primarySelector = options?.primarySelector;
  const secondarySelector = options?.secondarySelector;
  const springRef = useRef({ x: compact ? 1 : 0, v: 0 });
  const prevGoalRef = useRef(compact ? 1 : 0);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const goal = compact ? 1 : 0;
    if (!active || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      springRef.current.x = goal;
      springRef.current.v = 0;
      prevGoalRef.current = goal;
      root.style.setProperty(prop, String(goal));
      root.style.setProperty(`${prop}-clamped`, String(goal));
      delete root.dataset.springMoving;
      return;
    }
    // Initialize CSS custom property on mount without animating initial paint.
    if (!root.style.getPropertyValue(prop)) {
      springRef.current.x = goal;
      springRef.current.v = 0;
      prevGoalRef.current = goal;
      root.style.setProperty(prop, String(goal));
      root.style.setProperty(`${prop}-clamped`, String(goal));
    }
  }, [rootRef, active, compact, prop]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active) return;
    const goal = compact ? 1 : 0;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      springRef.current.x = goal;
      springRef.current.v = 0;
      prevGoalRef.current = goal;
      root.style.setProperty(prop, String(goal));
      root.style.setProperty(`${prop}-clamped`, String(goal));
      return;
    }

    const toggled = prevGoalRef.current !== goal;
    prevGoalRef.current = goal;
    const state = springRef.current;
    if (!toggled && Math.abs(state.x - goal) < 0.0012 && Math.abs(state.v) < 0.008) {
      root.style.setProperty(prop, String(goal));
      root.style.setProperty(`${prop}-clamped`, String(goal));
      return;
    }

    const params = goal === 1 ? SHRINK_SPRING : EXPAND_SPRING;
    const primary = primarySelector ? root.querySelector<HTMLElement>(primarySelector) : null;
    const primaryGlass = primary?.matches('[data-glass-host]')
      ? primary
      : primary?.querySelector<HTMLElement>('[data-glass-host]') ?? primary;
    const secondary = secondarySelector ? root.querySelector<HTMLElement>(secondarySelector) : null;
    if (toggled && kit && secondary) {
      kit.lightGlass(secondary);
    }

    root.dataset.springMoving = '';
    const resetDeform = () => {
      delete root.dataset.springMoving;
      if (primary && !primary.hasAttribute('data-tab-tracking')) {
        primary.style.scale = '';
        if (primaryGlass) kit?.stretchGlass(primaryGlass, 1, 1, 0.18);
      }
      if (secondary) {
        secondary.style.scale = '';
        kit?.stretchGlass(secondary, 1, 1, 0.14);
      }
      for (const host of root.querySelectorAll('[data-glass-host]')) {
        host.dispatchEvent(new Event('glass-measure'));
      }
    };

    const tick = (dt: number): boolean => {
      const moving = kit
        ? kit.stepSpring(state, goal, params, dt) && (Math.abs(state.x - goal) >= 0.0012 || Math.abs(state.v) >= 0.008)
        : advanceSpring(state, goal, params.omega, params.zeta, dt);

      if (!moving) {
        state.x = goal;
        state.v = 0;
        root.style.setProperty(prop, String(goal));
        root.style.setProperty(`${prop}-clamped`, String(goal));
        resetDeform();
        return false;
      }

      const p = state.x;
      const clamped = Math.max(0, Math.min(1, p));
      root.style.setProperty(prop, p.toFixed(4));
      root.style.setProperty(`${prop}-clamped`, clamped.toFixed(4));

      // Volume-conserving liquid gel deformation: compressing width plumps height slightly;
      // stretching width thins height slightly and rebounds elastically on overshoot.
      const u = Math.tanh(state.v / 6.8);
      if (primary && !primary.hasAttribute('data-tab-tracking')) {
        const sx = 1 - 0.026 * u;
        const sy = 1 + 0.052 * u;
        primary.style.scale = `${sx.toFixed(4)} ${sy.toFixed(4)}`;
        if (primaryGlass) kit?.stretchGlass(primaryGlass, sx, sy, 0.18);
      }
      if (secondary) {
        const asx = 1 + 0.044 * u;
        const asy = 1 - 0.04 * u;
        secondary.style.scale = `${asx.toFixed(4)} ${asy.toFixed(4)}`;
        kit?.stretchGlass(secondary, asx, asy, 0.14);
      }

      for (const host of root.querySelectorAll('[data-glass-host]')) {
        host.dispatchEvent(new Event('glass-measure'));
      }
      return true;
    };

    const engine = kit?.getGlassEngine();
    if (engine) {
      const stop = engine.drive(tick);
      engine.wake();
      return () => {
        stop();
        resetDeform();
      };
    }

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.max(0.001, (now - last) / 1000);
      last = now;
      if (tick(dt)) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      resetDeform();
    };
  }, [rootRef, active, compact, kit, prop, primarySelector, secondarySelector]);
}

// The directory and reader exchange toolbars, but share one scroll gesture.
// A route commit or a history restore changes the origin, never the gesture.
export function ScrollChromeProvider({ children }: { children: ReactNode }) {
  const path = usePathname();
  const compact = useRef(false);
  const [chrome, setChrome] = useState<Chrome>({ mode: 'top', floating: false });
  useLayoutEffect(() => {
    const position = () => Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight));
    let pivot = position();
    let touchY = 0;
    let frame = 0;
    let last = '';
    let lastToggleAt = -1e6;
    function publish(y: number) {
      const floating = y >= 6;
      const mode = compact.current ? 'compact' : floating ? 'open' : 'top';
      if (last === mode + floating) return;
      last = mode + floating;
      setChrome({ mode, floating });
    }
    function rebase() {
      pivot = position();
      if (pivot <= 18) compact.current = false;
      publish(pivot);
      // The router and native history may restore scroll after layout.
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = 0;
        pivot = position();
        if (pivot <= 18) compact.current = false;
        publish(pivot);
      });
    }
    function scroll() {
      const y = position();
      const now = performance.now();
      if (frame || document.documentElement.hasAttribute('data-section-jump')) {
        pivot = y;
      } else if (compact.current) {
        pivot = Math.max(pivot, y);
        if (y <= 16 || ((now - lastToggleAt >= 150) && pivot - y >= 18)) {
          compact.current = false;
          lastToggleAt = now;
          pivot = y;
        }
      } else {
        pivot = Math.min(pivot, y);
        if ((now - lastToggleAt >= 150) && y >= 36 && y - pivot >= 20) {
          compact.current = true;
          lastToggleAt = now;
          pivot = y;
        }
      }
      publish(y);
    }
    // After switching sections at y=0 an upward gesture has no scroll event.
    function atTop(delta: number) {
      if (compact.current && scrollY <= 0 && delta > 0) {
        compact.current = false;
        pivot = 0;
        publish(0);
      }
    }
    function wheel(event: WheelEvent) { atTop(-event.deltaY); }
    function start(event: TouchEvent) { touchY = event.touches[0].clientY; }
    function move(event: TouchEvent) { atTop(event.touches[0].clientY - touchY - 14); }
    function keyboard(event: KeyboardEvent) {
      if (event.defaultPrevented || (event.target instanceof Element && event.target.closest('input, textarea, [contenteditable], [role=dialog], [role=menu], [role=listbox]'))) return;
      if (['Home','PageUp','ArrowUp'].includes(event.key)) atTop(1);
    }
    const scope = new AbortController();
    const options = { passive: true, signal: scope.signal };
    window.addEventListener('scroll', scroll, options);
    window.addEventListener('popstate', rebase, options);
    window.addEventListener('hashchange', rebase, options);
    window.addEventListener('wheel', wheel, options);
    window.addEventListener('touchstart', start, options);
    window.addEventListener('touchmove', move, options);
    window.addEventListener('keydown', keyboard, options);
    rebase();
    return () => {
      scope.abort();
      cancelAnimationFrame(frame);
    };
  }, [path]);
  return <ScrollChrome.Provider value={chrome}>{children}</ScrollChrome.Provider>;
}

export function RailGlass({ floating: _floating }: { floating?: boolean }) {
  const kit = useMaterial();
  return <span aria-hidden="true" className="rail-glass" data-glass-host={kit ? '' : undefined}>
    {kit && <kit.GlassLayer surface="hybrid" floating slack={{ x: 96, y: 24 }} except={toolbarExclusions} swell={false} pull={false} />}
  </span>;
}
