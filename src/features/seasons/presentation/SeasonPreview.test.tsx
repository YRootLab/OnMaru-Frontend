// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import SeasonPreview from './SeasonPreview';

afterEach(cleanup);

describe('SeasonPreview', () => {
  it('moves between full seasonal scenes and keeps a month deep link', () => {
    render(<SeasonPreview />);
    expect(screen.getByRole('heading', { name: /가을에서 시작해/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '다음 계절' }));
    expect(screen.getByText('겨울')).toBeTruthy();
    expect(screen.getByRole('link', { name: '12월의 한옥 보기' }).getAttribute('href')).toBe('/hanok/year#month-12');
    fireEvent.click(screen.getByRole('button', { name: '이전 계절' }));
    expect(screen.getByText('가을')).toBeTruthy();
  });
});
