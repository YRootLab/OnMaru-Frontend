import styled from '@emotion/styled';
import { HugeiconsIcon } from '@hugeicons/react';
import { RotateCcwIcon } from '@hugeicons/core-free-icons';

const Notice = styled.div`
  padding: 32px 16px;
  text-align: center;
  color: var(--color-text-primary);
  background: radial-gradient(ellipse at 50% 36%, #ffb96e19, transparent 62%);
  img { display: block; margin: 0 auto 14px; transform-origin: 50% 95%; }
  strong { display: block; font-size: 18px; word-break: keep-all; }
  p { margin: 8px 0 18px; font-size: 14px; color: var(--color-text-secondary); word-break: keep-all; }
  button {
    display: inline-flex; align-items: center; gap: 7px; padding: 0 18px;
    min-height: 44px; border: 0; border-radius: 22px; cursor: pointer;
    background: #ff893c; color: #241d18; font-size: 14px; font-weight: 700;
  }
  button:hover { background: #ff9d5c; }
  @media (prefers-reduced-motion: no-preference) {
    img { animation: look-around 3.6s ease-in-out 1; }
    @keyframes look-around { 25% { transform: rotate(-6deg); } 65% { transform: rotate(5deg); } }
  }
`;

export function RecordNotice({ labels, retry, compact }: { labels: string[]; retry: () => void; compact: boolean }) {
  return (
    <Notice role="alert" style={compact ? {paddingBlock: 12} : undefined}>
      <img src="/images/journey/oni-search-cutout.webp" width={compact ? 54 : 90} alt="" />
      <strong>온이가 기록을 찾지 못했어요</strong>
      <p>{labels.join(' · ')} 데이터를 불러오지 못했어요.<br />잠시 후 다시 시도해 주세요.</p>
      <button type="button" onClick={retry}><HugeiconsIcon icon={RotateCcwIcon} size={16} />다시 시도</button>
    </Notice>
  );
}
