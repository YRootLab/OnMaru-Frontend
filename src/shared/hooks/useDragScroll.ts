'use client';

import { useCallback, useRef, useState } from 'react';

/**
 * 마우스로 가로 스크롤 영역을 끌어서 스크롤한다(스크롤바 숨긴 데스크톱용).
 * 터치는 네이티브 스크롤을 쓰므로 건드리지 않는다.
 * 드래그로 이동한 경우엔 직후의 클릭(카드 링크 이동)을 막는다.
 */
export function useDragScroll<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T | null>(null);
  const [dragging, setDragging] = useState(false);
  const stateRef = useRef({ down: false, startX: 0, scrollLeft: 0, moved: false });

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    const el = ref.current;
    if (!el || e.button !== 0) return;
    stateRef.current = { down: true, startX: e.pageX, scrollLeft: el.scrollLeft, moved: false };
  }, []);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    const el = ref.current;
    const s = stateRef.current;
    if (!el || !s.down) return;
    const walk = e.pageX - s.startX;
    if (!s.moved && Math.abs(walk) > 4) {
      s.moved = true;
      setDragging(true);
    }
    if (s.moved) el.scrollLeft = s.scrollLeft - walk;
  }, []);

  const end = useCallback(() => {
    if (!stateRef.current.down) return;
    stateRef.current.down = false;
    if (stateRef.current.moved) setDragging(false);
  }, []);

  // 드래그였다면 직후 발생하는 자식 링크/버튼 클릭을 한 번 삼킨다.
  const onClickCapture = useCallback((e: React.MouseEvent) => {
    if (stateRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      stateRef.current.moved = false;
    }
  }, []);

  // 카드 사진이나 링크를 잡으면 브라우저가 그 이미지를 끌어 버려 스크롤이 멈춘다.
  const onDragStart = useCallback((e: React.DragEvent) => e.preventDefault(), []);

  return {
    ref,
    dragging,
    handlers: { onMouseDown, onMouseMove, onMouseUp: end, onMouseLeave: end, onDragStart, onClickCapture },
  };
}
