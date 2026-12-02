// Only the paper image travels. The dialog keeps its ordinary focus and dismissal behavior.
type Flight = { ghost: HTMLImageElement; source: HTMLImageElement; target: HTMLImageElement; animation: Animation };
let active: Flight | undefined;

function clear(flight: Flight) {
  flight.animation.cancel();
  flight.ghost.remove();
  flight.source.style.removeProperty('visibility');
  flight.target.style.removeProperty('visibility');
  if (active === flight) active = undefined;
}
export function stopFigureFlight(source: HTMLImageElement | null) {
  if (active && active.source === source) clear(active);
}

function visibleInset(rect: DOMRect, clip?: Element | null) {
  const bounds = clip?.getBoundingClientRect();
  const top = Math.max(0, bounds?.top ?? 0);
  const right = Math.min(innerWidth, bounds?.right ?? innerWidth);
  const bottom = Math.min(innerHeight, bounds?.bottom ?? innerHeight);
  const left = Math.max(0, bounds?.left ?? 0);
  const values = [ (top-rect.top)/rect.height, (rect.right-right)/rect.width, (rect.bottom-bottom)/rect.height, (left-rect.left)/rect.width ];
  return 'inset(' + values.map(n => Math.min(100,Math.max(0,n*100)) + '%').join(' ') + ')';
}

export function moveFigure(source: HTMLImageElement, target: HTMLImageElement, opening: boolean) {
  const from = opening ? source : target;
  const to = opening ? target : source;
  const previous = active?.source === source ? active.ghost : undefined;
  const start = (previous ?? from).getBoundingClientRect();
  const end = to.getBoundingClientRect();
  const startClip = previous ? getComputedStyle(previous).clipPath : visibleInset(start, from.closest('.paper-lightbox-viewport'));
  if (active) clear(active);
  if (!start.width || !end.width || !end.height || !source.complete || !source.naturalWidth ||
    matchMedia('(prefers-reduced-motion: reduce)').matches || typeof source.animate !== 'function') return;

  const ghost = source.cloneNode(false) as HTMLImageElement;
  ghost.className = 'paper-image-flight';
  ghost.alt = '';
  ghost.setAttribute('aria-hidden','true');
  ghost.removeAttribute('loading');
  Object.assign(ghost.style, {left:end.x+'px', top:end.y+'px', width:end.width+'px', height:end.height+'px', backgroundColor:getComputedStyle(to).backgroundColor});
  document.body.append(ghost);
  target.style.visibility = source.style.visibility = 'hidden';
  const animation = ghost.animate([
    {transform:'translate('+ (start.x-end.x) +'px,'+ (start.y-end.y) +'px) scale('+ start.width/end.width +','+ start.height/end.height +')', clipPath:startClip},
    {transform:'none',clipPath:visibleInset(end,to.closest('.paper-lightbox-viewport'))}
  ],{duration:opening?310:230,easing:'cubic-bezier(.2,.75,.18,1)',fill:'both'});
  const flight = {ghost, source, target, animation};
  active = flight;
  animation.onfinish = () => clear(flight);
}
