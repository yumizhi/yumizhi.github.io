import { motionTokens } from '@/lib/motion';

type Flight = {
  ghost: HTMLElement;
  scrim: HTMLDivElement;
  animations: Animation[];
  primary: Animation;
  source: HTMLImageElement;
  sourceBox: HTMLElement | null;
  target: HTMLImageElement;
  dialog: HTMLElement | null;
  overlay: HTMLElement | null;
  opening: boolean;
  inline: DOMRect;
  expanded: DOMRect;
};

let active: Flight | undefined;
let preference: MediaQueryList | undefined;
const motionPreference = () => (preference ??= matchMedia('(prefers-reduced-motion: reduce)'));

function clear(flight: Flight) {
  flight.primary.onfinish = null;
  for (const anim of flight.animations) anim.cancel();
  flight.scrim.remove();
  flight.ghost.remove();
  flight.source.style.removeProperty('visibility');
  flight.sourceBox?.removeAttribute('data-in-flight');
  flight.target.style.removeProperty('visibility');
  flight.dialog?.removeAttribute('data-in-flight');
  flight.overlay?.removeAttribute('data-in-flight');
  motionPreference().removeEventListener('change', preferenceChanged);
  if (active === flight) active = undefined;
  document.documentElement.dispatchEvent(new Event('scroll'));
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
  const values = [
    (top - rect.top) / rect.height,
    (rect.right - right) / rect.width,
    (rect.bottom - bottom) / rect.height,
    (left - rect.left) / rect.width,
  ];
  return 'inset(' + values.map(n => Math.min(100, Math.max(0, n * 100)) + '%').join(' ') + ')';
}

function distance(a: DOMRect, b: DOMRect) {
  return Math.hypot(a.left - b.left, a.top - b.top, a.width - b.width, a.height - b.height);
}

