// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useSorimaruAudioStore } from '@/features/sorimaru-audio/public/player';
import { useMapStore } from '@/features/map/hooks/useMapStore';
import SorimaruSpotlightBanner from './SorimaruSpotlightBanner';

const mockLocale = vi.hoisted(() => ({ value: 'ko' }));
vi.mock('next-intl', () => ({ useLocale: () => mockLocale.value, useTranslations: () => (key: string) => key }));

const story = (storyId: string, lat: number, overrides?: { title?: string; audioTitle?: string }) => ({
  storyId, title: overrides?.title ?? storyId, audioTitle: overrides?.audioTitle ?? storyId, region: { name: '전주시' }, contentTags: [],
  coordinates: { lat, lng: 127.15 }, durationSeconds: 165,
});
const show = (...stories: ReturnType<typeof story>[]) =>
  useSorimaruAudioStore.setState({ availableStories: stories as never });

beforeEach(() => {
  mockLocale.value = 'ko';
  useMapStore.setState({ center: { lat: 35.81, lng: 127.15 } });
});
afterEach(cleanup);

it('shows the closest nearby story', () => {
  show(story('먼 이야기', 35.84), story('가까운 이야기', 35.811));
  render(<SorimaruSpotlightBanner />);
  expect(screen.getByText('가까운 이야기')).toBeTruthy();
});

it('hides when only distant or no stories are loaded', () => {
  show(story('서울 이야기', 37.57));
  const { container, rerender } = render(<SorimaruSpotlightBanner />);
  expect(container.childElementCount).toBe(0);
  show();
  rerender(<SorimaruSpotlightBanner />);
  expect(container.childElementCount).toBe(0);
});

it('prefers translated title over Korean audioTitle on non-ko locale and keeps original toggle', () => {
  mockLocale.value = 'en';
  show(story('s1', 35.811, { title: 'Jeonju Hanok Sound', audioTitle: '전주 한옥 소리' }));
  render(<SorimaruSpotlightBanner />);
  expect(screen.getByText('Jeonju Hanok Sound')).toBeTruthy();
  expect(screen.getByText('originalKorean')).toBeTruthy();
  expect(screen.getByText('전주 한옥 소리').closest('details')).toBeTruthy();
});
