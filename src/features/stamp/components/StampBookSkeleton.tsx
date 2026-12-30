'use client';

import styled from '@emotion/styled';

export const StampSkeleton = styled.span<{ $width: number; $height: number; $round?: boolean }>`
  display: block;
  width: min(100%, ${({ $width }) => $width}px);
  height: ${({ $height }) => $height}px;
  border-radius: ${({ $round }) => $round ? '50%' : '7px'};
  background: linear-gradient(90deg, var(--color-bg-surface) 30%, var(--color-border-subtle) 50%, var(--color-bg-surface) 70%);
  background-size: 200% 100%;
  animation: stamp-skeleton-shimmer 1.6s ease-in-out infinite;
  @keyframes stamp-skeleton-shimmer { to { background-position: -200% 0; } }
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;
