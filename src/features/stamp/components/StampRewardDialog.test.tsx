// @vitest-environment jsdom
import { NextIntlClientProvider } from 'next-intl';
import messages from '../../../../messages/ko.json';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { StampRewardProgress } from '../domain/models';
import fixtures from '../infrastructure/__fixtures__/stampContract.json';
import { StampRewardDialog } from './StampRewardDialog';

beforeEach(() => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value(this: HTMLDialogElement) { this.open = true; } },
    close: { configurable: true, value(this: HTMLDialogElement) { this.open = false; } },
  });
});
afterEach(() => {
  cleanup();
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
});

function show(progress: StampRewardProgress) {
  const claim = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  render(<NextIntlClientProvider locale="ko" messages={messages}><StampRewardDialog onClose={vi.fn()} rewards={{
    enabled: true, progress, pendingGift: null, loading: false, error: false, writing: false,
    setEquipment: vi.fn(), claim, dismissGift: vi.fn(), refresh: vi.fn(),
  }} /></NextIntlClientProvider>);
  return claim;
}

it('shows the next goal and lets visitors preview locked gifts without a claim', () => {
  const claim = show(fixtures.before as StampRewardProgress);
  expect(screen.getByText('하루 더 함께하면 받아요')).toBeDefined();
  fireEvent.click(screen.getByRole('button', { name: /90일/ }));
  expect(screen.getByRole('heading').textContent).toBe('한옥마을 수결첩 표지');
  expect(claim).not.toHaveBeenCalled();
});

it('only shows the applied screen after a successful claim', async () => {
  const claim = show(fixtures.available as StampRewardProgress);
  expect(screen.getByText('30일 선물이 열렸어요')).toBeDefined();
  const apply = screen.getByRole('button', { name: '받고 프로필에 적용' });
  fireEvent.click(apply);
  await Promise.resolve();
  expect(screen.queryByText('눈웃음온이를 적용했어요')).toBeNull();
  fireEvent.click(apply);
  expect(await screen.findByText('눈웃음온이를 적용했어요')).toBeDefined();
  expect(claim).toHaveBeenCalledWith(fixtures.available.rewards[0]);
});
