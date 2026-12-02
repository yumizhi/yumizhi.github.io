'use client';

import { motionTokens } from '@/lib/motion';
import { useLayoutEffect, useRef } from 'react';

type Plate = { node: HTMLElement; motion?: Animation };

function reset(plates: Plate[]) {
  for (const { node, motion } of plates) {
    motion?.cancel();
    node.style.removeProperty('opacity');
  }
  plates.length = 0;
}

// Sheets move together across a fixed aperture. Sampling their painted
// positions before retargeting preserves the seam on a second or third press.
export function useCaptureExchange(view: string, device: string) {
  const frame = useRef<HTMLDivElement>(null);
  const visible = useRef<Plate[]>([]);

  useLayoutEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const clear = () => reset(visible.current);
    preference.addEventListener('change', clear);
    return () => { clear(); preference.removeEventListener('change', clear); };
  }, [device]);

  useLayoutEffect(() => {
    const nodes = Array.from(frame.current?.querySelectorAll<HTMLElement>('.stage-capture') ?? []);
    const selected = nodes.find(node => node.dataset.view === view);
    if (!selected) return;
    const target = selected;
    const plates = visible.current;
    let current = true;
    const settle = () => {
      if (!current) return;
      reset(plates);
      target.style.removeProperty('opacity');
      plates.push({ node: target });
    };
    if (!plates.length || matchMedia('(prefers-reduced-motion: reduce)').matches || !target.animate) {
      settle();
      return;
    }
    for (const { node } of plates) node.style.opacity = '1';
    if (!plates.some(({ node }) => node === target)) target.style.opacity = '0';

    function show() {
      if (!current) return;
      if (!plates.length || matchMedia('(prefers-reduced-motion: reduce)').matches) { settle(); return; }
      const positions = plates.map(({ node }) => {
        const transform = getComputedStyle(node).transform;
        return transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m41 / Math.max(1, node.offsetWidth);
      });
      let index = plates.findIndex(({ node }) => node === target);
      if (index < 0) {
        // Drop sheets already outside the aperture so a long run of presses
        // never makes the next item travel the width of the whole gallery.
        for (let i = plates.length - 1; i >= 0; i--) {
          if (Math.abs(positions[i]) < 1) continue;
          plates[i].motion?.cancel();
          plates[i].node.style.removeProperty('opacity');
          plates.splice(i, 1);
          positions.splice(i, 1);
        }
        const forward = !plates.length || nodes.indexOf(target) > nodes.indexOf(plates[plates.length - 1].node);
        positions.push(forward ? Math.max(0, ...positions) + 1 : Math.min(0, ...positions) - 1);
        index = plates.push({ node: target }) - 1;
      }
      const travel = positions[index];
      if (Math.abs(travel) < .001) { settle(); return; }
      const duration = 1000 * Math.min(motionTokens.gallery.maximum, motionTokens.gallery.step * Math.sqrt(Math.abs(travel)));
      const moving = plates.map((plate, i) => {
        plate.motion?.cancel();
        plate.node.style.opacity = '1';
        const transformAt = (x: number) => ({transform: 'translateX(' + (x * 100) + '%)'});
        plate.motion = plate.node.animate([transformAt(positions[i]), transformAt(positions[i] - travel)], {
          duration, easing: motionTokens.gallery.ease, fill: 'both',
        });
        return plate.motion.finished;
      });
      Promise.all(moving).then(settle, () => {});
    }
    const image = target.querySelector('img');
    if (!image || (image.complete && image.naturalWidth)) show();
    else image.decode().then(show, settle);
    return () => {
      current = false;
      if (!plates.some(({ node }) => node === target)) target.style.removeProperty('opacity');
    };
  }, [view, device]);
  return frame;
}
