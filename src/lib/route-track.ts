// Coordinates in viewport space. Both documents use the same reading aperture,
// even when their individual text measures or scroll positions differ.
export function routeTrack() {
  const root=document.documentElement;
  const probe=document.createElement('i');
  probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;width:var(--figure-measure);max-width:100%;height:0';
  document.body.append(probe);
  const viewport=root.clientWidth;
  const width=viewport < 816 ? viewport : Math.min(viewport,probe.getBoundingClientRect().width + 32);
  probe.remove();
  const edge=(viewport-width)/2;
  root.style.setProperty('--turn-edge',edge+'px');
  root.style.setProperty('--turn-span',width+'px');
  return {edge,width};
}

export function measureReader(side:'old'|'new',edge:number) {
  const rect=document.querySelector('.reading-layout-content')?.getBoundingClientRect();
  if (!rect) return;
  const root=document.documentElement;
  root.style.setProperty(`--${side}-reading-left`,(edge-rect.left)+'px');
  root.style.setProperty(`--${side}-reading-right`,(rect.right-root.clientWidth+edge)+'px');
}

const directoryOrder=['','research','projects','writing','resources','cv','about'];
export function turnDirection(from: string, to: string, backwards=false) {
  if (backwards) return 'back';
  const [oldGroup,oldWork,oldDoc]=from.split('/').filter(Boolean);
  const [group,work,doc]=to.split('/').filter(Boolean);
  if (group===oldGroup && oldWork===work && oldDoc && !doc) return 'back';
  if (oldWork && !work && (group===oldGroup || !group)) return 'back';
  if (!oldWork && !work && directoryOrder.indexOf(group||'') < directoryOrder.indexOf(oldGroup||'')) return 'back';
  return 'forward';
}

type Box={left:number;top:number;right:number;bottom:number;width:number;height:number};
function box(left:number,top:number,right:number,bottom:number):Box {
  return {left,top,right,bottom,width:right-left,height:bottom-top};
}
function visible(r:Box) {return r.bottom>12 && r.top<innerHeight-12 && r.width>1 && r.height>1;}
function opening(el:Element|null, padding=0): Box|undefined {
  if (!el) return;
  let r=el.getBoundingClientRect();
  if (el.matches('h1,h2,h3')) {
    const range=document.createRange();range.selectNodeContents(el); const ink=range.getBoundingClientRect();
    if (ink.width) r=ink;
  }
  if (!visible(r)) return;
  return box(Math.max(0,r.left-padding),Math.max(0,r.top-padding),Math.min(innerWidth,r.right+padding),Math.min(innerHeight,r.bottom+padding));
}
export function selectedOpening(entry:Element|null) {
  return entry && (opening(entry.querySelector('h2,h3'),12) || opening(entry,4)) || undefined;
}
export function readingView() {
  const surface=document.querySelector<HTMLElement>('article[data-work] .reading-layout-content') ?? document.querySelector<HTMLElement>('.site-page-enter');
  if (!surface) return;
  const surfaceRect=surface.getBoundingClientRect();
  const edge=parseFloat(document.documentElement.style.getPropertyValue('--turn-edge')) || 0;
  const width=document.documentElement.clientWidth;
  const fit=box(Math.max(surfaceRect.left,edge),Math.max(0,surfaceRect.top),
    Math.min(surfaceRect.right,width-edge),Math.min(innerHeight,surfaceRect.bottom));
  if (fit.width<=1 || fit.height<=1) return;
  // The portrait and introduction form a single opening on Home. A directory
  // opens around its actual heading; a restored deep reading position uses the
  // first visible text band rather than an offscreen title.
  const lead=opening(surface.querySelector('.ph-intro')) || opening(surface.querySelector('h1'),8)
    || box(fit.left,fit.top,fit.left+Math.min(fit.width,360),fit.top+Math.min(fit.height,68));
  return {surface:surfaceRect,fit,lead};
}
export type View=NonNullable<ReturnType<typeof readingView>>;
export type TurnPlan=ReturnType<typeof composeTurn>;
export const anchored=()=>!['push','aperture'].includes(document.documentElement.dataset.routePrototype||'');
export function composeTurn(before:View,after:View,closing:boolean,source?:Box) {
  const face=closing?before:after, under=closing?after:before;
  const seed=source ?? under.lead;
  const {surface,fit,lead}=face;
  const scale=Math.min(.98,Math.max(.58,seed.width/Math.max(1,lead.width)));
  // Keep the first glyph and the portrait's leading edge in view when a
  // multiline heading reflows between the narrow index and the wide reader.
  const x=(seed.left-surface.left)-(lead.left-surface.left)*scale;
  const y=(seed.top+seed.height/2-surface.top)-(lead.top+lead.height/2-surface.top)*scale;
  const clip=(l:number,t:number,r:number,b:number,radius:number)=>
    `inset(${t}px calc(100% - ${r}px) calc(100% - ${b}px) ${l}px round ${radius}px)`;
  const folded={transform:`translate(${x}px,${y}px) scale(${scale})`,clipPath:clip((seed.left-surface.left-x)/scale,(seed.top-surface.top-y)/scale,(seed.right-surface.left-x)/scale,(seed.bottom-surface.top-y)/scale,Math.min(13,seed.height*.15)/scale)};
  const open={transform:'translate(0px,0px) scale(1)',clipPath:clip(fit.left-surface.left,fit.top-surface.top,fit.right-surface.left,fit.bottom-surface.top,0)};
  return {closing,folded,open};
}
export function publishTurn(plan:TurnPlan) {
  const root=document.documentElement;
  root.dataset.sheet=plan.closing?'close':'open';
  root.style.setProperty('--fold-transform',plan.folded.transform);
  root.style.setProperty('--fold-clip',plan.folded.clipPath);
  root.style.setProperty('--opened-clip',plan.open.clipPath);
}
