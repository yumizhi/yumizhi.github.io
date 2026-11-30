import { useSyncExternalStore } from 'react';

const query = '(prefers-reduced-motion: reduce)';

function subscribe(notify: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
}

export function useReducedMotionPreference(serverPreference = true) {
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => serverPreference);
}
