'use client';

import { useEffect, useMemo, useState } from 'react';
import styled from '@emotion/styled';
import SharedSectionHeading from '@/shared/components/SectionHeading';
import { palette, ringShadow, surface } from '@/design-system/tokens';
import type { IPresenceTransport } from '@/features/realtime-presence/application/presence.port';
import { usePresenceRoom } from '@/features/realtime-presence/application/usePresenceRoom';
import { createConfiguredPresenceTransport } from '@/features/realtime-presence/infrastructure/presenceTransportFactory';
import { ROOM_ID_HANOK_ARCHIVE } from '@/features/realtime-presence/domain/presence.rooms';
import { getTodayVisitorsText } from '@/features/realtime-presence/presentation/badgeLogic';

const SectionHeader = styled(SharedSectionHeading)`
  margin-bottom: 16px;
`;

const Card = styled.div`
  display: flex;
  align-items: center;
  width: fit-content;
  max-width: 100%;
  flex-wrap: wrap;
  gap: 16px;
  padding: 18px 22px;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: ${ringShadow.light.card};

  [data-theme='dark'] & {
    background: ${surface.dark.surface};
    box-shadow: ${ringShadow.dark.card};
  }

  @media (max-width: 560px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
`;

const Live = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
`;

const Dot = styled.span`
  flex-shrink: 0;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: ${palette.juhong[500]};
  box-shadow: 0 0 0 4px ${palette.juhong[100]};
  animation: onmaru-live-pulse 1.9s ease-in-out infinite;

  [data-theme='dark'] & { box-shadow: 0 0 0 4px ${palette.juhong[950]}; }

  @keyframes onmaru-live-pulse {
    0%, 100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.25); opacity: 0.7; }
  }

  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

const MainText = styled.span`
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: #242424;

  [data-theme='dark'] & { color: #f5f5f5; }
`;

const Today = styled.span`
  flex-shrink: 0;
  font-size: 12.5px;
  color: #8b95a1;

  [data-theme='dark'] & { color: #a1a1aa; }
`;

export default function HomeLivePresence() {
  // presence 연결은 브라우저 전용이라 마운트 후에만 렌더(SSR/하이드레이션 안전).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return <HomeLivePresenceInner />;
}

function HomeLivePresenceInner() {
  // 기능이 꺼져 있으면('none') transport는 null → 아무것도 렌더하지 않는다.
  const transport = useMemo<IPresenceTransport | null>(() => createConfiguredPresenceTransport(), []);
  if (!transport) return null;
  return <HomeLivePresenceRoom transport={transport} />;
}

function HomeLivePresenceRoom({ transport }: { transport: IPresenceTransport }) {
  const { connection, snapshot } = usePresenceRoom(ROOM_ID_HANOK_ARCHIVE, transport);

  // 연결 실패(degraded)·스냅샷 없음이면 섹션 자체를 숨겨 빈 자리를 남기지 않는다.
  if (connection === 'degraded' || !snapshot) return null;

  const count = snapshot.activeCount;
  const mainText = count >= 2 ? `${count}명이 지금 함께 둘러보는 중` : '지금 온이와 함께 둘러보는 중이에요';
  const todayText = getTodayVisitorsText(snapshot.todayVisitors);

  return (
    <section>
      <SectionHeader title="지금 온마루" subtitle="지금 이 순간, 함께 둘러보는 사람들." />
      <Card>
        <Live>
          <Dot aria-hidden="true" />
          <MainText>{mainText}</MainText>
        </Live>
        {todayText && <Today>{todayText}</Today>}
      </Card>
    </section>
  );
}
