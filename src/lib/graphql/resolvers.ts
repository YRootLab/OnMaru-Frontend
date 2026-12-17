import { fetchBackendHanoks } from '@/features/hanok-archive/infrastructure/backendHanokSource';
import { fetchBackendHanokDetail } from '@/features/hanok-archive/infrastructure/backendHanokDetailSource';
import {
  fetchDiscoveryPlaces,
  fetchDiscoveryPlaceDetail,
  fetchDiscoveryWorks,
  fetchDiscoveryWorkDetail,
  savePlace,
  unsavePlace,
} from '@/features/k-culture-discovery/infrastructure/discoverySource';

export const resolvers = {
  Query: {
    hanoks: async (_: unknown, args: { cursor?: string; limit?: number }) => {
      const all = await fetchBackendHanoks();
      return { items: all, hasMore: false, nextCursor: null };
    },

    hanok: async (_: unknown, args: { id: string }) => {
      const detail = await fetchBackendHanokDetail(args.id);
      return {
        id: detail.placeId,
        name: detail.name,
        address: detail.address,
        images: detail.images.map((img) => img.url),
        description: detail.description,
        highlights: detail.highlights ?? [],
        contentTags: detail.contentTags,
        lat: detail.coordinates?.lat ?? null,
        lng: detail.coordinates?.lng ?? null,
      };
    },

    discoveryPlaces: async (
      _: unknown,
      args: { topicCode?: string; regionCode?: string; page?: number },
    ) => {
      const result = await fetchDiscoveryPlaces({
        topic: args.topicCode as any,
        regionCode: args.regionCode,
      });
      return {
        items: result.items.map((p) => ({
          placeId: p.placeId,
          name: p.name,
          region: p.region.nameKo,
          image: typeof p.placeImage === 'string' ? p.placeImage : (p.placeImage as any)?.url ?? null,
          topics: p.topics as string[],
          savedByMe: p.savedByMe,
        })),
        totalCount: result.items.length,
      };
    },

    discoveryPlace: async (_: unknown, args: { id: string }) => {
      const p = await fetchDiscoveryPlaceDetail(args.id);
      if (!p) return null;
      return {
        placeId: p.placeId,
        name: p.name,
        address: p.address,
        description: p.description,
        images: p.images,
        lat: p.coordinates?.latitude ?? null,
        lng: p.coordinates?.longitude ?? null,
      };
    },

    work: async (_: unknown, args: { id: string }) => {
      const w = await fetchDiscoveryWorkDetail(args.id);
      if (!w) return null;
      return {
        workId: w.workId,
        title: w.canonicalTitle,
        type: w.type,
        releaseYear: w.releaseYear,
        artwork: w.workArtwork,
        summaryPoints: w.summaryPoints,
        officialPageUrl: w.officialPageUrl,
      };
    },

    works: async (_: unknown, args: { topicCode?: string; page?: number }) => {
      const result = await fetchDiscoveryWorks();
      return {
        items: result.items.map((w) => ({
          workId: w.workId,
          title: w.canonicalTitle,
          type: w.type,
          releaseYear: w.releaseYear,
          artwork: w.workArtwork,
        })),
        totalCount: result.items.length,
      };
    },
  },

  Mutation: {
    savePlace: async (_: unknown, args: { placeId: string }) => {
      await savePlace(args.placeId);
      return true;
    },
    unsavePlace: async (_: unknown, args: { placeId: string }) => {
      await unsavePlace(args.placeId);
      return true;
    },
  },
};
