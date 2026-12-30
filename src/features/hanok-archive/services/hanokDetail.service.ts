import { getHanokDetail } from '../application/getHanokDetail';
import { fetchBackendHanokDetail } from '../infrastructure/backendHanokDetailSource';
import { PlaceService } from '@/features/map/public/places';

export const HanokDetailService = {
  getHanokDetail: (placeId: string, contentTypeId?: string | null, locale?: string) =>
    getHanokDetail({
      backend: process.env.NEXT_PUBLIC_API_URL ? (locale ? (id) => fetchBackendHanokDetail(id, locale) : fetchBackendHanokDetail) : undefined,
      tour: (id, type) => PlaceService.getPlaceDetail(id, type),
    }, placeId, contentTypeId),
};
