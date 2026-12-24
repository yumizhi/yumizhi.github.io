// Exact Newton-Raphson cubic-bezier solver for silky S-curve section glides.
function bezierEase(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleDX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const dx = sampleX(t) - x;
      if (Math.abs(dx) < 1e-5) break;
      const d = sampleDX(t);
      if (Math.abs(d) < 1e-5) break;
      t -= dx / d;
    }
    return sampleY(Math.max(0, Math.min(1, t)));
  };
}

const sectionGlideCurve = bezierEase(0.26, 0, 0.16, 1);

// Keep the contents marker and actual anchor landing on the same baseline.
export function sectionScrollTop(target: HTMLElement, rootInset: number, maxScroll: number) {
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  let top = target.offsetTop;
  for (let parent = target.offsetParent as HTMLElement | null; parent; parent = parent.offsetParent as HTMLElement | null) {
    top += parent.offsetTop + parent.clientTop;
  }
  return Math.max(0, Math.min(maxScroll, top - margin - rootInset));
}

function pulseSectionLocator(target: HTMLElement) {
  const heading = target.matches('h1, h2, h3, h4')
    ? target
    : target.querySelector<HTMLElement>('h1, h2, h3, h4') ?? target;
  if (!heading.animate) return;
  const box = heading.getBoundingClientRect();
  if (!box.width || box.top < 0 || box.top > innerHeight - 20) return;
  const height = Math.min(28, Math.max(18, (parseFloat(getComputedStyle(heading).fontSize) || 22) * 0.92));
  const mark = document.createElement('span');
  mark.setAttribute('aria-hidden', 'true');
  Object.assign(mark.style, {
    position: 'absolute',
    pointerEvents: 'none',
    zIndex: '6',
    width: '3px',
    height: `${height}px`,
    borderRadius: '2px',
    background: 'var(--nju)',
    left: `${Math.max(3, box.left - 12)}px`,
    top: `${scrollY + box.top + height * 0.2}px`,
    transformOrigin: 'center top',
  });
  document.body.append(mark);
  const anim = mark.animate(
    [
      { transform: 'scaleY(0.4)', opacity: 0.9 },
      { transform: 'scaleY(1)', opacity: 1, offset: 0.35 },
      { transform: 'scaleY(0)', opacity: 0 },
    ],
    { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' },
  );
  const remove = () => { anim.cancel(); mark.remove(); };
  anim.onfinish = remove;
  return remove;
}

export function jumpToSection(target: HTMLElement, hash: string) {
  const root = document.documentElement;
  const from = scrollY;
  const to = sectionScrollTop(
    target,
    parseFloat(getComputedStyle(root).scrollPaddingTop) || 0,
    Math.max(0, document.body.offsetHeight - innerHeight),
  );
  const distance = Math.abs(to - from);
  const direction = Math.sign(to - from);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame = 0;
  let clearLocator: (() => void) | undefined;
  let cancelled = false;

  function stop() {
    if (cancelled) return;
    cancelled = true;
    cancelAnimationFrame(frame);
    clearLocator?.();
    delete root.dataset.sectionJump;
  }

  function land() {
    if (cancelled) return;
    window.scrollTo({ top: to, behavior: 'instant' });
  }

  // The fragment is a real history entry, including the reader's return path.
  if (location.hash !== hash) {
    const oldURL = location.href;
    const state = { ...history.state };
    delete state.publicationEntry;
    delete state.publicationDepth;
    history.pushState(state, '', hash);
    window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL, newURL: location.href }));
  }
  if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
  target.focus({ preventScroll: true });
  if (reduced || distance <= 2) {
    land();
    return;
  }

  // Velvety S-curve acceleration and deceleration for nearby and distant sections alike.
  root.dataset.sectionJump = direction > 0 ? 'forward' : 'back';
  const start = performance.now();
  const duration = Math.max(200, Math.min(520, 150 + Math.sqrt(distance) * 5.6));
  const step = (now: number) => {
    const t = Math.max(0, Math.min(1, (now - start) / duration));
    const eased = sectionGlideCurve(t);
    window.scrollTo({ top: from + (to - from) * eased, behavior: 'instant' });
    if (t < 1) {
      frame = requestAnimationFrame(step);
    } else {
      delete root.dataset.sectionJump;
      cancelled = true;
      clearLocator = pulseSectionLocator(target);
    }
  };
  frame = requestAnimationFrame(step);
  return stop;
}
