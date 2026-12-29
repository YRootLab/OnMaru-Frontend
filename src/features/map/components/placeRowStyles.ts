import { css } from '@emotion/react';

export const placeRowPadding = '8px 14px';
export const placeRowGap = '14px';
export const placeThumbnail = css`
  width: 88px;
  height: 88px;
  aspect-ratio: 1 / 1;
  flex-shrink: 0;
  border-radius: 11.2px;
  @media (max-width: 1023px) {
    width: 80px;
    height: 80px;
    border-radius: 10.2px;
  }
`;
