import { useTranslations } from 'next-intl';

/** Shows a region key such as '충북' in the current language. */
export function useRegionName() {
  const t = useTranslations('hanok.regionDisplay');
  return (region: string) => (t.has(region as never) ? t(region as never) : region);
}