export function moveFigure(source: HTMLImageElement, target: HTMLImageElement, opening: boolean) {
  const inline = source.getBoundingClientRect();
  const expanded = target.getBoundingClientRect();
  const sourceBox = source.closest<HTMLElement>('.paper-feature-image');
  const viewportEl = target.closest<HTMLElement>('.paper-lightbox-viewport');
  const dialogEl = target.closest<HTMLElement>('.paper-lightbox');
  const overlayEl = document.querySelector<HTMLElement>('.paper-lightbox-overlay');
  const previous = active?.source === source ? active : undefined;

  if (
    previous &&
    previous.opening !== opening &&
    distance(inline, previous.inline) < 2 &&
    distance(expanded, previous.expanded) < 2 &&
    !motionPreference().matches
  ) {
    // Reversing mid-flight retraces the exact unified card aperture, shadow,
    // header bar reveal and backdrop opacity along the same clock.
    previous.target.style.removeProperty('visibility');
    previous.dialog?.removeAttribute('data-in-flight');
    previous.overlay?.removeAttribute('data-in-flight');
    previous.target = target;
    previous.dialog = dialogEl;
    previous.overlay = overlayEl;
    source.style.visibility = target.style.visibility = 'hidden';
    sourceBox?.setAttribute('data-in-flight', '');
    if (opening) {
      dialogEl?.setAttribute('data-in-flight', '');
      overlayEl?.setAttribute('data-in-flight', '');
    }
    previous.opening = opening;
    for (const anim of previous.animations) anim.reverse();
    return;
  }

  const fromEl = previous
    ? (previous.ghost.querySelector<HTMLImageElement>('.paper-flight-plate') ?? previous.ghost)
    : (opening ? source : target);
  const toEl = opening ? target : source;
  const start = fromEl.getBoundingClientRect();
  const end = opening ? expanded : inline;

  if (
    !start.width ||
    !start.height ||
    !end.width ||
    !end.height ||
    !source.complete ||
    !source.naturalWidth ||
    motionPreference().matches ||
    typeof source.animate !== 'function'
  ) {
    if (active) clear(active);
    return;
  }

  const pixels =
    (fromEl instanceof HTMLImageElement && fromEl.currentSrc) ||
    source.currentSrc ||
    source.src;
  const isZoomed = viewportEl?.getAttribute('data-zoomed') === 'true';
  const dialogRect = dialogEl?.getBoundingClientRect();
  const scaleToInline = inline.width / expanded.width;
  const proportional = !isZoomed && Math.abs(scaleToInline * expanded.height - inline.height) < 1.5;

  const timing = motionTokens.figure;
  const baseMs = (opening ? timing.open : timing.close) * 1000;
  const ease = opening ? timing.ease : (timing.closeEase ?? timing.ease);
  const fullDist = Math.max(1, distance(inline, expanded));
  const duration = previous
    ? Math.max(110, Math.min(1, Math.sqrt(distance(start, end) / fullDist)) * baseMs)
    : baseMs;

  const startClip = previous ? getComputedStyle(fromEl).clipPath : visibleInset(start, fromEl.closest('.paper-lightbox-viewport'));
  const startRadiusPx =
    (parseFloat(getComputedStyle(fromEl).borderTopLeftRadius) || 12) *
    start.width /
    ((fromEl as HTMLElement).offsetWidth || start.width);
  const endStyle = getComputedStyle(toEl);

  if (active) clear(active);

  const scrim = document.createElement('div');
  scrim.setAttribute('aria-hidden', 'true');
  scrim.setAttribute('data-glass-skip', '');
  scrim.className = 'paper-flight-scrim';
  document.body.append(scrim);

  const animations: Animation[] = [];
  animations.push(
    scrim.animate(
      opening ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }],
      { duration, easing: ease, fill: 'both' },
    ),
  );

  let ghost: HTMLElement;
  let primary: Animation;

  if (proportional && dialogEl && dialogRect && dialogRect.width > 0 && dialogRect.height > 0 && !previous) {
    // Unified Monograph Sheet Morph: the poster and its framed Quick-Look sheet
    // travel as one continuous card. As the poster rises from the article, its
    // mat frame and editorial top bar unfold directly out of its own borders.
    const padTop = Math.max(0, expanded.top - dialogRect.top);
    const padRight = Math.max(0, dialogRect.right - expanded.right);
    const padBottom = Math.max(0, dialogRect.bottom - expanded.bottom);
    const padLeft = Math.max(0, expanded.left - dialogRect.left);

    const inlineBoxRadius = parseFloat(getComputedStyle(sourceBox ?? source).borderTopLeftRadius) || 12;
    const dialogRadius = getComputedStyle(dialogEl).borderTopLeftRadius || '18px';
    const dx = inline.left - dialogRect.left - padLeft * scaleToInline;
    const dy = inline.top - dialogRect.top - padTop * scaleToInline;

    const card = document.createElement('div');
    card.setAttribute('aria-hidden', 'true');
    card.setAttribute('data-glass-skip', '');
    card.className = 'paper-image-flight paper-image-flight--card';
    Object.assign(card.style, {
      left: `${dialogRect.left}px`,
      top: `${dialogRect.top}px`,
      width: `${dialogRect.width}px`,
      height: `${dialogRect.height}px`,
    });

    const shadowEl = document.createElement('div');
    shadowEl.className = 'paper-flight-shadow';

    const surfaceEl = document.createElement('div');
    surfaceEl.className = 'paper-flight-surface';

    const barEl = dialogEl.querySelector<HTMLElement>('.paper-lightbox-bar');
    let barClone: HTMLElement | undefined;
    if (barEl) {
      barClone = barEl.cloneNode(true) as HTMLElement;
      barClone.removeAttribute('id');
      barClone.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
      surfaceEl.append(barClone);
    }

    const plate = new Image();
    plate.src = pixels;
    plate.alt = '';
    plate.className = 'paper-flight-plate';
    Object.assign(plate.style, {
      left: `${padLeft}px`,
      top: `${padTop}px`,
      width: `${expanded.width}px`,
      height: `${expanded.height}px`,
    });
    surfaceEl.append(plate);
    card.append(shadowEl, surfaceEl);
    document.body.append(card);

    const inlineTransform = `translate(${dx}px, ${dy}px) scale(${scaleToInline})`;
    const inlineClip = `inset(${padTop}px ${padRight}px ${padBottom}px ${padLeft}px round ${inlineBoxRadius / scaleToInline}px)`;
    const expandedClip = `inset(0px 0px 0px 0px round ${dialogRadius})`;
    const inlineShadowTransform = `translate(${padLeft}px, ${padTop}px) scale(${expanded.width / dialogRect.width}, ${expanded.height / dialogRect.height})`;

    primary = card.animate(
      opening
        ? [{ transform: inlineTransform }, { transform: 'none' }]
        : [{ transform: 'none' }, { transform: inlineTransform }],
      { duration, easing: ease, fill: 'both' },
    );
    animations.push(primary);

    animations.push(
      surfaceEl.animate(
        opening
          ? [{ clipPath: inlineClip }, { clipPath: expandedClip }]
          : [{ clipPath: expandedClip }, { clipPath: inlineClip }],
        { duration, easing: ease, fill: 'both' },
      ),
    );

    animations.push(
      shadowEl.animate(
        opening
          ? [{ transform: inlineShadowTransform, opacity: 0.16 }, { transform: 'none', opacity: 1 }]
          : [{ transform: 'none', opacity: 1 }, { transform: inlineShadowTransform, opacity: 0.16 }],
        { duration, easing: ease, fill: 'both' },
      ),
    );

    if (barClone) {
      animations.push(
        barClone.animate(
          opening
            ? [
                { opacity: 0, transform: 'translateY(5px)' },
                { opacity: 0, transform: 'translateY(4px)', offset: 0.22 },
                { opacity: 1, transform: 'translateY(0px)' },
              ]
            : [
                { opacity: 1, transform: 'translateY(0px)' },
                { opacity: 0, transform: 'translateY(4px)', offset: 0.78 },
                { opacity: 0, transform: 'translateY(5px)' },
              ],
          { duration, easing: ease, fill: 'both' },
        ),
      );
    }

    ghost = card;
  } else {
    // Cropped / zoomed viewport fallback (e.g. closing from a panned 100% zoom
    // view or opening a mobile architecture schematic directly at actual size).
    const img = new Image();
    img.src = pixels;
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    img.setAttribute('data-glass-skip', '');
    img.className = 'paper-image-flight';
    Object.assign(img.style, {
      left: `${end.x}px`,
      top: `${end.y}px`,
      width: `${end.width}px`,
      height: `${end.height}px`,
      objectFit: 'contain',
      backgroundColor: endStyle.backgroundColor,
    });
    document.body.append(img);

    const scale = start.width / end.width;
    const translate = `translate(${start.x - end.x}px, ${start.y - end.y}px)`;
    const sameAspect = Math.abs(scale * end.height - start.height) < 0.5;
    const first = sameAspect
      ? { transform: `${translate} scale(${scale})`, borderRadius: `${startRadiusPx / scale}px` }
      : { transform: translate, width: `${start.width}px`, height: `${start.height}px`, borderRadius: `${startRadiusPx}px` };
    const last = {
      transform: 'none',
      clipPath: visibleInset(end, toEl.closest('.paper-lightbox-viewport')),
      borderRadius: endStyle.borderTopLeftRadius,
    };
    primary = img.animate(
      [{ ...first, clipPath: startClip }, sameAspect ? last : { ...last, width: `${end.width}px`, height: `${end.height}px` }],
      { duration, easing: ease, fill: 'both' },
    );
    animations.push(primary);
    ghost = img;
  }

  source.style.visibility = target.style.visibility = 'hidden';
  sourceBox?.setAttribute('data-in-flight', '');
  if (opening) {
    dialogEl?.setAttribute('data-in-flight', '');
    overlayEl?.setAttribute('data-in-flight', '');
  }

  const flight: Flight = {
    ghost,
    scrim,
    animations,
    primary,
    source,
    sourceBox,
    target,
    dialog: dialogEl,
    overlay: overlayEl,
    opening,
    inline,
    expanded,
  };
  active = flight;
  motionPreference().addEventListener('change', preferenceChanged);
  primary.onfinish = () => clear(flight);
}
