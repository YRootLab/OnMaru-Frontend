import { useEffect, useRef, type RefObject } from 'react';
import type { OverlayRecord } from './markerOverlay';

export function useMarkerSelection(
  overlayMapRef: RefObject<Map<string, OverlayRecord>>,
  selectedId: string | null,
  hoveredId: string | null,
  detailId: string | null,
) {
  const prevHoveredIdRef = useRef<string | null>(null);
  const prevSelectedIdRef = useRef<string | null>(null);
  const prevDetailIdRef = useRef<string | null>(null);

  // O(1) patch: only touch the 2-6 overlays whose state actually changed
  useEffect(() => {
    const overlayMap = overlayMapRef.current;
    if (overlayMap.size === 0) return;

    const affected = new Set<string>();
    if (prevHoveredIdRef.current) affected.add(prevHoveredIdRef.current);
    if (hoveredId) affected.add(hoveredId);
    if (prevSelectedIdRef.current) affected.add(prevSelectedIdRef.current);
    if (selectedId) affected.add(selectedId);
    if (prevDetailIdRef.current) affected.add(prevDetailIdRef.current);
    if (detailId) affected.add(detailId);

    affected.forEach((id) => {
      const rec = overlayMap.get(id);
      if (!rec) return;
      const isDetail = id === detailId;
      const isSelected = id === selectedId || isDetail;
      const isHovered = id === hoveredId;
      rec.el.dataset.selected = String(isSelected);
      rec.el.dataset.detail = String(isDetail);
      rec.el.dataset.hovered = String(isHovered);
      rec.overlay.setZIndex(isHovered ? 100 : isDetail ? 35 : isSelected ? 30 : 1);
    });

    prevHoveredIdRef.current = hoveredId;
    prevSelectedIdRef.current = selectedId;
    prevDetailIdRef.current = detailId;
  }, [selectedId, hoveredId, detailId]);
}
