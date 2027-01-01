// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import Planner from './Planner';

const auth = vi.hoisted(() => ({ signed: false }));
vi.mock('@/features/auth/public/session', async (original) => ({
  ...(await original<object>()),
  hasAuthenticatedUser: () => auth.signed,
}));
vi.mock('@/i18n/navigation', () => ({ Link: () => null }));
vi.mock('./PlannerMap', () => ({ PlannerMap: () => null }));

const plan = { id: 'p', title: '새 여행', start: '2027-01-16', days: 1, colors: [], stops: [] };
const saved = { ...plan, id: 'saved', title: '전주 산책', days: 2 };
const list = vi.fn();
const open = (plans: (typeof plan)[] = [], props = {}) =>
  render(
    <Planner initial={plan} askStart services={{ list: () => plans } as never} api={{ list } as never} loginHref="/" {...props} />,
  );
const button = (name: RegExp) => screen.getByRole('button', { name });

beforeEach(() => {
  auth.signed = false;
  list.mockReset();
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  Element.prototype.scrollTo = () => {};
  HTMLDialogElement.prototype.close = function () { this.open = false; };
});
afterEach(cleanup);

it('asks first, and lets a guest look at the map without calling the account API', () => {
  open();
  expect(screen.getByRole('dialog', { name: '어떤 여행을 계획할까요?' })).toBeTruthy();
  expect(screen.queryByText('이어서 하기')).toBeNull();
  expect(list).not.toHaveBeenCalled();
  fireEvent.click(button(/지도부터 둘러보기/));
  expect(screen.queryByRole('dialog')).toBeNull();
});

it.each([/혼자 계획하기/, /함께 계획하기/])('goes to the dates for %s', (name) => {
  open();
  fireEvent.click(button(name));
  expect(screen.getByRole('dialog', { name: '여행 날짜' })).toBeTruthy();
});

it('reopens the trip saved in this browser', () => {
  open([saved]);
  fireEvent.click(button(/^전주 산책/));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(button(/전주 산책 · 이름 수정/)).toBeTruthy();
});

it('offers the latest account trip, and still starts when the list fails', async () => {
  auth.signed = true;
  list.mockResolvedValue({ items: [{ planId: 'a', roomId: 'r', title: '경주 여행', startDate: '2027-02-01', endDate: '2027-02-02' }] });
  open();
  expect(await screen.findByRole('button', { name: /^경주 여행/ })).toBeTruthy();
  cleanup();
  list.mockRejectedValue(new Error('offline'));
  open();
  await vi.waitFor(() => expect(screen.queryByText('이어서 하기')).toBeNull());
  expect(button(/혼자 계획하기/)).toBeTruthy();
});
