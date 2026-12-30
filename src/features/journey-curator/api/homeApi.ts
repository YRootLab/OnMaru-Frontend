import { currentContentLanguage } from '@/shared/utils/apiLocale';
import { apiRequest, type ApiRequestOptions } from '@/shared/api';
import type { CursorPage } from '@/lib/api/cursor';
import type { JourneySchemaVersion } from './journeyContract';

type RequestFn = <T>(path: string, options?: ApiRequestOptions) => Promise<T>;

export type HomeCursorPage<T> = {
  schemaVersion: JourneySchemaVersion;
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type CourseCategory = {
  code: string;
  label: string;
  filterable: boolean;
};

export type CuratedCourse = {
  placeId: string;
  name: string;
  category: string;
  regionName: string;
  thumbnailUrl: string | null;
  summary: string;
  tags: string[];
  savedByMe: boolean;
};

export type TrendingSound = {
  storyId: string;
  title: string;
  audioTitle?: string;
  locationName?: string;
  formattedDuration?: string;
  playTime?: string;
  rank?: number;
  score?: number;
  playCount?: number;
  saveCount?: number;
  savedByMe?: boolean;
};

export type PopularSound = TrendingSound & {
  story?: {
    audioTitle?: string;
    storyId: string;
    title: string;
    category?: string;
    region?: { name?: string };
    durationSeconds?: number;
    imageUrl?: string | null;
    savedByMe?: boolean;
  };
};

export type LanguageStatus = 'OK' | 'FALLBACK' | 'FALLBACK_RECENT';

export type PopularRegion = {
  region: {
    regionCode: string;
    parentRegionCode: string | null;
    name: string;
    level: string;
  };
  reviewCount: number;
};

export type PopularSoundsResponse = { items: PopularSound[]; basis?: string; languageStatus?: LanguageStatus };

export type HomeReview = {
  thumbnailUrl?: string | null;
  isSample?: boolean;
  id: string;
  placeId: string;
  placeName: string;
  lat: number;
  lng: number;
  text: string;
  mood?: '북적' | '한적';
  score?: 1 | 2 | 3 | 4 | 5;
  tags?: string[];
  likeCount: number;
  likedByMe: boolean;
  createdAt: string;
  author?: { displayName: string; characterId?: string; backgroundId?: string };
};

export type PopularRegionsResponse = {
  items: PopularRegion[];
  unassignedCount?: number;
};

export type HomeRepository = {
  listCuratedCourses(category?: string): Promise<HomeCursorPage<CuratedCourse>>;
  listCourseCategories(): Promise<{ items: CourseCategory[] }>;
  listTrendingSounds(): Promise<HomeCursorPage<TrendingSound>>;
  listPopularSounds(input?: { category?: string; limit?: number; window?: 'week' | 'all'; language?: string }): Promise<PopularSoundsResponse>;
  listPopularRegions(): Promise<PopularRegionsResponse>;
  listLatestReviews(limit?: number): Promise<{ items: HomeReview[] }>;
};

export function createHomeRepository(request: RequestFn = apiRequest): HomeRepository {
  return {
    listCuratedCourses(category?: string) {
      return request<HomeCursorPage<CuratedCourse>>('/home/curated-courses', {
        method: 'GET',
        params: { weekly: true, limit: 40, ...(category ? { category } : {}) },
        cache: 'no-store',
      });
    },
    listCourseCategories() {
      return request<{ schemaVersion: JourneySchemaVersion; items: CourseCategory[] }>('/home/course-categories', {
        method: 'GET',
        cache: 'no-store',
      });
    },
    listTrendingSounds() {
      return request<HomeCursorPage<TrendingSound>>('/home/trending-sounds', {
        method: 'GET',
        params: { language: currentContentLanguage(), limit: 20 },
        cache: 'no-store',
      });
    },
    listPopularSounds(input = {}) {
      return request<PopularSoundsResponse>('/home/popular-sounds', {
        method: 'GET',
        params: { category: input.category, limit: input.limit ?? 7, window: input.window ?? 'week', language: input.language ?? currentContentLanguage() },
        cache: 'no-store',
      });
    },
    listPopularRegions() {
      return request<PopularRegionsResponse>('/home/popular-regions', {
        method: 'GET',
        cache: 'no-store',
      });
    },
    async listLatestReviews(limit = 6) {
      const page = await request<CursorPage<HomeReview>>('/visit-reviews', {
        method: 'GET',
        params: { scope: 'ALL', limit },
        cache: 'no-store',
      });
      return { items: page.items };
    },
  };
}

export const homeRepository = createHomeRepository();
