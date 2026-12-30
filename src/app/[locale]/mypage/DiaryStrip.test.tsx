// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { DiaryStrip } from './TravelNotes';

const read = vi.hoisted(() => vi.fn());
vi.mock('@/features/travel-planner/public/journal', () => ({ useLatestDiary: read, Artwork: () => null }));
vi.mock('@/i18n/navigation', () => ({ Link: 'a' }));
afterEach(cleanup);

it('계정에 완성된 일기가 없을 때만 예시를 넘겨보고 플래너로 이동한다', () => {
  read.mockReturnValue({ data: null });
  render(<DiaryStrip />);
  expect(screen.getByText('AI 여행 일기 · 예시')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: '다음 장' }));
  expect(screen.getByText('한 입만 먹자고 했는데')).toBeTruthy();
  expect(screen.getByRole('link').getAttribute('href')).toBe('/planner');
});

it('로딩, 오류, 실제 일기에 예시를 섞지 않는다', () => {
  read.mockReturnValue({});
  const view = render(<DiaryStrip />);
  expect(screen.queryByText('AI 여행 일기 · 예시')).toBeNull();
  read.mockReturnValue({ error: 'offline' });
  view.rerender(<DiaryStrip />);
  expect(screen.getByText('일기 다시 불러오기')).toBeTruthy();
  read.mockReturnValue({ data: { trip: { startDate: '2026-12-30' }, pages: [{ title: '내 기록', body: '본문' }] } });
  view.rerender(<DiaryStrip />);
  expect(screen.getByText('내 기록')).toBeTruthy();
  expect(screen.queryByText('AI 여행 일기 · 예시')).toBeNull();
});
