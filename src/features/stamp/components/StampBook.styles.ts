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
  border-radius: 10px;
  background: var(--color-bg-card);
  color: ${TEXT};
  font: inherit;
  cursor: pointer;
`;
