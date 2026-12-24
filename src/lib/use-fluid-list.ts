'use client';

import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react';

type Snapshot = {
  mode: string;
  boxes: Map<string, DOMRect>;
};

/**
 * Lightweight FLIP + staggered arrival controller for directory collections.
 * Keeps text 100% opaque throughout (AGENTS.md), adds zero wrapper DOM,
 * and cancels cleanly on rapid repeated filter or view-mode interactions.
 */
export function useFluidListMotion(
  containerRef: RefObject<HTMLElement | null>,
  deps: readonly unknown[],
  mode = 'default',
) {
  const snapshotRef = useRef<Snapshot | null>(null);
  const runningRef = useRef<Animation[]>([]);

  const capture = useCallback(() => {
    const root = containerRef.current;
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      snapshotRef.current = null;
      return;
    }
    for (const anim of runningRef.current) anim.cancel();
    runningRef.current = [];
    const boxes = new Map<string, DOMRect>();
    for (const el of root.querySelectorAll<HTMLElement>('[data-flip-id]')) {
      const id = el.dataset.flipId;
      if (id) boxes.set(id, el.getBoundingClientRect());
    }
    snapshotRef.current = { mode, boxes };
  }, [containerRef, mode]);

  useLayoutEffect(() => {
    const snap = snapshotRef.current;
    snapshotRef.current = null;
    const root = containerRef.current;
    if (!snap || !root || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const sameMode = snap.mode === mode;
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-flip-id]'));
    const nextAnimations: Animation[] = [];
    let enterIndex = 0;

    for (const el of items) {
      if (!el.animate) continue;
      const id = el.dataset.flipId ?? '';
      const prev = snap.boxes.get(id);
      if (prev) {
        const next = el.getBoundingClientRect();
        const dx = prev.left - next.left;
        const dy = prev.top - next.top;
        const ratioX = !sameMode && next.width > 0 ? Math.max(0.88, Math.min(1.12, prev.width / next.width)) : 1;
        const ratioY = !sameMode && next.height > 0 ? Math.max(0.88, Math.min(1.12, prev.height / next.height)) : 1;
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5 || !sameMode) {
          nextAnimations.push(
            el.animate(
              sameMode
                ? [{ translate: `${dx.toFixed(1)}px ${dy.toFixed(1)}px` }, { translate: '0 0' }]
                : [
                    {
                      translate: `${dx.toFixed(1)}px ${dy.toFixed(1)}px`,
                      scale: `${ratioX.toFixed(3)} ${ratioY.toFixed(3)}`,
                    },
                    { translate: '0 0', scale: '1 1' },
                  ],
              { duration: sameMode ? 340 : 390, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
            ),
          );
        }
      } else {
        const delay = Math.min(enterIndex * 32, 128);
        enterIndex++;
        nextAnimations.push(
          el.animate(
            [
              { translate: '0 18px', scale: '0.978' },
              { translate: '0 0', scale: '1' },
            ],
            { duration: 340, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
          ),
        );
      }
    }
    runningRef.current = nextAnimations;
    return () => {
      for (const anim of nextAnimations) anim.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return capture;
}
