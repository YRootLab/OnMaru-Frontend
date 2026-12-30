// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import { focusMapTarget, showJourneyPin } from './focusTarget';

it('지도 패널을 피해 클러스터와 독립적으로 이름을 표시하고 상세를 닫으면 제거한다', () => {
  const panel = document.createElement('aside');
  panel.dataset.mapOccluder = '';
  panel.getBoundingClientRect = () => new DOMRect(0, 0, 876, 900);
  const canvas = document.createElement('div');
  canvas.dataset.onmaruMapCanvas = '';
  canvas.getBoundingClientRect = () => new DOMRect(0, 0, 1696, 900);
  document.body.append(panel, canvas);
  const setMap = vi.fn();
  const map = { setCenter: vi.fn(), panBy: vi.fn() };
  vi.stubGlobal('kakao', { maps: {
    LatLng: class {},
    CustomOverlay: class {
      setMap = setMap;
      constructor({ content }: { content: HTMLElement }) { canvas.append(content); }
    },
  } });
  try {
    focusMapTarget(map, { lat: 37.58, lng: 126.98 });
    expect(map.panBy).toHaveBeenCalledWith(-438, 0);
    const remove = showJourneyPin(map, 37.58, 126.98, '서울이야기 <한옥>');
    expect(canvas.textContent).toBe('서울이야기 <한옥>');
    remove();
    expect(setMap).toHaveBeenCalledWith(null);
  } finally {
    vi.unstubAllGlobals();
    panel.remove();
    canvas.remove();
  }
});
