// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { StampPlaceCheckIn } from './StampPlaceCheckIn';

const checkIn = vi.hoisted(() => vi.fn());
vi.mock('@/i18n/navigation', () => ({ Link: 'a' }));
vi.mock('./useStampCheckIn', () => ({
  useStampCheckIn: () => ({ checkIn, checkingIn: false, isUnavailable: () => false, retryAt: null }),
}));
vi.mock('./useStampPlaces', () => ({
  useStampPlaces: () => ({
    result: { places: [{ placeId: 'a', name: '한옥 A' }, { placeId: 'b', name: '한옥 B' }] },
    retry: vi.fn(),
  }),
}));

beforeEach(() => {
  const dialog = HTMLDialogElement.prototype;
  Object.defineProperty(dialog, 'showModal', { configurable: true, value() { this.open = true; } });
  Object.defineProperty(dialog, 'close', { configurable: true, value() { this.open = false; } });
});

afterEach(() => {
  cleanup();
  checkIn.mockReset();
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
});

it('requests guest login without recording a visit', () => {
  const login = vi.fn();
  render(<StampPlaceCheckIn code="stamp_jeonju" guest login={login} close={vi.fn()} />);
  fireEvent.click(screen.getByText('현재 위치로 체크인'));
  expect(login).toHaveBeenCalledOnce();
  expect(checkIn).not.toHaveBeenCalled();
});

it('keeps the chosen eligible place across a failed check-in and closes after success', async () => {
  const close = vi.fn();
  checkIn.mockResolvedValueOnce('SERVICE_UNAVAILABLE').mockResolvedValueOnce('awarded');
  render(<StampPlaceCheckIn code="stamp_jeonju" guest={false} close={close} />);
  fireEvent.change(screen.getByLabelText('체크인 대상 한옥'), { target: { value: 'b' } });
  expect(screen.getByRole('link').getAttribute('href')).toBe('/map?stampPlace=b');
  fireEvent.click(screen.getByText('현재 위치로 체크인'));
  fireEvent.click(await screen.findByText('다시 시도'));
  expect(close).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('현재 위치로 체크인'));
  await vi.waitFor(() => expect(close).toHaveBeenCalledOnce());
  expect(checkIn.mock.calls).toEqual([['b'], ['b']]);
});
