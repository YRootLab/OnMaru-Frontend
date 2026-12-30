import type { ScreenHanokItem, ScreenHanokFilterParams } from '../data/screenHanokFallback';

interface ScreenHanokSources {
  list(params?: ScreenHanokFilterParams): Promise<ScreenHanokItem[]>;
  fallback(params?: ScreenHanokFilterParams): ScreenHanokItem[];
  save(placeId: string): Promise<void>;
  unsave(placeId: string): Promise<void>;
}

export function createScreenHanokService(sources: ScreenHanokSources) {
  return {
    async getScreenHanoks(params?: ScreenHanokFilterParams): Promise<ScreenHanokItem[]> {
      try {
        const items = await sources.list(params);
        if (items.length) return items;
      } catch {
        // The local catalog also covers a temporarily unavailable backend.
      }
      return sources.fallback(params);
    },

    async toggleSavePlace(placeId: string, currentSaved: boolean): Promise<boolean> {
      if (currentSaved) await sources.unsave(placeId);
      else await sources.save(placeId);
      return !currentSaved;
    },
  };
}
