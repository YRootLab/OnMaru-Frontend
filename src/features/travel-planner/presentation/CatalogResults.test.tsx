// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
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
  const props = {
    api: { search } as unknown as Planner,
    query: '경기전',
    choose: vi.fn(),
    createCustom: vi.fn(),
  };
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

it('records a completed search, including empty results, but never a failed request', async () => {
  const remember = vi.fn();
  const api = { search: vi.fn().mockResolvedValue({ items: [], coverage: 'PARTIAL' }) } as unknown as Planner;
  const view = render(<CatalogResults api={api} query="서울숲" choose={vi.fn()} onSearched={remember} />);
  await screen.findByText('검색 결과가 없어요');
  await waitFor(() => expect(remember).toHaveBeenCalledWith('서울숲'));
  view.unmount();
  remember.mockClear();
  const failed = { search: vi.fn().mockRejectedValue(new Error('offline')) } as unknown as Planner;
  render(<CatalogResults api={failed} query="실패한 검색" choose={vi.fn()} onSearched={remember} />);
  await screen.findByRole('alert');
  expect(remember).not.toHaveBeenCalled();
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

it('selects a specific branch with its coordinates only after an explicit search', async () => {
  const keywordSearch = vi.fn((_q, done) =>
    done(
      [
        {
          place_name: '성심당 본점',
          x: '127.4',
          y: '36.3',
          road_address_name: '대전 중구',
          category_group_code: 'FD6',
        },
      ],
      'OK',
    ),
  );
  vi.stubGlobal('kakao', {
    maps: {
      services: {
        Places: class {
          keywordSearch = keywordSearch;
        },
        Status: { OK: 'OK' },
      },
    },
  });
  const api = { search: vi.fn().mockResolvedValue({ items: [], coverage: 'PARTIAL' }) } as unknown as Planner;
  const createCustom = vi.fn();
  render(<CatalogResults api={api} choose={vi.fn()} createCustom={createCustom} query="성심당" />);
  const button = await screen.findByRole('button', { name: /카카오맵에서/ });
  expect(keywordSearch).not.toHaveBeenCalled();
  fireEvent.click(button);
  fireEvent.click(await screen.findByRole('button', { name: /성심당 본점/ }));
  expect(createCustom).toHaveBeenCalledWith(
    expect.objectContaining({ name: '성심당 본점', category: 'FOOD', point: { lat: 36.3, lng: 127.4 } }),
  );
});

it('retains manual entry and retries when the SDK becomes available', async () => {
  vi.stubGlobal('kakao', undefined);
  const api = { search: vi.fn().mockResolvedValue({ items: [], coverage: 'PARTIAL' }) } as unknown as Planner;
  render(<CatalogResults api={api} choose={vi.fn()} createCustom={vi.fn()} query="성심당" />);
  fireEvent.click(await screen.findByRole('button', { name: /카카오맵에서/ }));
  await screen.findByRole('alert');
  const keywordSearch = vi.fn((_q, done) => done([], 'ZERO_RESULT'));
  vi.stubGlobal('kakao', { maps: { services: { Places: class { keywordSearch = keywordSearch } } } });
  fireEvent.click(screen.getByRole('button', { name: /카카오맵에서/ }));
  await screen.findByText('카카오맵 검색 결과 0곳');
  expect(screen.getByRole('button', { name: /입력한 이름으로 직접 추가/ })).toBeTruthy();
});
