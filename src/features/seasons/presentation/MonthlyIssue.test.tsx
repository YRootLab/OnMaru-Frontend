// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { buildMonthlyEdition } from '../application/monthlyEdition';
import { monthlyStories } from '../infrastructure/monthlyStories';
import MonthlyIssue from './MonthlyIssue';

afterEach(cleanup);

describe('MonthlyIssue', () => {
  it('shows a verified October edition with original source links and separated Naver discovery', () => {
    render(<MonthlyIssue edition={buildMonthlyEdition(monthlyStories, '2026-10-06')} />);
    expect(screen.getByRole('heading', { name: /2026년 10월호/ })).toBeTruthy();
    expect(screen.getByText('밤이 되면, 시장은 또 다른 동네가 된다')).toBeTruthy();
    expect(screen.getByRole('link', { name: /네이버 뉴스에서 더 찾아보기/ }).getAttribute('href')).toContain('search.naver.com');
    expect(screen.getAllByText(/확인 2026\.10\.06/).length).toBeGreaterThan(0);
  });
});
