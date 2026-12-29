import type { SorimaruRepository } from './SorimaruRepository';

export function localizedRepository(source: SorimaruRepository, locale: string): SorimaruRepository {
  const language = ({ en: 'en-US', ja: 'ja-JP', zh: 'zh-CN' } as Record<string,string>)[locale];
  if (!language) return source;
  return {
    listStories: (query, options) => source.listStories({ ...query, language }, options),
    listRegionGroups: (_, options) => source.listRegionGroups(language, options),
    getStoryDetail: (id, _, options) => source.getStoryDetail(id, language, options),
    listNearbyStories: (lat, lng, radius, _, options) => source.listNearbyStories(lat, lng, radius, language, options),
    searchStoriesByKeyword: (keyword, _, options) => source.searchStoriesByKeyword(keyword, language, options),
    getRecommendations: (keyword, _, options) => source.getRecommendations(keyword, language, options),
  };
}
