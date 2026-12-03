'use client';

import { useEffect, useMemo, useState } from 'react';
import styled from '@emotion/styled';
import SharedSectionHeading from '@/shared/components/SectionHeading';
import { surface } from '@/design-system/tokens';
import type { IPresenceTransport } from '@/features/realtime-presence/application/presence.port';
import { usePresenceRoom } from '@/features/realtime-presence/application/usePresenceRoom';
import { createConfiguredPresenceTransport } from '@/features/realtime-presence/infrastructure/presenceTransportFactory';
import { ROOM_ID_HANOK_ARCHIVE } from '@/features/realtime-presence/domain/presence.rooms';
import { LivePresenceBadge } from '@/features/realtime-presence/presentation/components/LivePresenceBadge';

const SectionHeader = styled(SharedSectionHeading)`
  margin-bottom: 16px;
`;

const PresenceCard = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  border-radius: 18px;
  border: 1px solid #ececea;
  background: linear-gradient(135deg, #fff7f2 0%, #ffffff 60%);

  [data-theme='dark'] & {
    border-color: rgba(255, 255, 255, 0.1);
    background: ${surface.dark.card};
  }
`;

const PresenceCopy = styled.p`
  margin: 0;
  color: #777;
  font-size: 13px;
  line-height: 1.5;

  [data-theme='dark'] & { color: rgba(216, 229, 255, 0.6); }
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

  return (
    <section>
      <SectionHeader title="지금 온마루" subtitle="같은 시간, 다른 여행자들과 함께 둘러보는 중이에요." />
      <PresenceCard>
        <LivePresenceBadge connection={connection} snapshot={snapshot} />
        <PresenceCopy>마음에 드는 한옥에서 반딧불로 온기를 남겨 보세요.</PresenceCopy>
      </PresenceCard>
    </section>
  );
}
