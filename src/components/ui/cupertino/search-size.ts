// Retarget from the height on screen before the browser paints changed rows.
// The outer dialog keeps its normal viewport cap and keyboard navigation.
export function followResults(panel: HTMLDivElement | null) {
  if (!panel) return;
  let target = panel.getBoundingClientRect().height;
  let running: Animation | undefined;
  const resize = () => {
    const from = running?.playState === 'running' ? panel.getBoundingClientRect().height : target;
    running?.cancel();
    target = panel.getBoundingClientRect().height;
    if (Math.abs(target - from) < 1 || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    running = panel.animate([
      { height: from + 'px', flex: '0 1 auto' },
      { height: target + 'px', flex: '0 1 auto' },
    ], { duration: 195, easing: 'cubic-bezier(.2,.83,.25,1)', id: 'search-resize' });
  };
  const changes = new MutationObserver(resize);
  changes.observe(panel, { childList: true, subtree: true, characterData: true });
  window.addEventListener('resize', resize);
  return () => {
    changes.disconnect();
    window.removeEventListener('resize', resize);
    running?.cancel();
  };
}
