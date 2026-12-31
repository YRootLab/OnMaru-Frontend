// @vitest-environment jsdom

import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useMapStore } from '../hooks/useMapStore';
import ViewportOverlays from './ViewportOverlays';

afterEach(() => {
  cleanup();
  useMapStore.setState(useMapStore.getInitialState(), true);
});

describe('ViewportOverlays', () => {
  it('shows region name and a gently larger count badge for denser clusters', () => {
    const contents: HTMLElement[] = [];
    const previousKakao = window.kakao;
    window.kakao = { maps: {
      LatLng: class { constructor(public lat: number, public lng: number) {} },
      CustomOverlay: class {
        constructor({ content }: { content: HTMLElement }) { contents.push(content); }
        setMap = vi.fn();
      },
    } } as typeof window.kakao;
    useMapStore.setState({
      ...useMapStore.getInitialState(),
      map: { getLevel: () => 7 },
      mode: 'info',
      infoCategory: 'hanok',
      viewportRenderMode: 'CLUSTER',
      viewportItems: [
        { type: 'CLUSTER', name: '청주', count: 7, center: { lat: 36.6, lng: 127.4 } },
        { type: 'CLUSTER', name: '대전', count: 80, categoryCounts: { HANOK: 25, HANOK_STAY: 20, STAY: 10, HANOK_CAFE: 15, MARKET: 10 }, center: { lat: 36.3, lng: 127.3 } },
        { type: 'PLACE', placeId: 'singleton', name: '단독 장소', center: { lat: 36.4, lng: 127.5 } },
      ],
    }, true);

    try {
      render(<ViewportOverlays />);
      expect(contents).toHaveLength(2);
      expect(contents[0].textContent).toBe('청주7');
      expect(contents[0].querySelectorAll('svg')).toHaveLength(1);
      expect(Array.from(contents[1].querySelectorAll('[data-theme-icon]'), el => el.getAttribute('data-theme-icon')))
        .toEqual(['stay', 'hanok', 'cafe']);
      expect(contents[1].textContent).toBe('대전80');
      expect(contents[0].getAttribute('aria-label')).toContain('청주 7곳');
      expect(Number.parseInt(contents[1].style.getPropertyValue('--aggregate-badge-size'), 10))
        .toBeGreaterThan(Number.parseInt(contents[0].style.getPropertyValue('--aggregate-badge-size'), 10));

    } finally {
      window.kakao = previousKakao;
    }
  });

  it('shows the viewport update notice only after loading lasts two seconds', () => {
    vi.useFakeTimers();
    useMapStore.setState({
      ...useMapStore.getInitialState(),
      mode: 'info',
      isViewportLoading: true,
      viewportError: null,
    }, true);

    try {
      render(<ViewportOverlays />);
      expect(screen.queryByRole('status')).toBeNull();

      act(() => vi.advanceTimersByTime(1_999));
      expect(screen.queryByRole('status')).toBeNull();

      act(() => vi.advanceTimersByTime(1));
      expect(screen.getByRole('status').textContent).toContain('지도 장소를 업데이트하고 있어요');
    } finally {
      vi.useRealTimers();
    }
  });

  it('shows viewport errors immediately without waiting for the loading delay', () => {
    useMapStore.setState({
      ...useMapStore.getInitialState(),
      mode: 'info',
      isViewportLoading: true,
      viewportError: '지도 정보를 불러오지 못했어요',
    }, true);

    render(<ViewportOverlays />);

    expect(screen.getByRole('status').textContent).toContain('지도 정보를 불러오지 못했어요');
  });
});

vi.mock('next-intl', async () => {
  const intl = await vi.importActual<typeof import('next-intl')>('next-intl');
  const messages = (await import('../../../../messages/ko.json')).default;
  return { ...intl, useLocale: () => 'ko', useTranslations: (namespace: keyof typeof messages) =>
    intl.createTranslator({ locale: 'ko', messages, namespace }) };
});
