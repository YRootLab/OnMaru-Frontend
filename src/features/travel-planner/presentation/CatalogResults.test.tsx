// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Planner } from '@/features/planner/application/planner';
import { CatalogResults } from './CatalogResults';

vi.mock('@/features/auth', () => ({ useAuth: () => ({ isLoggedIn: true, isLoading: false }) }));
vi.mock('./VisitPanel', () => ({ Thumb: () => null }));

beforeEach(() => {
  vi.stubGlobal('React', React);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('keeps partial empty search usable without adding anything before confirmation', async () => {
  const search = vi.fn().mockResolvedValue({ items: [], coverage: 'PARTIAL', hasMore: false });
  const props = { api: { search } as unknown as Planner, query: '경기전', choose: vi.fn(), createCustom: vi.fn() };
  const view = render(<CatalogResults {...props} readOnly />);
  const add = await screen.findByRole('button', { name: '입력한 이름으로 직접 추가' });
  expect(screen.getByText(/온마루가 제공하는 장소 목록/)).toBeTruthy();
  fireEvent.click(add);
  expect(props.createCustom).not.toHaveBeenCalled();
  view.rerender(<CatalogResults {...props} />);
  fireEvent.change(screen.getByLabelText('장소 종류'), { target: { value: 'SIGHT' } });
  fireEvent.click(add);
  expect(props.createCustom).toHaveBeenCalledWith({ source: 'MANUAL', name: '경기전', category: 'SIGHT' });
  expect(props.choose).not.toHaveBeenCalled();
  expect(search).toHaveBeenCalledTimes(1);
});

it('keeps live results browseable while disconnected and preserves the original catalog selection', async () => {
  const place = { placeId: 'p-1', name: '한옥', address: '서울', catalogRevisionId: 'v1' };
  const search = vi.fn().mockResolvedValue({ items: [place], coverage: 'FULL', hasMore: false });
  const props = { api: { search } as unknown as Planner, query: '한옥', choose: vi.fn() };
  const view = render(<CatalogResults {...props} readOnly />);
  const item = await screen.findByRole('button', { name: /한옥/ });
  fireEvent.click(item);
  expect(props.choose).not.toHaveBeenCalled();
  view.rerender(<CatalogResults {...props} />);
  fireEvent.click(item);
  expect(props.choose).toHaveBeenCalledWith(place);
});
