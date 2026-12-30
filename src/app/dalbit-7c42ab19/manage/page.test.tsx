// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import Dashboard from './page';

const summary = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({}) }));
vi.mock('@/features/admin', () => ({
  useAdminAuth: () => ({ isAdmin: true, user: { id: 'test' }, isLoading: false }),
  AdminPlannerPanel: () => null,
  readAdminPlannerStatus: vi.fn(),
  StatCard: () => null, EmptyState: () => null,
  getPipelineStatusPresentation: () => ({ label: '정상' }),
  getDashboardSummary: summary,
}));
afterEach(cleanup);
it.each([[undefined, '집계 준비 중'], [0, '0회'], [7, '7회']] as const)('누적 횟수 %s 응답에서도 대시보드를 유지한다', async (count, text) => {
  summary.mockResolvedValue({ pipeline: { status: 'SUCCEEDED', failureCount: 2,
    ...(count === undefined ? {} : { cumulativeFailureRunCount: count }) } });
  render(<Dashboard />);
  expect(await screen.findByText('2건')).toBeTruthy();
  expect(screen.getByText(text)).toBeTruthy();
  expect(screen.getByText('최근 온기')).toBeTruthy();
});
