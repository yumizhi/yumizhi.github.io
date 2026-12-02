import { routeTrack, type TurnPlan } from './route-track';

// Popstate restores synchronously in App Router. Preserve the outgoing viewport
// for that commit without rerouting the traversal or adding a history entry.
const photos = new WeakMap<CSSStyleSheet, CSSStyleSheet>();

function authorStyles(root: ShadowRoot) {
  const sheets: CSSStyleSheet[] = [];
  for (const source of document.styleSheets) {
    if (source.disabled || (source.media.length && !matchMedia(source.media.mediaText).matches)) continue;
    try {
      let copy = photos.get(source);
      if (!copy) {
        copy = new CSSStyleSheet({baseURL: source.href || document.baseURI});
        copy.replaceSync(Array.from(source.cssRules, rule => rule.cssText).join('\n'));
        photos.set(source, copy);
      }
      sheets.push(copy);
    } catch { /* A cross-origin stylesheet can still be referenced as a link. */
      if (source.href) { const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = source.href; root.append(link); }
    }
  }
  root.adoptedStyleSheets = sheets;
}

// Clip long articles at structural boundaries. Retain measured space on each
// side of the viewport so a deeply scrolled page keeps its current line.
function visualCopy(node: Element, depth = 0): Element {
  if (node.matches('script,iframe,video,audio,style,link,object,embed')) return document.createElement('span');
  if (depth > 0 && node.matches('section,figure,article,header,footer,p,table,.project-index > div')) {
    const box = node.getBoundingClientRect();
    if (box.height && (box.bottom < -120 || box.top > innerHeight + 120)) {
      const space = node.cloneNode(false) as HTMLElement;
      space.style.height = box.height + 'px'; space.style.boxSizing = 'border-box';
      return space;
    }
  }
  const copy = node.cloneNode(false) as Element;
  if (node instanceof HTMLCanvasElement && copy instanceof HTMLCanvasElement && node.width && node.height) {
    try { copy.getContext('2d')?.drawImage(node,0,0); } catch { /* Context lost. */ }
  }
  for (const child of node.childNodes) copy.append(child instanceof Element ? visualCopy(child,depth+1) : child.cloneNode());
  return copy;
}

