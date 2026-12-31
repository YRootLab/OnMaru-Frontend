import { describe, expect, it, vi } from 'vitest';
import { prepareMap } from '../prepareMap';
import {
  desktopLinks,
  headerLinkEvents,
  isHeaderLinkActive, usesNavRail,
  menuLinks,
  mobileMoreTabs,
  mobilePrimaryTabs,
  mobileTabs,
} from './headerNavigation';

vi.mock('../prepareMap', () => ({ prepareMap: vi.fn() }));

describe('header navigation', () => {
  it('preserves the distinct planner position, label and account destination', () => {
    expect(desktopLinks.map(link => link.href)).toEqual([
      '/sorimaru', '/hanok', '/', '/map', '/planner', '/discover', '/stamps',
    ]);
    expect(menuLinks[4].label).toBe('여행 플래너');
    expect(mobilePrimaryTabs).toHaveLength(4);
    expect(mobilePrimaryTabs.map(link => link.href)).toEqual(['/', '/map', '/hanok', '/planner']);
    expect(mobileMoreTabs(false).map(link => link.href)).toEqual(['/sorimaru', '/discover', '/stamps', '/auth/login']);
    expect(mobileMoreTabs(true).at(-1)?.href).toBe('/mypage');
    expect(mobileTabs(true).at(-1)?.href).toBe('/mypage');
    expect(mobileTabs(false).at(-1)?.href).toBe('/auth/login');
    expect(isHeaderLinkActive('/hanok/1', '/')).toBe(false);
    expect(isHeaderLinkActive('/hanok/1', '/hanok')).toBe(true);
  });

  it('swaps the header for the left rail on the map and planner only', () => {
    expect(['/map', '/planner', '/planner/invite', '/', '/hanok'].map(usesNavRail))
      .toEqual([true, true, false, false, false]);
  });

  it('prepares the map only on intent and resets the journey only for home', () => {
    const reset = vi.fn();
    const map = headerLinkEvents('/map', reset);
    expect(map.onClick).toBeUndefined();
    expect(prepareMap).not.toHaveBeenCalled();
    expect(map.onFocus).toBe(prepareMap);
    map.onFocus?.();
    expect(prepareMap).toHaveBeenCalledOnce();
    expect(map.onPointerDown).toBe(map.onFocus);
    expect(map.onPointerEnter).toBe(map.onFocus);
    const home = headerLinkEvents('/', reset);
    expect(home.onFocus).toBeUndefined();
    expect(home.onClick).toBe(reset);
  });
});
