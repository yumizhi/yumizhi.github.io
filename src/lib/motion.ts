import type { CSSProperties } from 'react';

const ease = [.2, .85, .28, 1] as const;
const exitEase = [.4, 0, 1, 1] as const;

export const motionTokens = {
  immediate: .1,
  popup: .16,
  panel: .2,
  exit: .12,
  feedback: .18,
  reveal: .24,
  layout: .2,
  shared: .26,
  pageExchange: .14,
  plate: .22,
  figure: {
    open: .34,
    close: .25,
    ease: 'cubic-bezier(0.2, 0.9, 0.22, 1)',
    closeEase: 'cubic-bezier(0.25, 0.88, 0.28, 1)',
  },
  gallery: { step: .2, maximum: .23, ease: 'cubic-bezier(.2, .85, .28, 1)' },
  ease,
  exitEase,
  cssEase: `cubic-bezier(${ease.join(',')})`,
  cssExitEase: `cubic-bezier(${exitEase.join(',')})`,
  navigation: { duration: .22, ease },
  selectionSpring: { stiffness: 420, damping: 21.5, mass: .72, restDelta: .25, restSpeed: .8 },
};

export const motionStyle = {
  '--motion-immediate': `${motionTokens.immediate}s`,
  '--motion-popup': `${motionTokens.popup}s`,
  '--motion-panel': `${motionTokens.panel}s`,
  '--motion-exit': `${motionTokens.exit}s`,
  '--motion-ease': motionTokens.cssEase,
  '--motion-exit-ease': motionTokens.cssExitEase,
} as CSSProperties;
