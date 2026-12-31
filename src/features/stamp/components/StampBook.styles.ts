import styled from '@emotion/styled';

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
