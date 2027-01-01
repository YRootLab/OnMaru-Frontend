// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import Planner from './Planner';

vi.mock('@/i18n/navigation', () => ({ Link: () => null }));
vi.mock('./PlannerMap', () => ({ PlannerMap: () => null }));
afterEach(cleanup);

it('treats the default trip name as unnamed until one is typed', () => {
  render(
    <Planner
      initial={{ id: 'p', title: '새 여행', start: '2027-01-16', days: 1, colors: [], stops: [] }}
      services={{} as never}
      api={{} as never}
      loginHref="/"
    />,
  );
  const edit = () => {
    fireEvent.click(screen.getByRole('button', { name: /이름 수정$/ }));
    return screen.getByRole<HTMLInputElement>('textbox', { name: '여행 제목' });
  };
  let input = edit();
  expect(input.value).toBe('');
  expect(input.placeholder).toBe('여행 이름을 지어주세요');
  fireEvent.blur(input);
  expect(screen.getByRole('button', { name: '여행 이름을 지어주세요 · 이름 수정' })).toBeTruthy();
  input = edit();
  fireEvent.change(input, { target: { value: '경주 여행' } });
  fireEvent.blur(input);
  expect(edit().value).toBe('경주 여행');
});
