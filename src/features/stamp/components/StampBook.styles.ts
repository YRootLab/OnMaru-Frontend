import styled from '@emotion/styled';

// 수결첩은 차콜과 회색을 쓰고, 주황은 핵심 버튼(primary-fill)과 받을 수 있는 선물에만 남긴다.
// 이 범위 안의 색만 바꾸므로 지도 등 다른 화면은 그대로다.
export const STAMP_TONE = `
  --color-action-primary: var(--color-text-primary);
  --color-action-primary-text: var(--color-text-primary);
  --color-action-primary-bg: var(--color-bg-surface);
`;

export const ACCENT = 'var(--color-action-primary-text)';
export const PROGRESS = 'var(--color-progress-bar)';
export const TEXT = 'var(--color-text-primary)';
export const TEXT_SUBTLE = 'var(--color-text-secondary)';
export const DIVIDER = 'var(--color-border-subtle)';

export const RetryButton = styled.button`
  height: 44px;
  padding: 0 18px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md);
  background: var(--color-bg-card);
  color: ${TEXT};
  font: inherit;
  cursor: pointer;
`;

export const PrimaryActionButton = styled.button`
  border: 0;
  border-radius: var(--radius-lg);
  background: var(--color-action-primary-fill);
  color: #ffffff;
  font: inherit;
  font-size: 17px;
  font-weight: 700;
  cursor: pointer;

  &:hover {
    background: var(--color-action-primary-fill-hover);
  }

  &:focus-visible {
    outline: 2px solid ${TEXT};
    outline-offset: 2px;
  }
`;
