// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useSorimaruAudioStore } from '@/features/sorimaru-audio/public/player';
import { useMapStore } from '@/features/map/hooks/useMapStore';
import SorimaruSpotlightBanner from './SorimaruSpotlightBanner';

vi.mock('next-intl', () => ({ useLocale: () => 'ko', useTranslations: () => (key: string) => key }));

const story = (storyId: string, lat: number) => ({
  storyId, title: storyId, audioTitle: storyId, region: { name: '전주시' }, contentTags: [],
  coordinates: { lat, lng: 127.15 }, durationSeconds: 165,
});
const show = (...stories: ReturnType<typeof story>[]) =>
  useSorimaruAudioStore.setState({ availableStories: stories as never });

beforeEach(() => useMapStore.setState({ center: { lat: 35.81, lng: 127.15 } }));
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
