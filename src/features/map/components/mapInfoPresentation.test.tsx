// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useMapStore } from '../hooks/useMapStore';

vi.mock('./InfoPlaceList', () => ({ default: () => <div>정보 목록 소스</div> }));
vi.mock('./PlaceList', () => ({ default: () => <div>legacy 목록 소스</div> }));
vi.mock('./ModeToggle', () => ({ default: () => <div>mode toggle</div> }));
vi.mock('./SearchBar', () => ({ default: () => <div>search bar</div> }));
vi.mock('./PlaceDetail', () => ({ default: () => <div>place detail</div> }));
vi.mock('@/private/core-ui/map-warmth/WarmthFeed', () => ({ default: () => <div>warmth feed</div> }));
vi.mock('@/private/core-ui/map-warmth/PopularPlacesPanel', () => ({ default: () => <div>popular places</div> }));

import BottomSheet from './BottomSheet';
import ListPanel from './ListPanel';
import ViewportOverlays from './ViewportOverlays';

describe('map information list presentation', () => {
  beforeEach(() => {
    useMapStore.setState({
      ...useMapStore.getInitialState(),
      mode: 'info',
      panelOpen: true,
      detailId: null,
      popularPanelOpen: false,
    }, true);
  });

  afterEach(cleanup);

  it('uses InfoPlaceList in the desktop panel', () => {
    render(<ListPanel />);

    expect(screen.getByText('정보 목록 소스')).toBeTruthy();
    expect(screen.queryByText('legacy 목록 소스')).toBeNull();
  });

  it('uses the same InfoPlaceList source in the mobile sheet', () => {
    render(<BottomSheet />);

    expect(screen.getByText('정보 목록 소스')).toBeTruthy();
    expect(screen.queryByText('legacy 목록 소스')).toBeNull();
  });

  it('shows a retry action when only the viewport request fails', () => {
    useMapStore.setState({
      viewportError: '지도 서비스 연결이 원활하지 않아요. 다시 시도해 주세요',
      viewportItems: [],
    });

    render(<ViewportOverlays />);

    expect(screen.getByRole('status').textContent).toContain('지도 서비스 연결이 원활하지 않아요');
    expect(screen.getByRole('button', { name: '지도 다시 시도' })).toBeTruthy();
  });
});

vi.mock('next-intl', async () => {
  const intl = await vi.importActual<typeof import('next-intl')>('next-intl');
  const messages = (await import('../../../../messages/ko.json')).default;
  return { ...intl, useLocale: () => 'ko', useTranslations: (namespace: keyof typeof messages) =>
    intl.createTranslator({ locale: 'ko', messages, namespace }) };
});
