export { getGlassEngine, stepSpring } from './engine';
export { GlassLayer, GlassSwap, followGlass, lightGlass, stretchGlass } from './glass-layer';
export { GlassTabBar } from './glass-tab-bar';
export { GlassSelect } from './glass-select';
export { GlassLens } from './glass-lens';
export { createMorph, GlassPopupAnchor, GlassPopupSurface } from './glass-popup';
export { GlassSearch } from './glass-search';
export { GlassButton } from './glass-button';
export { GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupText } from './glass-button-group';
export { GlassInput } from './glass-input';

// Large panels use the upstream GlassCard radial profile. Button lighting
// scales with surface height and would turn into a thick rim on a sheet.
export const panelOptics = {
  bendMode:'radial', borderColor:'#000000', borderAlpha:0, borderWidth:.7,
  outlineAlpha:0, frostMix:.96, frostEdge:1.15, saturation:1.5, refraction:1,
  bendDepth:.7, bendCurve:12, dispersion:0, magnify:0, light:0, cursorLight:false, shadow:0,
  dark:{tintColor:'#1a191e',borderColor:'#ffffff',borderAlpha:.14},
} as const;

export { GlassCard } from './glass-card';
export { GlassTabs } from './glass-tabs';
