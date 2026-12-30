// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { example } from '../infrastructure/example';
import { Dates, DayJump } from './Dates';
import { Review } from './Review';
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(cleanup);
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
it('retains the selection through month and year exploration and applies an inclusive range', () => {
  const apply = vi.fn();
  render(<Dates plan={example} close={vi.fn()} apply={apply} />);
  press('29');
  press('연도와 월');
  press('2028년');
  press('1월');
  press('1월 16일 – 29일로 돌아가기');
  press('14일 일정 적용');
  expect(apply).toHaveBeenCalledWith('2027-01-16', 14);
});
it('shows all days and jumps across weeks', () => {
  const open = vi.fn();
  render(<DayJump plan={example} day={0} open={open} close={vi.fn()} />);
  fireEvent.click(screen.getByText('14일차'));
  expect(open).toHaveBeenCalledWith(13);
});
it('shows a separate week, preserves selection in review and excludes private notes from print', () => {
  const plan = { ...example, stops: example.stops.map((v) => ({ ...v, note: 'private memo' })) };
  const props = { day: 0, plan, open: vi.fn(), close: vi.fn(), next: vi.fn(), error: '' };
  const view = render(<Review {...props} review={false} />);
  press('PDF 저장');
  expect(screen.queryByText(/private memo/)).toBeNull();
  press('닫기');
  press('8 – 14일차');
  press('시간 분석');
  press('계획표로');
  view.rerender(<Review {...props} review />);
  expect(screen.getByRole('button', { name: '8 – 14일차' }).getAttribute('aria-pressed')).toBe('true');
  press('내 플랜에 저장');
  expect(props.next).toHaveBeenCalledOnce();
});
