'use client';

import type { ReactNode, WheelEvent } from 'react';
import styled from '@emotion/styled';
import { HugeiconsIcon } from '@hugeicons/react';
import { ChevronLeftIcon, ChevronRightIcon } from '@hugeicons/core-free-icons';
import { meok } from '@/design-system/tokens';
import { useDragScroll } from '@/shared/hooks/useDragScroll';

const Container = styled.div`
  position: relative;
  width: 100%;

  &:hover > button {
    opacity: 1;
    pointer-events: auto;
  }
`;

const FloatingNavBtn = styled.button<{ $direction: 'left' | 'right' }>`
  position: absolute;
  top: calc(50% - 14px);
  ${({ $direction }) => ($direction === 'left' ? 'left: 4px;' : 'right: 4px;')}
  transform: translateY(-50%);
  z-index: 10;

  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;

  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(25, 31, 40, 0.08);
  box-shadow: var(--shadow-md);
  color: ${meok[700]};
  cursor: pointer;

  opacity: 0;
  pointer-events: none;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    background: #ffffff;
    color: ${meok[900]};
    transform: translateY(-50%) scale(1.1);
    box-shadow: var(--shadow-lg);
  }

  [data-theme='dark'] & {
    background: rgba(30, 32, 38, 0.92);
    border-color: rgba(255, 255, 255, 0.1);
    color: ${meok[200]};

    &:hover {
      background: rgba(45, 48, 56, 0.95);
      color: #ffffff;
    }
  }

  &:active {
    transform: translateY(-50%) scale(0.95);
  }

  @media (max-width: 768px) {
    display: none;
  }
`;

const Scroller = styled.div<{ $dragging?: boolean }>`
  display: flex;
  gap: 14px;
  overflow-x: auto;
  scroll-behavior: ${({ $dragging }) => ($dragging ? 'auto' : 'smooth')};
  scroll-snap-type: ${({ $dragging }) => ($dragging ? 'none' : 'x mandatory')};
  ${({ $dragging }) => $dragging && 'cursor: grabbing; user-select: none; & > * { cursor: inherit; }'}
  scrollbar-width: none;
  padding: 6px 2px 14px;

  &::-webkit-scrollbar {
    display: none;
  }
`;

interface CardScrollerProps {
  label: string;
  /** 불러오는 중에는 넘길 카드가 없으므로 생략한다. */
  nav?: { previous: string; next: string; step: number };
  children: ReactNode;
}

/** 버튼, 휠, 마우스 끌기로 넘기는 가로 카드 줄 */
export function CardScroller({ label, nav, children }: CardScrollerProps) {
  const { ref, dragging, handlers } = useDragScroll<HTMLDivElement>();
  const scroll = (left: number) => ref.current?.scrollBy({ left, behavior: 'smooth' });
  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (ref.current && Math.abs(e.deltaY) > Math.abs(e.deltaX)) ref.current.scrollLeft += e.deltaY;
  };

  return (
    <Container>
      {nav && (
        <>
          <FloatingNavBtn $direction="left" type="button" onClick={() => scroll(-nav.step)} aria-label={nav.previous}>
            <HugeiconsIcon icon={ChevronLeftIcon} size={18} strokeWidth={2} />
          </FloatingNavBtn>
          <FloatingNavBtn $direction="right" type="button" onClick={() => scroll(nav.step)} aria-label={nav.next}>
            <HugeiconsIcon icon={ChevronRightIcon} size={18} strokeWidth={2} />
          </FloatingNavBtn>
        </>
      )}
      <Scroller ref={ref} $dragging={dragging} {...handlers} onWheel={handleWheel} role="region" aria-label={label}>
        {children}
      </Scroller>
    </Container>
  );
}
