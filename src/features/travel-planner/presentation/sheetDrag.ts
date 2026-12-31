/** Mobile only: drags the schedule sheet between its open and folded heights. Touch events, because the list scrolls too. */
export function bindSheetDrag(panel: HTMLElement, collapse: (collapsed: boolean) => void) {
  const workspace = panel.parentElement!;
  let from: { x: number; y: number; height: number; list: Element | null; at: number } | undefined;
  let dragging = false;
  let folded = false;
  const settle = (collapsed: boolean) => {
    collapse(collapsed);
    dragging = false;
    delete workspace.dataset.dragging;
    workspace.style.removeProperty('--drag');
  };
  const start = (e: TouchEvent) => {
    // A second finger cancels the drag.
    if (dragging) settle(folded);
    from = undefined;
    if (e.touches.length !== 1 || window.matchMedia('(min-width: 761px)').matches) return;
    const list = (e.target as Element).closest('[data-lenis-prevent]');
    if (list && list.scrollTop > 0) return;
    const { clientX: x, clientY: y } = e.touches[0];
    folded = workspace.dataset.collapsed === 'true';
    from = { x, y, height: panel.offsetHeight, list, at: e.timeStamp };
  };
  const move = (e: TouchEvent) => {
    if (!from) return;
    const dy = e.touches[0].clientY - from.y;
    if (!dragging) {
      const dx = Math.abs(e.touches[0].clientX - from.x);
      if (Math.max(dx, Math.abs(dy)) < 6) return;
      // Sideways swipes move the date strip; swiping up in an open sheet scrolls its list.
      if (dx > Math.abs(dy) || dy > 0 === folded) {
        from = undefined;
        return;
      }
      dragging = true;
      workspace.dataset.dragging = '';
      if (folded) collapse(false);
    }
    e.preventDefault();
    const [min, max] = folded ? [from.height, window.innerHeight * 0.7] : [164, from.height];
    workspace.style.setProperty('--drag', Math.min(max, Math.max(min, from.height - dy)) + 'px');
  };
  const end = (e: TouchEvent) => {
    if (from && dragging) {
      const dy = e.changedTouches[0].clientY - from.y;
      const far = Math.abs(dy) > 80 || Math.abs(dy) / Math.max(1, e.timeStamp - from.at) > 0.5;
      const toward = dy > 0 !== folded;
      settle(far && toward && e.type !== 'touchcancel' ? !folded : folded);
    }
    from = undefined;
  };
  panel.addEventListener('touchstart', start, { passive: true });
  panel.addEventListener('touchmove', move, { passive: false });
  panel.addEventListener('touchend', end);
  panel.addEventListener('touchcancel', end);
  return () => {
    panel.removeEventListener('touchstart', start);
    panel.removeEventListener('touchmove', move);
    panel.removeEventListener('touchend', end);
    panel.removeEventListener('touchcancel', end);
  };
}
