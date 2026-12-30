import styled from '@emotion/styled';
import { HugeiconsIcon } from '@hugeicons/react';
import { RotateCcwIcon } from '@hugeicons/core-free-icons';
import { borderRadius, fontSize, fontWeight } from '@/design-system/tokens';

const Notice = styled.div`
  padding: 32px 16px;
  text-align: center;
  color: var(--color-text-primary);
  background: radial-gradient(ellipse at 50% 36%, #ffb96e19, transparent 62%);
  img { display: block; margin: 0 auto 14px; transform-origin: 50% 95%; }
  strong { display: block; font-size: ${fontSize.lg}; word-break: keep-all; }
  p { margin: 8px 0 18px; font-size: ${fontSize.sm}; color: var(--color-text-secondary); word-break: keep-all; }
  button {
    display: inline-flex; align-items: center; gap: 7px; padding: 0 18px;
    min-height: 44px; border: 0; border-radius: ${borderRadius.full}; cursor: pointer;
    background: #ff893c; color: #241d18; font-size: ${fontSize.sm}; font-weight: ${fontWeight.bold};
  }
  button:hover { background: #ff9d5c; }
  &[data-compact="true"] {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 4px 16px;
    text-align: left;
    padding: 18px 4px;
    background: none;
    border-bottom: 1px solid var(--color-border-subtle);
    img { grid-row: span 2; margin: 0; }
    strong { font-size: ${fontSize.base}; }
    p { margin: 0; }
    button { grid-column: 3; grid-row: 1 / 3; }
    @media (max-width: 560px) {
      grid-template-columns: auto 1fr;
      gap: 6px 12px;
      button { grid-area: 3 / 2; justify-self: start; margin-top: 6px; }
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    img { animation: look-around 3.6s ease-in-out 1; }
    @keyframes look-around { 25% { transform: rotate(-6deg); } 65% { transform: rotate(5deg); } }
  }
`;

export function RecordNotice({ labels, retry, compact }: { labels: string[]; retry: () => void; compact: boolean }) {
  return (
    <Notice role="alert" data-compact={compact}>
      <img src="/images/journey/oni-search-cutout.webp" width={compact ? 54 : 90} alt="" />
      <strong>{compact ? "아직 불러오지 못한 기록이 있어요" : "온이가 기록을 찾지 못했어요"}</strong>
      <p>{labels.join(' · ')}{!compact && <> 데이터를 불러오지 못했어요.<br />잠시 후 다시 시도해 주세요.</>}</p>
      <button type="button" onClick={retry}><HugeiconsIcon icon={RotateCcwIcon} size={16} />다시 시도</button>
    </Notice>
  );
}
