type Point = { lat: number; lng: number };

// Cursor positions arrive up to 15 times a second. Move between them instead of jumping.
export function createGlide(start: Point, move: (point: Point) => void, duration = 120) {
  let current = start;
  let frame = 0;
  return {
    to(target: Point) {
      cancelAnimationFrame(frame);
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return move((current = target));
      const from = current;
      const began = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - began) / duration));
        current = { lat: from.lat + (target.lat - from.lat) * t, lng: from.lng + (target.lng - from.lng) * t };
        move(current);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    },
    stop: () => cancelAnimationFrame(frame),
  };
}
