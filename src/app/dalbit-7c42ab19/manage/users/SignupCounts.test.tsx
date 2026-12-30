// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { SignupCounts } from './SignupCounts';
const request = vi.hoisted(() => vi.fn());
vi.mock('@/shared/api', () => ({ apiRequest: request }));
afterEach(cleanup);

it('shows all four providers and compares signup windows', async () => {
  request.mockResolvedValueOnce({ items: [{ provider: 'NAVER', today: 1, lastSevenDays: 5, previousSevenDays: 3, total: 20 }] });
  render(<SignupCounts />);
  expect(await screen.findByText('+2명')).toBeTruthy();
  expect(screen.getAllByRole('rowheader').map(el => el.textContent)).toEqual(['카카오','네이버','구글','애플']);
});
it('does not report zeros on request failure', async () => {
  request.mockRejectedValueOnce(new Error());
  render(<SignupCounts />);
  expect(await screen.findByRole('alert')).toBeTruthy();
  expect(screen.queryByText('0명')).toBeNull();
});
