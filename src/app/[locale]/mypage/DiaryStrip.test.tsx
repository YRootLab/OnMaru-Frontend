// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { DiaryStrip } from './TravelNotes';

const read = vi.hoisted(() => vi.fn());
vi.mock('@/features/travel-planner/public/journal', () => ({ useLatestDiary: read, Artwork: () => null }));
vi.mock('@/i18n/navigation', () => ({ Link: 'a' }));
afterEach(cleanup);

it('계정에 완성된 일기가 없을 때 예시를 넘겨보고 플래너로 이동한다', () => {
  read.mockReturnValue({ data: null });
  render(<DiaryStrip />);
  expect(screen.getByText('AI 그림일기')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: '미리보기 2장' }));
  expect(screen.getByText('한 입만 먹자고 했는데')).toBeTruthy();
  expect(screen.getByRole('link', { name: '새 여행 계획하기' }).getAttribute('href')).toBe('/planner?newTrip=1');
});

it('로딩과 실제 일기에 예시를 섞지 않는다', () => {
  read.mockReturnValue({});
  const view = render(<DiaryStrip />);
  expect(screen.queryByText('AI 그림일기')).toBeNull();
  read.mockReturnValue({ data: { trip: { startDate: '2026-12-30' }, pages: [{ title: '내 기록', body: '본문' }] } });
  view.rerender(<DiaryStrip />);
  expect(screen.getByText('내 기록')).toBeTruthy();
  expect(screen.queryByText('AI 그림일기')).toBeNull();
});

it('일기와 저장 목록 조회가 실패하면 예시와 공통 재시도 하나를 표시한다', () => {
  const retry = vi.fn();
  const sound = vi.fn();
  const place = vi.fn();
  read.mockReturnValue({ error: 'offline', retry });
  render(
    <DiaryStrip
      failures={[
        { label: '담은 소리', retry: sound },
        { label: '북마크', retry: place },
      ]}
    />,
  );
  expect(screen.getByText('AI 그림일기')).toBeTruthy();
  expect(screen.getByRole('region').compareDocumentPosition(screen.getByRole('alert')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(screen.getByRole('alert').textContent).toContain('담은 소리 · 북마크 · 여행 일기');
  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
  for (const fn of [sound, place, retry]) expect(fn).toHaveBeenCalledTimes(1);
});

it('일기 로딩은 최종 일기 프레임의 스켈레톤을 유지하며 기다림 문구와 예시를 섞지 않는다', () => {
  read.mockReturnValue({});
  render(<DiaryStrip loading />);
  expect(screen.getByRole('status', { name: '여행 일기 불러오는 중' }).getAttribute('aria-busy')).toBe('true');
  expect(screen.queryByText('온이가 기록을 찾고 있어요.')).toBeNull();
  expect(screen.queryByText('AI 그림일기')).toBeNull();
});
