import { triggerTactileBurst } from './micro-burst';

// Rich crystal-amethyst, iris-violet & royal-periwinkle water refraction palette.
// Note: glass-wave-model's lightStyle() automatically scales strength * 0.6 and blur * 0.35
// on light surfaces, so LIGHT_WATER omits pale/white tints (matching upstream LIGHT_PALETTES)
// to render as a crisp, unmistakable liquid-glass caustic rather than washing out on white paper.
const LIGHT_WATER = ['#6F3B96', '#8E54B8', '#7952CC', '#A864B8', '#9068D4'] as const;
const DARK_WATER = ['#8B4EC2', '#B17CEE', '#7F68D8', '#D4A2F6', '#9F5CE8'] as const;

// Tuned Jakub Antalik WebGL2 optical water wave: clear liquid meniscus ripple,
// restrained crystal-amethyst tint, minimal RGB dispersion (no 3D-glasses fringe),
// and soft viewport edges.
const COPY_WATER_WAVE = {
  anticipation: 0.1,
  travel: 2.45,
  pull: 10,
  inhale: 20,
  amplitude: 19,
  lensWidth: 102,
  swell: 13,
  aberration: 0.14,
  blur: 10.2,
  blurAhead: 48,
  blurBehind: 120,
  lead: 74,
  tail: 165,
  strength: 0.48,
  rimWidth: 9,
  rimStrength: 0.1,
  rimFade: 1.5,
  linger: -0.25,
  hairlineWidth: 0,
  hairlineOpacity: 0,
  particleCount: 28,
  particleSize: 1.5,
  particleLife: 2.0,
  particleSpread: 0.7,
} as const;

function fallbackCssRing(trigger: Element, dark: boolean) {
  const rect = trigger.getBoundingClientRect();
  if (!rect.width || !rect.height || !document.body.animate) return;
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const startW = Math.max(28, Math.min(rect.width + 4, 112));
  const startH = Math.max(28, Math.min(rect.height + 4, 52));
  const ring = document.createElement('span');
  ring.setAttribute('aria-hidden', 'true');
  ring.dataset.copyRipple = '';
  Object.assign(ring.style, {
    position: 'fixed',
    left: `${cx}px`,
    top: `${cy}px`,
    width: `${startW}px`,
    height: `${startH}px`,
    translate: '-50% -50%',
    borderRadius: '999px',
    pointerEvents: 'none',
    zIndex: '80',
    border: dark
      ? '1.25px solid oklch(0.78 0.12 320 / 0.52)'
      : '1.25px solid oklch(0.50 0.15 320 / 0.38)',
  });
  document.body.append(ring);
  const expandX = (startW + 56) / startW;
  const expandY = (startH + 56) / startH;
  const wave = ring.animate(
    [
      { scale: '0.94 0.94', opacity: 0.9 },
      { scale: `${expandX.toFixed(3)} ${expandY.toFixed(3)}`, opacity: 0 },
    ],
    { duration: 720, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' },
  );
  wave.onfinish = () => { wave.cancel(); ring.remove(); };
}

export function confirmCopy(trigger: Element | null) {
  if (!trigger?.isConnected || document.hidden) return;
  const reduced = matchMedia(
    '(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (forced-colors: active), (prefers-contrast: more)',
  );
  if (reduced.matches) return;

  triggerTactileBurst(trigger);
  const page = location.href;

  void Promise.all([
    import('@/components/liquid-glass/glass-sweep'),
    import('@/components/liquid-glass/dom-snapshot').then(({ prepareSnapshotIcons }) => prepareSnapshotIcons()),
  ]).then(([{ sweepFrom, sweepPage }]) => {
    if (!trigger.isConnected || !trigger.getClientRects().length || location.href !== page || reduced.matches || document.hidden) return;
    const source = sweepFrom(trigger, 'center');
    if (source.at.x < 0 || source.at.x > innerWidth || source.at.y < 0 || source.at.y > innerHeight) return;
    const dark = document.documentElement.classList.contains('dark');
    const played = sweepPage({
      ...source,
      inPlace: true,
      colors: dark ? DARK_WATER : LIGHT_WATER,
      tune: { wave: COPY_WATER_WAVE },
      work: Promise.resolve(),
      change: () => {},
    });
    if (!played) fallbackCssRing(trigger, dark);
  }).catch(() => {
    if (trigger.isConnected) fallbackCssRing(trigger, document.documentElement.classList.contains('dark'));
  });
}
