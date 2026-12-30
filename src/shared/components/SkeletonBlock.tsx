import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { borderRadius } from '@/design-system/tokens';

const shimmer = keyframes`
  from { background-position: 200% 0; }
  to { background-position: -200% 0; }
`;

export const SkeletonBlock = styled.div`
  --base: #e9e9e7;
  --shine: #f4f4f3;
  [data-theme='dark'] & {
    --base: #363636;
    --shine: #434343;
  }
  background: linear-gradient(100deg, var(--base) 35%, var(--shine) 50%, var(--base) 65%) 0 0 / 200% 100%;
  border-radius: ${borderRadius.sm};
  @media (prefers-reduced-motion: no-preference) {
    animation: ${shimmer} 2s linear infinite;
  }
`;
