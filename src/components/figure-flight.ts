import { motionTokens } from '@/lib/motion';

type Flight = {
  ghost: HTMLImageElement; source: HTMLImageElement; target: HTMLImageElement;
  animation: Animation; opening: boolean; inline: DOMRect; expanded: DOMRect;
};
let active: Flight | undefined;
let preference: MediaQueryList | undefined;
const motionPreference = () => preference ??= matchMedia('(prefers-reduced-motion: reduce)');

function clear(flight: Flight) {
  flight.animation.onfinish = null;
  flight.animation.cancel();
  flight.ghost.remove();
  flight.source.style.removeProperty('visibility');
  flight.target.style.removeProperty('visibility');
  motionPreference().removeEventListener('change', preferenceChanged);
  if (active === flight) active = undefined;
}
function preferenceChanged(event: MediaQueryListEvent) {
  if (event.matches && active) clear(active);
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
  const values = [(top - rect.top) / rect.height, (rect.right - right) / rect.width,
    (rect.bottom - bottom) / rect.height, (left - rect.left) / rect.width];
  return 'inset(' + values.map(n => Math.min(100, Math.max(0, n * 100)) + '%').join(' ') + ')';
}

function distance(a: DOMRect, b: DOMRect) {
  return Math.hypot(a.left - b.left, a.top - b.top, a.width - b.width, a.height - b.height);
}

export function moveFigure(source: HTMLImageElement, target: HTMLImageElement, opening: boolean) {
  const inline = source.getBoundingClientRect();
  const expanded = target.getBoundingClientRect();
  const previous = active?.source === source ? active : undefined;
  if (previous && previous.opening !== opening && distance(inline, previous.inline) < 2 &&
    distance(expanded, previous.expanded) < 2 && !motionPreference().matches) {
    // A second press retraces the same crop, geometry and easing, including
    // when the dialog has mounted a new copy of the expanded image.
    previous.target.style.removeProperty('visibility');
    previous.target = target;
    source.style.visibility = target.style.visibility = 'hidden';
    previous.opening = opening;
    previous.animation.reverse();
    return;
  }

  const from = previous?.ghost ?? (opening ? source : target);
  const to = opening ? target : source;
  const start = from.getBoundingClientRect();
  const end = opening ? expanded : inline;
  if (!start.width || !start.height || !end.width || !end.height || !source.complete ||
    !source.naturalWidth || motionPreference().matches || typeof source.animate !== 'function') {
    if (active) clear(active);
    return;
  }
  const fromStyle = getComputedStyle(from);
  const startClip = previous ? fromStyle.clipPath : visibleInset(start, from.closest('.paper-lightbox-viewport'));
  const startRadius = (parseFloat(fromStyle.borderTopLeftRadius) || 0) * start.width / (from.offsetWidth || start.width);
  const endStyle = getComputedStyle(to);
  const pixels = from.currentSrc || source.currentSrc;
  if (active) clear(active);

  const ghost = new Image();
  ghost.src = pixels;
  ghost.alt = '';
  ghost.inert = true;
  ghost.className = 'paper-image-flight';
  Object.assign(ghost.style, {left:end.x+'px', top:end.y+'px', width:end.width+'px',
    height:end.height+'px', objectFit:'contain', backgroundColor:endStyle.backgroundColor});
  document.body.append(ghost);
  source.style.visibility = target.style.visibility = 'hidden';
  const timing = motionTokens.figure;
  const fraction = Math.sqrt(distance(start, end) / Math.max(1, distance(inline, expanded)));
  const duration = Math.min(1, fraction) * (opening ? timing.open : timing.close) * 1000;
  const scale = start.width / end.width;
  const translate = `translate(${start.x - end.x}px, ${start.y - end.y}px)`;
  // A matched image needs only a compositor transform. A zoomed or newly
  // cropped viewport can have another shape; animate its isolated frame and
  // let object-fit maintain the proportions of the actual image inside.
  const proportional = Math.abs(scale * end.height - start.height) < .5;
  const first = proportional
    ? { transform: `${translate} scale(${scale})`, borderRadius: startRadius / scale + 'px' }
    : { transform: translate, width: start.width + 'px', height: start.height + 'px', borderRadius: startRadius + 'px' };
  const last = { transform: 'none', clipPath: visibleInset(end, to.closest('.paper-lightbox-viewport')),
    borderRadius: endStyle.borderTopLeftRadius };
  const animation = ghost.animate([{ ...first, clipPath: startClip },
    proportional ? last : { ...last, width: end.width + 'px', height: end.height + 'px' }],
    { duration, easing: timing.ease, fill: 'both' });
  const flight = { ghost, source, target, animation, opening, inline, expanded };
  active = flight;
  motionPreference().addEventListener('change', preferenceChanged);
  animation.onfinish = () => clear(flight);
}
