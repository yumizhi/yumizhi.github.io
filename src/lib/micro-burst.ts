import { burst, circle, twinkle, type Shape } from 'hurrah';

const SPARK_COLORS = ['#8e509f', '#b57cc9', '#d8a4eb', '#7d6c8e'] as const;

/** Crisp 4-point concave diamond optical spark (Apple / Linear micro-confirmation). */
const opticalSpark: Shape = {
  size: [5, 8],
  flip: false,
  spin: false,
  weight: 2,
  draw(context, particle) {
    const r = particle.w * 0.5;
    context.beginPath();
    context.moveTo(0, -r);
    context.quadraticCurveTo(0, 0, r, 0);
    context.quadraticCurveTo(0, 0, 0, r);
    context.quadraticCurveTo(0, 0, -r, 0);
    context.quadraticCurveTo(0, 0, 0, -r);
    context.closePath();
    context.fill();
  },
};

const opticalDot = circle({
  size: [2.2, 3.6],
  flip: false,
  spin: false,
  weight: 1,
});

const sparkShapes: readonly Shape[] = [opticalSpark, opticalDot];
const sparkBehaviors = [twinkle({ speed: 12, depth: 0.45 })];

/**
 * Fires a restrained jewel-fine particle micro-burst centered on `origin`.
 * Reserved for explicit high-confirmation actions such as clipboard copy.
 */
export function triggerTactileBurst(origin: Element | null | undefined): void {
  if (typeof window === 'undefined' || !origin) return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  try {
    void burst({
      from: origin,
      count: 14,
      spread: 360,
      even: true,
      speed: 0.34,
      gravity: 0.14,
      drag: 0.90,
      duration: 560,
      fade: 0.22,
      colors: SPARK_COLORS,
      shapes: sparkShapes,
      behaviors: sparkBehaviors,
      reducedMotion: 'respect',
    }).catch(() => {});
  } catch {
    // Headless or canvas-restricted environments silently skip the visual spark.
  }
}
