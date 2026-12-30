import type { SheetSnap } from '@/features/map/types';

const TABBAR_TOP_OFFSET = 'calc(58px + max(12px, env(safe-area-inset-bottom)))';

export const SNAP_CSS: Record<SheetSnap, string> = {
  peek: `calc(${TABBAR_TOP_OFFSET} + 40px)`,
  half: '46dvh',
  full: '86dvh',
};
