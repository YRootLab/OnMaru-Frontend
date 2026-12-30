import { currentContentLanguage } from '@/shared/utils/apiLocale';
import { apiRequest } from '@/shared/api';
import { homeRepository, type PopularSound } from '../api/homeApi';

export function soundEpisodeTitle(item: PopularSound): string {
  return item.story?.audioTitle?.trim() || item.audioTitle?.trim() || item.story?.title || item.title;
}

export function selectHanokSounds(items: PopularSound[]) {
  const titles = new Set<string>();
  return items.filter(item => {
    const title = soundEpisodeTitle(item).trim();
    if (!title || !/한옥|고택|종택|전통\s*가옥|양반\s*가옥|기와집|초가집|hanok|historic house|traditional (?:house|home)|heritage/i.test(title)) return false;
    if (titles.has(title)) return false;
    titles.add(title);
    return true;
  }).slice(0, 3);
}

export async function loadHanokSounds() {
  const page = await homeRepository.listPopularSounds({ category: 'HANOK_HERITAGE', window: 'week', limit: 20 });
  const items = selectHanokSounds(page.items);
  const ranked = items.filter(item => (item.score ?? 0) > 0);
  if (ranked.length || items.length >= 3) return { items: ranked.length ? ranked : items };

  // Older servers return MISSING for theme codes. Never label search results as popular.
  try {
    const result = await apiRequest<{ items: NonNullable<PopularSound['story']>[] }>('/api/stories', {
      method: 'GET', params: { keyword: '한옥', language: currentContentLanguage(), limit: 20 }, cache: 'no-store',
    });
    return { items: selectHanokSounds([...items, ...result.items.map(story => ({
      storyId: story.storyId, title: story.title, story,
    }))]) };
  } catch (error) {
    if (!items.length) throw error;
    return { items };
  }
}
