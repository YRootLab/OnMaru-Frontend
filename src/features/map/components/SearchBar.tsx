import { useExploreCopy } from '@/i18n/useExploreCopy';
import { closeSearch, search } from '../hooks/useCatalogSearch';
import React, { useState, useCallback, useEffect, useRef } from 'react';
import styled from '@emotion/styled';
import { HugeiconsIcon } from '@hugeicons/react'
import { GlobeIcon, Search01Icon } from '@hugeicons/core-free-icons'
import { lightPalette, meok, surface, typographyRole, ringShadow } from '@/design-system/tokens';
import { snapshotFromMap } from '@/features/map/hooks/useKakaoMap';
import { DEFAULT_CENTER, DEFAULT_LEVEL, useMapStore } from '@/features/map/hooks/useMapStore';

const RECENT = ['전주 한옥마을', '북촌 한옥마을', '안동 하회마을', '경주 양동마을', '경복궁'];
const POPULAR = ['전주', '북촌', '경주', '안동', '강릉', '담양', '공주'];

interface SearchBarProps {
  className?: string;
}

const Wrap = styled.div`
  position: relative;
  width: 100%;
`;

const Field = styled.form`
  display: flex;
  align-items: center;
  gap: 6px;
  height: 44px;
  padding: 0 12px 0 12px;
  border-radius: 14px;
  background: rgba(25, 31, 40, 0.05);
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.08);

  }
`;

const SearchSubmitBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;

  background: transparent;
  padding: 0 2px;
  color: ${meok[500]};
  cursor: pointer;
  transition: color 0.15s ease;

  &:hover {
    color: ${lightPalette.cheongrok[500]};
  }
`;

const Input = styled.input`
  flex: 1;
  min-width: 0;
  width: 100%;

  border: none !important;
  outline: none !important;
  box-shadow: var(--shadow-sm);
  background: transparent !important;
  -webkit-appearance: none;
  appearance: none;
  font-family: inherit;
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 500;
  color: ${meok[900]};
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;

  &::placeholder {
    color: ${meok[400]};
  }

  [data-theme='dark'] & {
    color: #ffffff;

    &::placeholder {
      color: ${meok[400]};
    }
  }
`;

const Dropdown = styled.div`
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  z-index: 40;
  padding: 16px;
  border-radius: var(--radius-md);
  background: #ffffff;
  border: none;
  box-shadow: ${ringShadow.light.card};
  user-select: none;
  backdrop-filter: blur(20px);
  max-height: 60dvh;
  overflow-y: auto;

  [data-theme='dark'] & {
    background: ${surface.dark.card};
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: ${ringShadow.dark.card};
  }

  @media (prefers-color-scheme: dark) {
    :root:not([data-theme='light']) & {
      background: ${surface.dark.card};
      border: 1px solid rgba(255, 255, 255, 0.08);
      box-shadow: ${ringShadow.dark.card};
    }
  }

  @media (max-width: 1023px) {
    position: fixed;
    top: auto;
    left: 12px;
    right: 12px;
    bottom: auto;
    top: 68px;
    max-height: 50dvh;
    border-radius: var(--radius-lg);
  }
`;

const ResetAllBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 8px 10px;
  margin-bottom: 12px;
  border-radius: 10px;
  background: rgba(25, 31, 40, 0.03);
  border: none;
  color: ${meok[500]};
  font-size: ${typographyRole.label.fontSize};
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: ${lightPalette.cheongrok[50]};
    color: ${lightPalette.cheongrok[700]};
  }

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.04);
    border-color: rgba(255, 255, 255, 0.12);
    color: ${meok[400]};

    &:hover {
      background: rgba(45, 212, 191, 0.15);
      color: #2dd4bf;
    }
  }
`;

const GroupTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: ${typographyRole.caption.fontSize};
  font-weight: 500;
  color: ${meok[500]};
  letter-spacing: 0.3px;
  text-transform: uppercase;
  margin-bottom: 8px;

  [data-theme='dark'] & {
    color: ${meok[400]};
  }
`;

const Suggestions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

const Suggestion = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  border-radius: 9999px;
  background: rgba(25, 31, 40, 0.04);
  color: ${meok[700]};
  font-family: inherit;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 400;
  cursor: pointer;
  border: none;
  transition: all 0.15s ease;

  &:hover {
    background: rgba(74, 111, 160, 0.1);
    color: ${lightPalette.cheongrok[700]};
  }

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.08);
    color: ${meok[200]};

    &:hover {
      background: rgba(45, 212, 191, 0.2);
      color: #2dd4bf;
    }
  }
`;

