import { createScreenHanokService } from '../application/screenHanok';
import { getFallbackScreenHanoks, type ScreenHanokItem, type ScreenHanokFilterParams } from '../data/screenHanokFallback';
import { fetchBackendScreenHanoks, saveScreenHanokPlace, unsaveScreenHanokPlace } from '../infrastructure/screenHanokSource';

export type { ScreenHanokItem, ScreenHanokFilterParams };
export type ScreenHanokMediaType = ScreenHanokItem['mediaType'];

export const screenHanokService = createScreenHanokService({
  list: fetchBackendScreenHanoks,
  fallback: getFallbackScreenHanoks,
  save: saveScreenHanokPlace,
  unsave: unsaveScreenHanokPlace,
});
