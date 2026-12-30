'use client';

import { useEffect, useRef, useState, type ReactElement } from 'react';
import styled from '@emotion/styled';

const Stage = styled.div`
  position: relative;
  min-width: 0;
  &[data-compact="true"][data-overflow="true"] { padding-inline: 40px; }
`;

export const RailArrow = styled.button`
  position: absolute;
  z-index: 12;
  top: 50%;
  [data-image-aligned="true"] & { top: calc(50% - 36px); }
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid #18243124;
  color: #19202a;
  background: #fffffff5;
  box-shadow: 0 3px 12px #14263818;
  transform: translateY(-50%);
  cursor: pointer;
  &[data-direction="prev"] { left: -12px; }
  &[data-direction="next"] { right: -12px; }
  [data-theme="dark"] & { color: #f8f9fa; background: rgba(41,41,41,.96); border-color: #ffffff38; }
  &:disabled { opacity: .35; cursor: default; }
  &:hover:not(:disabled) { border-color: currentColor; }
  &:focus-visible { outline: 3px solid #f58042; outline-offset: 1px; }
  [data-compact="true"] > & {
    width: 36px;
    height: 36px;
    box-shadow: none;
    &[data-direction="prev"] { left: 0; }
    &[data-direction="next"] { right: 0; }
  }
`;

const directions: Record<string, [string, string]> = {
  ko: ['이전', '다음'], en: ['Previous', 'Next'], ja: ['前へ', '次へ'], zh: ['上一组', '下一组'],
};

/** The child marked data-rail-viewport keeps its native scroll, snap and drag handlers. */
export default function RailNavigation({ label, compact = false, imageAligned = false, children }: {
  label: string; compact?: boolean; imageAligned?: boolean; children: ReactElement;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  const [lang, setLang] = useState('ko');

  useEffect(() => {
    const root = stage.current;
    const row = root?.querySelector<HTMLElement>('[data-rail-viewport]');
    if (!root || !row) return;
    setLang(document.documentElement.lang.split('-')[0] || 'ko');
    function sync() {
      if (!root || !row) return;
      // Measure against the full slot so compact arrows cannot keep themselves visible.
      const fits = row.scrollWidth <= (compact ? root.clientWidth : row.clientWidth) + 1;
      const start = fits || row.scrollLeft <= 1;
      const end = fits || row.scrollWidth - row.clientWidth - row.scrollLeft <= 1;
      setEdges(prev => prev.start === start && prev.end === end ? prev : { start, end });
    }
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(sync);
    function observe() {
      resize?.disconnect();
      resize?.observe(row!);
      for (const item of Array.from(row!.children)) resize?.observe(item);
      sync();
    }
    const changes = new MutationObserver(observe);
    changes.observe(row, { childList: true });
    observe();
    row.addEventListener('scroll', sync, { passive: true });
    return () => {
      row.removeEventListener('scroll', sync);
      changes.disconnect();
      resize?.disconnect();
    };
  }, [compact]);

  function move(direction: number) {
    const row = stage.current?.querySelector<HTMLElement>('[data-rail-viewport]');
    if (!row) return;
    const first = row.children[0];
    const second = row.children[1];
    const step = !compact && second
      ? second.getBoundingClientRect().left - first.getBoundingClientRect().left : 0;
    const distance = step > 0 ? step * Math.max(1, Math.floor(row.clientWidth / step)) : row.clientWidth * .8;
    row.scrollBy({ left: direction * distance,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  const overflow = !edges.start || !edges.end;
  return (
    <Stage ref={stage} data-image-aligned={imageAligned} data-compact={compact} data-overflow={overflow}>
      {children}
      {overflow && [-1, 1].map((dir, i) => (
        <RailArrow key={dir} type="button" data-direction={dir < 0 ? 'prev' : 'next'}
          aria-label={label + ' ' + (directions[lang] ?? directions.ko)[i]}
          disabled={dir < 0 ? edges.start : edges.end} onClick={() => move(dir)}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d={dir < 0 ? 'M12.5 4.5 7 10l5.5 5.5' : 'M7.5 4.5 13 10l-5.5 5.5'}
              stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </RailArrow>
      ))}
    </Stage>
  );
}
