'use client';

import { Link } from '@/i18n/navigation';
import { useStampEligibility } from './useStampEligibility';

export function StampCheckInLink({ placeId }: { placeId: string }) {
  const { item } = useStampEligibility(placeId);
  if (!item?.eligible) return null;
  return <EligibleStampCheckInLink placeId={placeId} />;
}

export function EligibleStampCheckInLink({ placeId, english = false }: { placeId: string; english?: boolean }) {
  return <Link href={`/map?stampPlace=${encodeURIComponent(placeId)}`}>{english ? "Check in on the map" : "지도에서 방문 인증하기"}</Link>;
}
