'use client';

import { useEffect, useRef } from 'react';
import './preview-material.css';

const interactive = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

export function PreviewMaterial({ surface }: { surface: 'publication' | 'project' }) {
  const element = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!element.current) return;
    const layer: HTMLSpanElement = element.current;
    const publication = surface === 'publication';
    const container = publication ? layer.closest('.publication-spread') : layer.closest('.project-stage');
    const figure = publication ? layer.closest('figure') : null;
    if (!container) return;
    const source: Element = container;
    const preferences = window.matchMedia(interactive);
    let frame = 0;
    let x = 0;
    let y = 0;

    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      layer.removeAttribute('data-lit');
      figure?.style.removeProperty('translate');
    }
    function position(event: Event) {
      const pointer = event as PointerEvent;
      if (!preferences.matches || document.hidden || pointer.pointerType !== 'mouse') return;
      if (publication && !(pointer.target as Element).closest('.publication-row')) { reset(); return; }
      x = pointer.clientX;
      y = pointer.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const bounds = source.getBoundingClientRect();
        const clamp = (n: number) => Math.min(1, Math.max(0, n));
        const nx = clamp((x - bounds.left) / bounds.width);
        const ny = clamp((y - Math.max(0, bounds.top)) / Math.max(1, Math.min(innerHeight, bounds.bottom) - Math.max(0, bounds.top)));
        layer.style.setProperty('--light-x', (100 * nx).toFixed(1) + '%');
        layer.style.setProperty('--light-y', (100 * ny).toFixed(1) + '%');
        layer.setAttribute('data-lit', '');
        if (figure) figure.style.translate = '0 ' + ((ny - .5) * 10).toFixed(2) + 'px';
      });
    }
    source.addEventListener('pointermove', position, { passive: true });
    source.addEventListener('pointerleave', reset);
    source.addEventListener('pointercancel', reset);
    source.addEventListener('focusin', reset);
    document.addEventListener('keydown', reset);
    document.addEventListener('visibilitychange', reset);
    window.addEventListener('scroll', reset, { passive: true });
    preferences.addEventListener('change', reset);
    return () => {
      reset();
      source.removeEventListener('pointermove', position);
      source.removeEventListener('pointerleave', reset);
      source.removeEventListener('pointercancel', reset);
      source.removeEventListener('focusin', reset);
      document.removeEventListener('keydown', reset);
      document.removeEventListener('visibilitychange', reset);
      window.removeEventListener('scroll', reset);
      preferences.removeEventListener('change', reset);
    };
  }, [surface]);

  return <span ref={element} aria-hidden="true" className={'preview-material material-' + surface}/>;
}
