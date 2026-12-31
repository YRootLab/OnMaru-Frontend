// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useBookmarkStore } from '../hooks/useBookmarkStore';
import { useMapStore } from '../hooks/useMapStore';
import SavedPlaceList from './SavedPlaceList';

const auth = vi.hoisted(() => ({ isLoggedIn: true, isLoading: false }));
vi.mock('next-intl', () => ({ useLocale: () => 'ko', useTranslations: () => (key: string) => key }));
vi.mock('@/features/auth', async (load) => ({ ...(await load<object>()), useAuth: () => auth }));
vi.mock('../services/canonicalPlaceDetail.service', () => ({
  loadCanonicalPlaceDetail: vi.fn().mockRejectedValue(new Error('offline')),
}));

describe('SavedPlaceList', () => {
  beforeEach(() => {
    auth.isLoggedIn = true;
    useMapStore.setState(useMapStore.getInitialState(), true);
    useBookmarkStore.setState({ bookmarks: [], placeStatus: 'ready' });
  });
  afterEach(cleanup);

  it('lists saved places and opens the chosen one', () => {
    useBookmarkStore.setState({ bookmarks: [{ id: 'p1', name: '충효당', category: 'HANOK', savedAt: 1 }] });
    render(<SavedPlaceList />);
    fireEvent.click(screen.getByText('충효당'));
    expect(useMapStore.getState().detailId).toBe('p1');
  });

  it('separates logged-out, empty and failed states', () => {
    const { rerender } = render(<SavedPlaceList />);
    expect(screen.getByText('NoSavedPlaces')).toBeTruthy();
    useBookmarkStore.setState({ placeStatus: 'error' });
    rerender(<SavedPlaceList />);
    expect(screen.getByText('UnableToLoadPlaces')).toBeTruthy();
    auth.isLoggedIn = false;
    rerender(<SavedPlaceList />);
    expect(screen.getByText('LogIn').getAttribute('href')).toContain('login');
  });

  it('leaves the saved list when a map category is chosen', () => {
    useMapStore.getState().setCategory('bookmark');
    useMapStore.getState().setInfoCategory('cafe');
    expect(useMapStore.getState().category).toBeNull();
  });
});
