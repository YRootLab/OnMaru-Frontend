// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useMapStore } from '@/features/map/hooks/useMapStore';
import FestivalExhibitionCarousel from './FestivalExhibitionCarousel';

describe('FestivalExhibitionCarousel', () => {
  beforeEach(() => {
    useMapStore.setState({
      ...useMapStore.getInitialState(),
      loading: true,
      items: [{
        id: 'legacy-place',
        name: '이전 장소',
        category: 'spot',
        lat: 37.5,
        lng: 127,
        addr: '서울',
        image: null,
        tel: null,
        dist: 100,
      }],
    }, true);
  });

  afterEach(() => {
    cleanup();
  });

  it('uses the information-list loading state and category callback when provided', () => {
    render(
      <FestivalExhibitionCarousel
        festivals={[{ ...useMapStore.getState().items[0], id: 'festival-1', category: 'festival', name: '전주 야행', eventStart: '20200101', eventEnd: '20991231' }]}
        loading={false}
      />,
    );

    expect(screen.queryByLabelText('진행 중인 축제 및 기획전 불러오는 중')).toBeNull();
    expect(screen.getByText('진행 중 · 2099.12.31까지')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '전체보기' }));
    expect(useMapStore.getState().festivalPanelOpen).toBe(true);
    expect(useMapStore.getState().category).toBeNull();

    fireEvent.click(screen.getAllByRole('button', { name: /전주 야행/ })[0]);
    // The detail panel reads the festival from the store because the place list does not have it.
    expect(useMapStore.getState().detailId).toBe('festival-1');
    expect(useMapStore.getState().items.map(({ id }) => id)).toContain('festival-1');
  });

  it('scrolls when dragged with the mouse and does not open the card under it', () => {
    const festival = { ...useMapStore.getState().items[0], category: 'festival' as const, name: '전주 야행' };
    render(<FestivalExhibitionCarousel festivals={[festival]} loading={false} />);
    const list = screen.getByRole('region', { name: '진행 중인 축제 및 기획전 목록' });
    const card = screen.getByRole('button', { name: /전주 야행/ });

    // Without this the browser drags the card picture instead of scrolling.
    expect(fireEvent.dragStart(card)).toBe(false);
    fireEvent.mouseDown(card, { button: 0, clientX: 200 });
    fireEvent.mouseMove(card, { clientX: 80 });
    fireEvent.mouseUp(card);
    fireEvent.click(card);
    expect(list.scrollLeft).toBe(120);
    expect(useMapStore.getState().detailId).toBeNull();

    fireEvent.mouseDown(card, { button: 0, clientX: 80 });
    fireEvent.mouseUp(card);
    fireEvent.click(card);
    expect(useMapStore.getState().detailId).toBe(festival.id);
  });

  it('does not invent events when the list is empty', () => {
    const { container } = render(<FestivalExhibitionCarousel festivals={[]} loading={false} />);
    expect(container.childElementCount).toBe(0);
  });

  it('shows the canonical skeleton even when legacy items remain', () => {
    render(<FestivalExhibitionCarousel festivals={[]} loading />);

    expect(screen.getByLabelText('진행 중인 축제 및 기획전 불러오는 중')).toBeTruthy();
  });
});
