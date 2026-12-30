// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { CreditsRepository, JourneyCredits } from '../../application/creditsRepository';
import { useJourneyCredits } from './useJourneyCredits';

it('waits for login and uses the injected credit reader for refresh and error classification', async () => {
  const balance: JourneyCredits = {
    period: '2026-12-01', remainingMonthlyCredits: 4, monthlyLimit: 5,
    usedMonthlyCredits: 1, nextResetDate: '2027-01-01',
  };
  const getBalance = vi.fn<CreditsRepository['getBalance']>()
    .mockResolvedValueOnce(balance)
    .mockRejectedValueOnce('guest')
    .mockRejectedValueOnce('offline');
  const repository: CreditsRepository = {
    getBalance,
    isGuestError: error => error === 'guest',
    isUnavailableError: error => error === 'offline',
  };
  const { result, rerender } = renderHook(enabled => useJourneyCredits(enabled, repository), {
    initialProps: false,
  });
  expect(getBalance).not.toHaveBeenCalled();
  rerender(true);
  await waitFor(() => expect(result.current.credits).toEqual(balance));
  await act(() => result.current.refresh());
  expect(result.current).toMatchObject({ loading: false, credits: null, guest: true, unavailable: false });
  await act(() => result.current.refresh());
  expect(result.current).toMatchObject({ loading: false, credits: null, guest: false, unavailable: true });
});
