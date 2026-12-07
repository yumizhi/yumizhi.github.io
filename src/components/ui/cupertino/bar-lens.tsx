'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { makeLensMap } from './lens-map';

// Only the narrow bars over scrolling content need a displacement field.
// The stationary desktop rail uses the same light direction on its selection.
export function BarLens({ target }: { target?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const id = 'bar-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [map, setMap] = useState('');
  useEffect(() => {
    const parent = ref.current?.parentElement;
    const bar = target ? parent?.querySelector<HTMLElement>(target) : parent;
    if (!bar) return;
    const motion = matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');
    const solid = matchMedia('(prefers-reduced-transparency:reduce), (prefers-contrast:more), (forced-colors:active)');
    let frame = 0, x = 0, y = 0, key = '';
    function light() {
      frame = 0;
      const box = bar!.getBoundingClientRect();
      const u = (x-box.left)/box.width, v = (y-box.top)/box.height;
      bar!.style.setProperty('--light-angle', (128 + 54*(u-.5) - 24*(v-.5))+'deg');
      bar!.style.setProperty('--light-x', (100*u)+'%');
    }
    function track(e: PointerEvent) {
      if (!motion.matches || solid.matches || e.pointerType === 'touch') return;
      x=e.clientX; y=e.clientY;
      if (!frame) frame=requestAnimationFrame(light);
    }
    function reset() {
      cancelAnimationFrame(frame); frame=0;
      bar!.style.removeProperty('--light-angle');
      bar!.style.removeProperty('--light-x');
    }
    function resize() {
      const w=bar!.offsetWidth, h=bar!.offsetHeight;
      const enabled = w && h && !solid.matches && getComputedStyle(bar!).getPropertyValue('--bend-bar').trim()==='1';
      const next = enabled ? w+'x'+h : '';
      if (key===next) return;
      key=next;
      setMap(enabled ? makeLensMap(w,h,h/2,Math.min(11,h*.21),'bar') : '');
    }
    // Pull only the pressed control. Never capture the pointer or change the
    // link target. The browser still owns scrolling, cancellation and clicks.
    let release = () => {};
    function press(e: PointerEvent) {
      const button = (e.target as Element).closest<HTMLElement>('.header-actions button,.work-back,.work-picker,.reader-more,.toc-toggle');
      if (!button || button.hasAttribute('data-glass-host') || !e.isPrimary || e.button || !motion.matches) return;
      release();
      const events = new AbortController();
      const options = {signal:events.signal};
      window.addEventListener('pointermove', move => {
        if (move.pointerId !== e.pointerId) return;
        const pull = (d:number) => 4*Math.tanh(d/32);
        button.style.translate = pull(move.clientX-e.clientX)+'px '+pull(move.clientY-e.clientY)+'px';
      }, options);
      release = () => {
        events.abort();
        button.style.removeProperty('translate');
        release = () => {};
      };
      for (const event of ['pointerup','pointercancel','blur']) window.addEventListener(event,release,options);
    }
    bar.addEventListener('pointerdown',press);
    const observer=new ResizeObserver(resize);
    observer.observe(bar);
    window.addEventListener('resize',resize);
    solid.addEventListener('change',resize);
    bar.addEventListener('pointermove',track);
    bar.addEventListener('pointerleave',reset);
    return ()=>{
      release(); bar.removeEventListener('pointerdown',press);
      reset(); observer.disconnect();
      window.removeEventListener('resize',resize);
      solid.removeEventListener('change',resize);
      bar.removeEventListener('pointermove',track);
      bar.removeEventListener('pointerleave',reset);
    };
  },[target]);

  useEffect(()=>{
    const parent=ref.current?.parentElement;
    const bar=target ? parent?.querySelector<HTMLElement>(target) : parent;
    // WebKit and Gecko parse URL filters but do not reliably sample a live
    // backdrop through them. Keep the native frosted surface there.
    if (!map || !bar || !CSS.supports('selector(::-webkit-scrollbar)') || CSS.supports('-webkit-touch-callout','none')) return;
    bar.style.setProperty('--bar-optics','url("#'+id+'")');
    return ()=>{ bar.style.removeProperty('--bar-optics'); };
  },[id,map,target]);

  return <svg ref={ref} className="lens-defs" width="0" height="0" aria-hidden="true" focusable="false">
    {map && <defs><filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feImage href={map} preserveAspectRatio="none" result="field"/>
      <feDisplacementMap in="SourceGraphic" in2="field" scale="32" xChannelSelector="R" yChannelSelector="G" result="bent"/>
      <feGaussianBlur in="bent" stdDeviation="7" edgeMode="duplicate" result="frost"/>
      <feColorMatrix in="field" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1 0 0" result="centre"/>
      <feComposite in="frost" in2="centre" operator="in"/>
      <feComposite in2="bent" operator="over"/>
    </filter></defs>}
  </svg>;
}
