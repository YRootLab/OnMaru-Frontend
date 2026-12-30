import { getHanokDetail } from '../application/getHanokDetail';
import { fetchBackendHanokDetail } from '../infrastructure/backendHanokDetailSource';
import { PlaceService } from '@/features/map/public/places';

export const HanokDetailService = {
  getHanokDetail: (placeId: string, contentTypeId?: string | null) =>
    getHanokDetail({
      backend: process.env.NEXT_PUBLIC_API_URL ? fetchBackendHanokDetail : undefined,
      tour: (id, type) => PlaceService.getPlaceDetail(id, type),
    }, placeId, contentTypeId),
};