export function historyFrame(betweenWorks: boolean, reverseStart?:number) {
  const page = document.querySelector<HTMLElement>('.site-page-enter');
  if (!page || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const host = document.createElement('div');
  host.dataset.routeHistoryLayer = '';
  host.inert = true;
  host.setAttribute('aria-hidden','true');
  host.style.cssText = 'position:fixed;inset:0;z-index:4;overflow:clip;pointer-events:none;visibility:hidden;contain:strict';
  const root = host.attachShadow({mode:'closed'});
  authorStyles(root);
  const shell = document.createElement('div');
  shell.className = document.documentElement.className + ' ' + document.body.className;
  shell.style.cssText='position:absolute;inset:0 0 auto;display:block;min-height:0;background:transparent;pointer-events:none';
  const main = document.createElement('main'); main.id='main-content';
  const copy = visualCopy(page) as HTMLElement;
  main.append(copy); shell.append(main); root.append(shell); document.body.append(host);
  // Restore viewport alignment before capturing independent sticky tracks.
  shell.style.top = page.getBoundingClientRect().top - copy.getBoundingClientRect().top + 'px';
  for (const selector of ['.reading-layout-tools','.publication-margin']) {
    const source=page.querySelector<HTMLElement>(selector), target=copy.querySelector<HTMLElement>(selector);
    if (!source || !target) continue;
    const rect=source.getBoundingClientRect();
    Object.assign(target.style,{position:'fixed',left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',margin:'0'});
    if (betweenWorks) for (const item of target.querySelectorAll<HTMLElement>('.work-browse,.work-locations,.toc-heading,.toc-toggle')) item.style.visibility='hidden';
  }
  let timer = window.setTimeout(()=>host.remove(), 2200);
  let animations: Animation[] = [];
  const discard = () => { clearTimeout(timer); for (const a of animations) a.cancel(); animations=[]; host.remove(); };
  return {
    discard,
    pending: () => host.isConnected && host.style.visibility === 'hidden',
    play(plan?:TurnPlan, painted?:{transform:string;clipPath:string}) {
      if (!host.isConnected) return;
      clearTimeout(timer);
      const page = document.querySelector<HTMLElement>('.site-page-enter');
      if (!page || matchMedia('(prefers-reduced-motion: reduce)').matches) { discard(); return; }
      const detail=Boolean(document.querySelector('.reading-layout-content')) || Boolean(copy.querySelector('.reading-layout-content'));
      const timing={duration:Math.max(70,(detail?375:300)*(1-(reverseStart??0))), easing:reverseStart===undefined?'cubic-bezier(.38,.04,.24,1)':'cubic-bezier(.18,.62,.28,1)', fill:'both' as const};
      const { edge, width } = routeTrack();
      const back=document.documentElement.dataset.turn==='back';
      const mode=document.documentElement.dataset.routePrototype;
      const travel=(enter:boolean)=>mode==='push' ? width : mode==='aperture' ? 0 :
        enter ? Math.min(104,Math.max(38,innerWidth*.07)) : Math.min(60,Math.max(24,innerWidth*.04));
      function frames(element:HTMLElement, enter:boolean) {
        const box=element.getBoundingClientRect();
        return [reverseStart??0,1].map(t=>{
          const seam=edge+width*(back?t:1-t);
          const dx=(back?-1:1)*travel(reverseStart===undefined?enter:!enter)*(enter?1-t:-t);
          const cut=seam-box.left-dx;
          const keepLeft=back===enter;
          return {transform:`translateX(${dx}px)`,clipPath:keepLeft
            ? `inset(0 ${box.width-cut}px 0 0)` : `inset(0 0 0 ${cut}px)`};
        });
      }
      host.style.visibility='visible';
      const surface=page.querySelector<HTMLElement>('.reading-layout-content') ?? page;
      const old=copy.querySelector<HTMLElement>('.reading-layout-content') ?? copy;
      const still={transform:'none',clipPath:'inset(0)'};
      const outFrames=plan ? (plan.closing?[painted??plan.open,plan.folded]:[still,still]) : frames(old,false);
      const inFrames=plan ? (plan.closing?[still,still]:[painted??plan.folded,plan.open]) : frames(surface,true);
      const under=plan && !plan.closing ? old : null;
      if (plan) {
        const color=getComputedStyle(document.documentElement).getPropertyValue('--background');
        old.style.backgroundColor=color;
        old.style.transformOrigin='0 0';
        // Animate the incoming page above the inert copy on a forward traversal.
        // WAAPI releases every stacking and material override when it settles.
        for (const key of inFrames) Object.assign(key,{transformOrigin:'0 0',backgroundColor:color,...(under?{position:'relative',zIndex:'5'}:{})});
      }
      const outgoing=old.animate(outFrames,{...timing,id:'route-history-out'});
      animations=[outgoing,surface.animate(inFrames,{...timing,id:'route-history-in'})];
      const railSelector=betweenWorks ? '.toc-panel' : '.reading-layout-tools';
      const oldRail=copy.querySelector<HTMLElement>(railSelector),newRail=page.querySelector<HTMLElement>(railSelector);
      if (oldRail) animations.push(oldRail.animate([{clipPath:'inset(0)'},{clipPath:'inset(0 0 100% 0)'}],{...timing,duration:Math.min(140,timing.duration),id:'route-history-rail-out'}));
      if (newRail) animations.push(newRail.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0)'}],{...timing,id:'route-history-rail-in'}));
      timer=window.setTimeout(discard,timing.duration+100);
      outgoing.onfinish=discard;
    }
  };
}
