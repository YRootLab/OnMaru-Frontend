import { getApiV1BaseUrl } from '@/shared/api';

export type IllustrationTheme = 'garden' | 'hanok' | 'gate' | 'market';

export function illustrationUrl(theme: IllustrationTheme) {
  return getApiV1BaseUrl() + '/planner/illustrations/v1/' + theme;
}
