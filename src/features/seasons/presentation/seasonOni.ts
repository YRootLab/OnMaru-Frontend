import type { SeasonId } from '../domain/seasons';

export const SEASON_ONI: Record<SeasonId, { src: string; alt: string }> = {
  spring: { src: '/images/seasons/oni_spring.webp', alt: '봄의 온이' },
  summer: { src: '/images/seasons/oni_summer.webp', alt: '여름의 온이' },
  autumn: { src: '/images/seasons/oni_autumn.webp', alt: '가을의 온이' },
  winter: { src: '/images/seasons/oni_winter.webp', alt: '겨울의 온이' },
};
