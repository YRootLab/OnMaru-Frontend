import { useEffect } from 'react';
import { useMapStore } from '../hooks/useMapStore';
import { useCatalog } from '../hooks/useCatalogSearch';

export default function CatalogMap() {
  const map = useMapStore(s => s.map);
  const items = useCatalog(s => s.items);
  const selected = useCatalog(s => s.selected);
  const page = useCatalog(s => s.request?.page ?? 1);
  useEffect(() => {
    if (!map || !items.length) return;
    const maps = window.kakao.maps;
    const bounds = new maps.LatLngBounds();
    const mobile = window.innerWidth < 1024;
    const overlays = items.map((item, i) => {
      const position = new maps.LatLng(item.lat, item.lng);
      bounds.extend(position);
      const pin = document.createElement('button');
      pin.className = 'om-catalog-pin';
      pin.type = 'button';
      pin.textContent = String((page - 1) * 10 + i + 1);
      pin.setAttribute('aria-label', item.name + ' 선택');
      const active = selected === item.placeId;
      pin.setAttribute('aria-pressed', String(active));
      pin.style.cssText = `width:34px;height:34px;border-radius:50% 50% 50% 8px;border:2px solid white;background:${active ? '#bf4305' : '#242322'};color:white;font:bold 14px sans-serif;cursor:pointer;box-shadow:0 2px 6px #0004;`;
      pin.onclick = () => {
        useMapStore.setState({ panelOpen: true, sheetSnap: 'half' });
        useCatalog.setState({ selected: active ? null : item.placeId });
      };
      return new maps.CustomOverlay({ map, position, content: pin, clickable: true, zIndex: active ? 20 : 5 });
    });
    const focus = items.find(i => i.placeId === selected);
    if (focus || items.length === 1) {
      const target = focus ?? items[0];
      map.setLevel(4);
      map.setCenter(new maps.LatLng(target.lat, target.lng));
      map.panBy(mobile ? 0 : -235, mobile ? window.innerHeight * 0.19 : 0);
    } else {
      map.setBounds(bounds, 104, 55, mobile ? window.innerHeight * 0.53 : 72, mobile ? 46 : 545);
    }
    return () => overlays.forEach(o => o.setMap(null));
  }, [map, items, selected, page]);
  return null;
}
