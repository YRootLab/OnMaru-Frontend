// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import AnnualReport from './AnnualReport';

afterEach(cleanup);

describe('AnnualReport', () => {
  it('shows a scoped in-progress record with methodology rather than a fictional finished report', () => {
    render(<AnnualReport issueCount={1} sourceCount={2} asOf="2026-10-06" />);
    expect(screen.getByRole('heading', { name: /2026년의 기록/ })).toBeTruthy();
    expect(screen.getByText(/집계 중/)).toBeTruthy();
    expect(screen.getAllByText(/원문 URL/).length).toBeGreaterThan(0);
  });
});
