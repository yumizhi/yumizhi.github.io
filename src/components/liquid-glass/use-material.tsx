'use client';

import { useEffect, useMemo, useState } from 'react';

type Kit = typeof import('./runtime');
const enabled = '(prefers-reduced-motion:no-preference) and (forced-colors:none) and (prefers-contrast:no-preference) and (not (prefers-reduced-transparency:reduce))';

// The server, first paint and unsupported devices retain the working CSS controls.
export function useMaterial(requested = true) {
  const [kit,setKit] = useState<Kit | null>(null);
  useEffect(() => {
    if (!requested) return;
    const media = matchMedia(enabled);
    let mounted = true;
    function update() {
      if (!media.matches) { setKit(null); return; }
      void import('./runtime').then(module => {
        if (mounted && media.matches && module.getGlassEngine()) setKit(module);
      }).catch(() => { /* Keep the native controls on shader or chunk failure. */ });
    }
    update();
    media.addEventListener('change',update);
    return () => { mounted=false; media.removeEventListener('change',update); };
  },[requested]);
  return requested ? kit : null;
}

export function useMaterialMenu(opening: 'stretch' | 'morph' = 'stretch') {
  const kit = useMaterial();
  const popup = useMemo(() => {
    const instance = kit?.createMorph(false,opening,'top');
    instance?.setTempo('default');
    return instance;
  },[kit,opening]);
  return {
    host: popup ? '' : undefined,
    anchor: kit && popup ? <kit.GlassPopupAnchor popup={popup}/> : null,
    surface: kit && popup ? <kit.GlassPopupSurface popup={popup}/> : null,
  };
}
