// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

const usePlaceDetail = vi.hoisted(() => vi.fn());
vi.mock('@/features/map/hooks/usePlaceDetail', () => ({ usePlaceDetail }));
vi.mock('@/i18n/useExploreCopy', () => ({ useExploreCopy: () => (key: string) => key }));

import TodayHanokHero from './TodayHanokHero';
import { todayHanokId } from '@/features/map/domain/todayHanok';

afterEach(cleanup);

it('opens the hanok on the map', () => {
  usePlaceDetail.mockReturnValue({ error: null, data: {
    title: '강릉 선교장', overview: '소개', images: ['http://example.com/a.jpg'], mapx: 128.8, mapy: 37.7, addr1: '강릉', tel: null,
  } });
  const onSelect = vi.fn();
  render(<TodayHanokHero onSelect={onSelect} />);
  fireEvent.click(screen.getByRole('button', { name: '강릉 선교장' }));
  expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: todayHanokId(), lat: 37.7, lng: 128.8, image: 'https://example.com/a.jpg' }));
});

it('disappears when the detail request fails', () => {
  usePlaceDetail.mockReturnValue({ error: '실패', data: null });
  const { container } = render(<TodayHanokHero onSelect={vi.fn()} />);
  expect(container.childElementCount).toBe(0);
});
