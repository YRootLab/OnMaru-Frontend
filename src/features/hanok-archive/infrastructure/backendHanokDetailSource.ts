import { apiGet } from '@/shared/api';
import type { BackendPlaceDetail } from '../application/getHanokDetail';

export type { BackendPlaceDetail } from '../application/getHanokDetail';

export async function fetchBackendHanokDetail(placeId: string, locale?: string): Promise<BackendPlaceDetail> {
  return apiGet<BackendPlaceDetail>(`/hanoks/${encodeURIComponent(placeId)}`, ...(locale ? [{locale}] as const : [] as const));
}
