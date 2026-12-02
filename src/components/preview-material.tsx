'use client';

import { useEffect, useRef } from 'react';
import type { mountPrintMaterial } from './print-material';
import './preview-material.css';

const interactive = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

export function PreviewMaterial({ surface }: { surface: 'publication' | 'project' }) {
  const element = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const layer = element.current;
    const container = layer?.closest(surface === 'publication' ? '.publication-spread' : '.project-stage');
    if (!layer || !container) return;
    const preferences = matchMedia(interactive);
    let renderer: ReturnType<typeof mountPrintMaterial> | undefined;
    let loading = false;
    let unavailable = false;
    let disposed = false;
    let frame = 0;
    let x = 0.5, y = 0.5;

    async function light() {
      if (renderer) { renderer.move(x,y); return; }
      if (loading || unavailable) return;
      loading = true;
      try {
        const { mountPrintMaterial } = await import('./print-material');
        if (disposed || !layer?.hasAttribute('data-lit')) return;
        renderer = mountPrintMaterial(layer,x,y);
      } catch {
        unavailable = true;
        layer?.querySelector('canvas')?.remove();
      } finally { loading = false; }
    }
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      layer?.removeAttribute('data-lit');
      renderer?.stop();
    }
    function position(event: Event) {
      const pointer = event as PointerEvent;
      if (!preferences.matches || document.hidden || pointer.pointerType !== 'mouse') return;
      const row = (pointer.target as Element).closest('.publication-row');
      if (surface === 'publication' && !row) { reset(); return; }
      const rect = (row ?? container)!.getBoundingClientRect();
      x = Math.max(0,Math.min(1,(pointer.clientX - rect.left) / rect.width));
      y = Math.max(0,Math.min(1,(pointer.clientY - rect.top) / rect.height));
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        layer?.setAttribute('data-lit','');
        void light();
      });
    }
    const theme = new MutationObserver(() => { if (layer.hasAttribute('data-lit')) renderer?.draw(); });
    theme.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    container.addEventListener('pointermove',position,{passive:true});
    container.addEventListener('pointerleave',reset);
    container.addEventListener('pointercancel',reset);
    container.addEventListener('focusin',reset);
    document.addEventListener('keydown',reset);
    document.addEventListener('visibilitychange',reset);
    window.addEventListener('scroll',reset,{passive:true});
    preferences.addEventListener('change',reset);
    return () => {
      disposed = true;
      reset();
      renderer?.dispose();
      theme.disconnect();
      container.removeEventListener('pointermove',position);
      container.removeEventListener('pointerleave',reset);
      container.removeEventListener('pointercancel',reset);
      container.removeEventListener('focusin',reset);
      document.removeEventListener('keydown',reset);
      document.removeEventListener('visibilitychange',reset);
      window.removeEventListener('scroll',reset);
      preferences.removeEventListener('change',reset);
    };
  }, [surface]);

  return <span ref={element} aria-hidden="true" className={'preview-material material-' + surface}/>;
}
