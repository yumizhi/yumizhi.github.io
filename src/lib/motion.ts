import type { CSSProperties } from 'react';

const ease = [.22, 1, .36, 1] as const;
const exitEase = [.4, 0, 1, 1] as const;

export const motionTokens = {
  immediate: .1,
  popup: .16,
  panel: .22,
  exit: .12,
  feedback: .2,
  reveal: .38,
  layout: .48,
  shared: .68,
  pageExchange: .16,
  plate: .34,
  figure: { open: .355, close: .25, ease: 'cubic-bezier(.22,.74,.18,1)' },
  gallery: { step: .285, maximum: .325, ease: 'cubic-bezier(.24,.68,.25,1)' },
  ease,
  exitEase,
  cssEase: `cubic-bezier(${ease.join(',')})`,
  cssExitEase: `cubic-bezier(${exitEase.join(',')})`,
  navigation: { duration: .28, ease },
  selectionSpring: { stiffness: 420, damping: 32, mass: .65, restDelta: .03, restSpeed: .3 },
};

export const motionStyle = {
  '--motion-immediate': `${motionTokens.immediate}s`,
  '--motion-popup': `${motionTokens.popup}s`,
  '--motion-panel': `${motionTokens.panel}s`,
  '--motion-exit': `${motionTokens.exit}s`,
  '--motion-ease': motionTokens.cssEase,
  '--motion-exit-ease': motionTokens.cssExitEase,
} as CSSProperties;
