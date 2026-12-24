import type { GlassOptics } from './liquid-glass/glass-layer';

// Exclude floating chrome and transient modal/lightbox overlays so underlying
// navigation glass always refracts the live page rather than a modal scrim.
export const toolbarExclusions =
  '.site-header,.work-reader-sticky,[data-slot=sheet-overlay],[data-slot=sheet-content],[data-slot=dialog-overlay],[data-slot=dialog-content],[data-slot=command-dialog-backdrop],[data-slot=command-dialog-viewport],.citation-popover,.paper-lightbox-overlay,.paper-lightbox-stage,.paper-flight-scrim,.paper-image-flight,[data-sonner-toaster]';

// Only the outer few pixels turn the picture. A wide bevel mirrors the line
// below a control back through its face when a section boundary passes it.
export const controlOptics: GlassOptics = {
  bendMode: 'bezel', bendDepth: .17, refraction: 1.1, dispersion: .045,
  rimShine: .48, bevel: .26, rim: .46, rimWidth: .62, fresnel: .22,
  inner: .2, reflection: .14, caustic: .12, mirror: .2,
  outlineColor: '#251c2f', outlineAlpha: .105, outlineWidth: .7,
  saturation: 1.17, frostEdge: .4, clearBlur: .2, clearBlurEdge: .85,
  shadow: .66, shadowSoftness: 1.25, shadowOffset: .45, shadowFlush: true,
  dark: { tintColor: '#201f24', outlineColor: '#ffffff', outlineAlpha: .09 },
};

// Matches upstream v4.0.2 SURFACE_CARD for frosted popovers over dense text.
export const surfaceCardOptics: GlassOptics = {
  frame: true, borderAlpha: 0, outlineAlpha: 0,
  frostMix: .89, frostEdge: 1.15, saturation: 1.5,
  bendDepth: .7, bendCurve: 12,
  dark: { tintColor: '#000000', borderAlpha: 0, outlineAlpha: 0 },
};

// A narrow bezel bounds displacement by the card size even on wide monitors.
export const cardOptics: GlassOptics = {
  bendMode: 'bezel', refraction: .8, bendDepth: .085, dispersion: 0,
  dark: { tintColor: '#242327', tint: .68, borderAlpha: .14, outlineAlpha: 0 },
};
