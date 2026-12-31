// @vitest-environment jsdom

import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextIntlClientProvider } from 'next-intl';
import koMessages from '../../../../messages/ko.json';
import FilterBar from './FilterBar';

vi.mock('framer-motion', () => ({
  motion: { div: 'div' },
}));

afterEach(cleanup);

describe('FilterBar region select', () => {
  it('keeps a compact width and reserves symmetric space around its chevron', () => {
    render(
      <NextIntlClientProvider locale="ko" messages={koMessages}>
        <FilterBar
          villages={[]}
          query=""
          region="전체"
          activeType="전체"
          activeBadges={[]}
          onQueryChange={vi.fn()}
          onRegionChange={vi.fn()}
          onTypeChange={vi.fn()}
          onBadgeToggle={vi.fn()}
        />
      </NextIntlClientProvider>,
    );

    const select = screen.getByRole('combobox', { name: '지역 선택' });
    const control = screen.getByTestId('region-select-control');
    const chevron = screen.getByTestId('region-select-chevron');

    const search = screen.getByRole('searchbox').parentElement!;
    for (const field of [search, control]) {
      expect(getComputedStyle(field).height).toBe('42px');
      expect(getComputedStyle(field).borderRadius).toBe('var(--radius-md)');
    }
    expect(getComputedStyle(search).paddingLeft).toBe('12px');
    expect(getComputedStyle(control).flexGrow).toBe('0');
    expect(getComputedStyle(control).width).toBe('max-content');
    expect(getComputedStyle(control).paddingLeft).toBe('16px');
    expect(getComputedStyle(control).paddingRight).toBe('16px');
    expect(getComputedStyle(control).columnGap).toBe('8px');
    expect(getComputedStyle(select).position).toBe('absolute');
    expect(chevron.getAttribute('aria-hidden')).toBe('true');
  });
});