export default function SearchBar({ className }: SearchBarProps) {
  const copy = useExploreCopy();
  const map = useMapStore((s) => s.map);
  const currentAddress = useMapStore((s) => s.currentAddress);
  const searchQuery = useMapStore((s) => s.searchQuery);
  const searchTrigger = useMapStore((s) => s.searchTrigger);
  const setSearchQuery = useMapStore((s) => s.setSearchQuery);
  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);
  const lastTriggerRef = useRef(searchTrigger);

  const performSearch = useCallback(
    (query: string) => {
      const keyword = query.trim();
      if (!keyword) return;

      setValue(keyword);
      setSearchQuery(keyword);
      setOpen(false);

      const store = useMapStore.getState();

      if (store.mode === 'info') {
        void search(keyword);
        return;
      }

      if (typeof window !== 'undefined' && window.kakao?.maps?.services) {
        const ps = new window.kakao.maps.services.Places();
        ps.keywordSearch(keyword, (data: any, status: any) => {
          if (status === window.kakao.maps.services.Status.OK && data && data.length > 0) {
            const first = data[0];
            const targetLat = Number(first.y);
            const targetLng = Number(first.x);

            if (map) {
              const latLng = new window.kakao.maps.LatLng(targetLat, targetLng);
              map.setCenter(latLng);
              map.setLevel(4, { animate: true });
            }

            store.setCurrentAddress(first.address_name || keyword);
            store.setCenter({ lat: targetLat, lng: targetLng }, 4);
            store.commitViewportSearch(
              map
                ? snapshotFromMap(map, {
                    center: { lat: targetLat, lng: targetLng },
                    level: 4,
                  })
                : {
                    center: { lat: targetLat, lng: targetLng },
                    level: 4,
                    radius: store.committedViewport.radius || 3_000,
                  },
            );
            return;
          }

          fallbackLocalSearch(keyword);
        });
      } else {
        fallbackLocalSearch(keyword);
      }
    },
    [map],
  );

  // searchQuery가 외부(CategoryChips 등)에서 바뀌면 입력창 텍스트 동기화
  useEffect(() => {
    setValue(searchQuery);
  }, [searchQuery]);

  // searchTrigger 증가 시 실제 검색 실행 (두 SearchBar 인스턴스 모두 실행하지만
  // performSearch는 동일 결과를 도출하므로 멱등성 보장)
  useEffect(() => {
    if (searchTrigger !== lastTriggerRef.current) {
      lastTriggerRef.current = searchTrigger;
      const q = useMapStore.getState().searchQuery;
      if (q) performSearch(q);
    }
  }, [searchTrigger]);


  const handleResetToNationwide = () => {
    closeSearch();
    setValue('');
    setSearchQuery('');
    setOpen(false);
    const store = useMapStore.getState();
    store.setCurrentAddress('대한민국 전국');
    store.setCenter(DEFAULT_CENTER, DEFAULT_LEVEL);
    store.setCategory(null);
    store.setSelectedId(null);
    store.setDetailId(null);
    store.commitViewportSearch(
      map
        ? snapshotFromMap(map, { center: DEFAULT_CENTER, level: DEFAULT_LEVEL })
        : {
            center: DEFAULT_CENTER,
            level: DEFAULT_LEVEL,
            radius: store.committedViewport.radius || 3_000,
          },
    );

    if (map && window.kakao?.maps) {
      map.setCenter(new window.kakao.maps.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng));
      map.setLevel(DEFAULT_LEVEL, { animate: true });
    }
  };

  const fallbackLocalSearch = (keyword: string) => {
    const store = useMapStore.getState();
    const cleanKw = keyword.toLowerCase().replace(/\s+/g, '');
    const matched = store.items.find((item) =>
      item.name.toLowerCase().replace(/\s+/g, '').includes(cleanKw),
    );


    if (matched && map && window.kakao?.maps) {
      map.panTo(new window.kakao.maps.LatLng(matched.lat, matched.lng));
      map.setLevel(3, { animate: true });
      store.setCenter({ lat: matched.lat, lng: matched.lng }, 3);
      store.commitViewportSearch(
        snapshotFromMap(map, {
          center: { lat: matched.lat, lng: matched.lng },
          level: 3,
        }),
      );
      store.setSelectedId(matched.id);
      store.setDetailId(matched.id);
      store.setSheetSnap('full');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(value);
  };

  const isSearched = Boolean(value) || Boolean(currentAddress && !currentAddress.includes('전국'));

  return (
    <Wrap className={className}>
      <Field onSubmit={handleSubmit}>
        <SearchSubmitBtn type="submit" aria-label="검색하기">
          <HugeiconsIcon icon={Search01Icon} size={18} strokeWidth={2} aria-hidden />
        </SearchSubmitBtn>

        <Input
          type="text"
          value={value}
          maxLength={80} placeholder={(copy('SearchRegionsAndPlaces'))}
          aria-label="장소 검색"
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 220)}
        />


      </Field>


      {open && (
        <Dropdown>
          {isSearched && (
            <ResetAllBtn
              type="button"
              onMouseDown={handleResetToNationwide}
            >
              <HugeiconsIcon icon={GlobeIcon} size={16} strokeWidth={2} />
              <span>전국 지도 보기</span>
            </ResetAllBtn>
          )}

          <GroupTitle>
            <span>추천 검색어</span>
          </GroupTitle>
          <Suggestions>
            {RECENT.map((keyword) => (
              <Suggestion
                key={keyword}
                type="button"
                onMouseDown={() => performSearch(keyword)}
              >
                <span>{keyword}</span>
              </Suggestion>
            ))}
          </Suggestions>

          <GroupTitle style={{ marginTop: 14 }}>
            <span>인기 지역</span>
          </GroupTitle>
          <Suggestions>
            {POPULAR.map((keyword) => (
              <Suggestion
                key={keyword}
                type="button"
                onMouseDown={() => performSearch(keyword)}
              >
                <span>{keyword}</span>
              </Suggestion>
            ))}
          </Suggestions>
        </Dropdown>
      )}
    </Wrap>
  );
}
