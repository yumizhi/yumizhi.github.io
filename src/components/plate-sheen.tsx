'use client';

import { useEffect, useRef, type ComponentPropsWithoutRef, type PointerEvent as ReactPointerEvent } from 'react';
import './project-cards.css';

let reducedMotionQuery: MediaQueryList | null = null;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return true;
  reducedMotionQuery ??= window.matchMedia('(prefers-reduced-motion: reduce)');
  return reducedMotionQuery.matches;
}

export function updatePlateSheen(
  element: HTMLElement,
  event: Pick<PointerEvent, 'pointerType' | 'clientX' | 'clientY'>,
): void {
  if (event.pointerType !== 'mouse' || prefersReducedMotion()) return;
  const rect = element.getBoundingClientRect();
  element.style.setProperty('--sheen-x', `${event.clientX - rect.left}px`);
  element.style.setProperty('--sheen-y', `${event.clientY - rect.top}px`);
}

export function handlePlateSheenMove(event: ReactPointerEvent<HTMLElement>): void {
  updatePlateSheen(event.currentTarget, event);
}

export function usePlateSheen() {
  return handlePlateSheenMove;
}

export function PlateSheen({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<'div'>) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // Project cards use a stretched link pseudo-element above the cover plate;
    // listen passively on the card ancestor when present so edge sheen still tracks.
    const scope = element.closest<HTMLElement>('.project-card') ?? element;
    const onPointerMove = (event: PointerEvent) => updatePlateSheen(element, event);
    scope.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => scope.removeEventListener('pointermove', onPointerMove);
  }, []);

  return (
    <div
      ref={ref}
      className={className ? `plate-sheen-frame ${className}` : 'plate-sheen-frame'}
      {...props}
    >
      {children}
    </div>
  );
}
