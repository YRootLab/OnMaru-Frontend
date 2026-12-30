import type { Page } from '@playwright/test';

export const e2eOrigin = new URL(
  process.env.PLAYWRIGHT_TEST_BASE_URL ?? `http://localhost:${process.env.E2E_PORT ?? '3000'}`,
).origin;

export const corsHeaders = {
  'access-control-allow-origin': e2eOrigin,
  'access-control-allow-credentials': 'true',
};

export const mockQaStories = [
  {
    storyId: 'qa-story-1',
    title: 'QA 테스트 이야기 1',
    audioTitle: '한옥 처마의 빗소리',
    category: '한옥',
    region: {
      regionCode: 'qa-region-1',
      name: '서울특별시',
      level: 'PROVINCE',
      parentRegionCode: null,
    },
    coordinates: null,
    durationSeconds: 180,
    imageUrl: '/images/hanok/hanok-main.png',
    linkedPlaceId: null,
    contentTags: ['한옥'],
    savedByMe: false,
  },
];

export function attachPageErrorCollector(page: Page): Error[] {
  const pageErrors: Error[] = [];
  page.on('pageerror', (err) => pageErrors.push(err));
  return pageErrors;
}
