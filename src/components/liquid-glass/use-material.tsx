'use client';

import { controlOptics } from '../reading-glass';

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

// A bar samples the page under it on scroll. Keep its ink and the sticky
// positioning outside the renderer so the hit targets never stretch.
export function FloatingMaterial({query}: {query:string}) {
  const [visible,setVisible] = useState(false);
  useEffect(()=>{
    const viewport=matchMedia(query);
    const sync=()=>setVisible(viewport.matches);
    sync();
    viewport.addEventListener('change',sync);
    return ()=>viewport.removeEventListener('change',sync);
  },[query]);
  const kit=useMaterial(visible);
  return kit ? <span className="floating-material" data-glass-host="" aria-hidden="true">
    <kit.GlassLayer tint={.38} blur={5} optics={controlOptics} swell={false} pull={false}/>
  </span> : null;
}
