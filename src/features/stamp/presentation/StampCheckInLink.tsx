'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useStampEligibility } from './useStampEligibility';

export function StampCheckInLink({ placeId }: { placeId: string }) {
  const { item } = useStampEligibility(placeId);
  if (!item?.eligible) return null;
  return <EligibleStampCheckInLink placeId={placeId} />;
}

export function EligibleStampCheckInLink({ placeId, english }: { placeId: string; english?: boolean }) {
  const t = useTranslations('visit');
  const label = english === true ? 'Check in on the map' : t('checkInOnMap');
  return <Link href={`/map?stampPlace=${encodeURIComponent(placeId)}`}>{label}</Link>;
}
