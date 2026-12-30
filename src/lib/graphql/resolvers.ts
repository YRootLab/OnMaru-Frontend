import { GraphQLError } from 'graphql';
import { HanokDetailService } from '@/features/hanok-archive/public/details';
import { fetchBackendHanokPage } from '@/features/hanok-archive/public/catalog';
import { isOnmaruApiError } from '@/shared/api/errors';
import {
  type TopicCode,
  type WorkType,
  fetchDiscoveryPlaces,
  fetchDiscoveryPlaceDetail,
  fetchDiscoveryWorks,
  fetchDiscoveryWorkDetail,
} from '@/features/k-culture-discovery';

const TOPIC_CODES: readonly TopicCode[] = [
  'TRADITIONAL_SPACE_HERITAGE',
  'TRADITIONAL_EXPERIENCE',
  'TRADITIONAL_FOOD_TEA',
  'K_DRAMA',
  'K_MOVIE',
  'K_POP_MV',
  'K_ARTIST',
];
const WORK_TYPES: readonly WorkType[] = ['DRAMA', 'MOVIE', 'VARIETY', 'MUSIC_VIDEO', 'ARTIST'];
const MAX_PAGE_SIZE = 100;

function parseOptionalCode<T extends string>(value: string | undefined, allowed: readonly T[], field: string): T | undefined {
  if (value === undefined) return undefined;
  if (allowed.includes(value as T)) return value as T;
  throw new GraphQLError(`Invalid ${field}`, { extensions: { code: 'BAD_USER_INPUT' } });
}

function normalizeLimit(limit?: number): number | undefined {
  if (limit === undefined) return undefined;
  if (!Number.isInteger(limit) || limit < 1) {
    throw new GraphQLError('limit must be a positive integer', { extensions: { code: 'BAD_USER_INPUT' } });
  }
  return Math.min(limit, MAX_PAGE_SIZE);
}

function toHanokListItem(item: Awaited<ReturnType<typeof fetchBackendHanokPage>>['items'][number]) {
  return {
    id: item.placeId,
    name: item.name,
    region: item.regionName,
    address: item.addr ?? null,
    lat: item.lat ?? null,
    lng: item.lng ?? null,
    type: item.category,
    badges: item.tags,
    image: item.thumbnailUrl,
    summary: item.summary,
  };
}

type ResolverContext={locale?:string};
function localeArgs(context:ResolverContext): [] | [string] {return context.locale ? [context.locale] : [];}

export const resolvers = {
  Query: {
    hanoks: async (_: unknown, args: { cursor?: string; limit?: number }, context: ResolverContext = {}) => {
      const page = await fetchBackendHanokPage({ cursor: args.cursor, limit: normalizeLimit(args.limit), ...(context.locale ? {locale:context.locale} : {}) });
      return { items: page.items.map(toHanokListItem), hasMore: page.hasMore, nextCursor: page.nextCursor };
    },

    hanok: async (_: unknown, args: { id: string }, context: ResolverContext = {}) => {
      const detail = await HanokDetailService.getHanokDetail(args.id, ...(context.locale ? [null,context.locale] as const : [] as const));
      return {
        id: args.id,
        name: detail.item?.title ?? args.id,
        address: detail.addr ?? '',
        images: detail.images ?? [],
        description: detail.overview ?? '',
        highlights: [],
        contentTags: detail.contentTags ?? [],
        lat: detail.lat ?? null,
        lng: detail.lng ?? null,
      };
    },

    discoveryPlaces: async (
      _: unknown,
      args: {
        topicCode?: string;
        regionCode?: string;
        placeRole?: string;
        workId?: string;
        type?: string;
        sort?: string;
        cursor?: string;
        limit?: number;
      },
      context: ResolverContext = {},
    ) => {
      const result = await fetchDiscoveryPlaces({
        topic: parseOptionalCode(args.topicCode, TOPIC_CODES, 'topicCode'),
        regionCode: args.regionCode,
        placeRole: args.placeRole,
        workId: args.workId,
        type: parseOptionalCode(args.type, WORK_TYPES, 'type'),
        sort: args.sort,
        cursor: args.cursor,
        limit: normalizeLimit(args.limit),
      }, ...localeArgs(context));
      return {
        items: result.items.map((p) => ({
          placeId: p.placeId,
          name: p.name,
          region: p.region.nameKo,
          image: typeof p.placeImage === 'string' ? p.placeImage : p.placeImage?.url ?? null,
          topics: p.topics,
          savedByMe: p.savedByMe,
        })),
        totalCount: result.matchingPlaceCount,
        hasMore: result.hasMore,
        nextCursor: result.nextCursor,
      };
    },

    discoveryPlace: async (_: unknown, args: { id: string }, context: ResolverContext = {}) => {
      let place;
      try {
        place = await fetchDiscoveryPlaceDetail(args.id, ...localeArgs(context));
      } catch (error) {
        if (!isOnmaruApiError(error) || error.status !== 404) throw error;
        // Home catalog includes TourAPI places not yet indexed in Discovery.
        if (!args.id.startsWith('p-tourapi-')) return null;
        try {
          const detail = await HanokDetailService.getHanokDetail(args.id,
            ...(context.locale ? [null, context.locale] as const : [] as const));
          if (!detail.item?.title) return null;
          return { placeId: args.id, name: detail.item.title, address: detail.addr ?? '',
            description: detail.overview ?? '', images: detail.images ?? [],
            lat: detail.lat ?? null, lng: detail.lng ?? null,
            saveAvailable: false, savedByMe: null };
        } catch (fallbackError) {
          if (isOnmaruApiError(fallbackError) && fallbackError.status === 404) return null;
          throw fallbackError;
        }
      }
      if (!place) return null;
      return {
        placeId: place.placeId,
        name: place.name,
        address: place.address,
        description: place.description,
        images: place.images,
        lat: place.coordinates?.latitude ?? null,
        lng: place.coordinates?.longitude ?? null,
        saveAvailable: place.saveAvailable,
        savedByMe: place.savedByMe,
      };
    },

    work: async (_: unknown, args: { id: string }, context: ResolverContext = {}) => {
      let work;
      try {
        work = await fetchDiscoveryWorkDetail(args.id, ...localeArgs(context));
      } catch (error) {
        if (isOnmaruApiError(error) && error.status === 404) return null;
        throw error;
      }
      if (!work) return null;
      return {
        workId: work.workId,
        title: work.canonicalTitle,
        englishTitle: work.englishTitle,
        type: work.type,
        releaseYear: work.releaseYear,
        artwork: work.workArtwork,
        artists: work.artists,
        publicPlaceCount: work.publicPlaceCount,
        workTags: work.workTags,
        summaryPoints: work.summaryPoints,
        officialPageUrl: work.officialPageUrl,
      };
    },

    works: async (
      _: unknown,
      args: { type?: string; q?: string; releaseYear?: number; sort?: string; cursor?: string; limit?: number },
      context: ResolverContext = {},
    ) => {
      const result = await fetchDiscoveryWorks({
        type: parseOptionalCode(args.type, WORK_TYPES, 'type'),
        q: args.q,
        releaseYear: args.releaseYear,
        sort: args.sort,
        cursor: args.cursor,
        limit: normalizeLimit(args.limit),
      });
      return {
        items: result.items.map((work) => ({
          workId: work.workId,
          title: work.canonicalTitle,
          type: work.type,
          releaseYear: work.releaseYear,
          artwork: work.workArtwork,
        })),
        totalCount: result.matchingWorkCount,
        hasMore: result.hasMore,
        nextCursor: result.nextCursor,
      };
    },
  },
};
