import type { GlassOptics } from './liquid-glass/glass-layer';

// A wide reflective bevel fills most of a 40px button on white paper.
// Keep the travelling highlight close to the edge and the centre transparent.
export const controlOptics: GlassOptics = {
  bevel: .48, rim: .48, rimWidth: .65, fresnel: .25, inner: .28,
  reflection: .25, caustic: .16, mirror: .4, shadow: .82,
  shadowSoftness: 1, shadowOffset: .68, shadowFlush: true,
  outlineColor: '#201729', outlineAlpha: .09, outlineWidth: .65,
  dark: { tintColor: '#35333a', outlineColor: '#fff', outlineAlpha: .11 },
};

// A narrow bezel bounds displacement by the card size even on wide monitors.
export const cardOptics: GlassOptics = {
  bendMode: 'bezel', refraction: .8, bendDepth: .085, dispersion: 0,
  dark: { tintColor: '#242327', tint: .68, borderAlpha: .14, outlineAlpha: 0 },
};
