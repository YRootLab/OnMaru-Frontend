'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styled from '@emotion/styled';
import { motion, AnimatePresence } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon, FlameIcon, UsersIcon, Leaf01Icon, CheckIcon, Search01Icon } from '@hugeicons/core-free-icons';
import { meok, palette, surface, fontSize, ringShadow } from '@/design-system/tokens';
import { useMapStore } from '@/features/map/hooks/useMapStore';
import { useCreateVisitReview } from '@/features/visit-review/presentation/useCreateVisitReview';
import { RAIL_INSET, RAIL_WIDTH } from '@/features/map/components/MapNavRail';
import type { Warmth } from '@/features/map/types';
import { hasAuthenticatedUser, showLoginRequiredToast } from '@/features/auth/privateState';
import { isOnmaruApiError } from '@/shared/api/errors';
import MoodSelector, { type MoodValue } from './MoodSelector';

type KakaoPlaceResult = {
  id: string;
  place_name: string;
  address_name: string;
  road_address_name: string;
  x: string;
  y: string;
};

interface WriteWarmthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultPlace?: {
    id: string;
    name: string;
    lat: number;
    lng: number;
  };
  onCreated?: (review: Warmth) => void;
}

const PANEL_WIDTH = 400;
const PANEL_WIDTH_COMPACT = 358;

const MobileBackdrop = styled(motion.div)`
  display: none;

  @media (max-width: 1023px) {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 110;
    background: rgba(0, 0, 0, 0.45);
    backdrop-filter: blur(2px);
    -webkit-backdrop-filter: blur(2px);
  }
`;

const PanelContainer = styled(motion.aside)<{ $panelOpen: boolean }>`
  position: fixed;
  top: ${RAIL_INSET}px;
  bottom: ${RAIL_INSET}px;
  left: ${({ $panelOpen }) =>
    $panelOpen
      ? `${RAIL_INSET + RAIL_WIDTH + RAIL_INSET + PANEL_WIDTH + 12}px`
      : `${RAIL_INSET + RAIL_WIDTH + RAIL_INSET}px`};
  width: ${PANEL_WIDTH}px;
  height: calc(100vh - ${RAIL_INSET * 2}px);
  z-index: 120;
  display: flex;
  flex-direction: column;
  padding: 24px;
  border-radius: 24px;
  background: #ffffff;
  box-shadow: 0 12px 32px -8px rgba(0, 0, 0, 0.16), 0 4px 12px -4px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  pointer-events: auto;

  [data-theme='dark'] & {
    background: ${surface.dark.surface};
    color: #F3F4F6;
    box-shadow: ${ringShadow.dark.mapPanel};
    border: none;
  }

  @media (min-width: 1024px) and (max-width: 1439px) {
    left: ${({ $panelOpen }) =>
      $panelOpen
        ? `${RAIL_INSET + RAIL_WIDTH + RAIL_INSET + PANEL_WIDTH_COMPACT + 12}px`
        : `${RAIL_INSET + RAIL_WIDTH + RAIL_INSET}px`};
    width: ${PANEL_WIDTH_COMPACT}px;
  }

  @media (max-width: 1023px) {
    top: max(12px, env(safe-area-inset-top));
    bottom: max(12px, env(safe-area-inset-bottom));
    left: 12px;
    right: 12px;
    width: auto;
    height: auto;
    padding: 20px 16px 16px;
    border-radius: 20px;
    z-index: 120;
  }
`;

const ModalHeader = styled.div`
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
`;

const ModalForm = styled.form`
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  padding-right: 4px;
  margin-right: -4px;

  scrollbar-width: thin;
  scrollbar-color: rgba(25, 31, 40, 0.18) transparent;

  &::-webkit-scrollbar {
    width: 5px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(25, 31, 40, 0.18);
    border-radius: 9999px;
  }

  [data-theme='dark'] & {
    scrollbar-color: rgba(255, 255, 255, 0.2) transparent;
    &::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.2);
    }
  }
`;

const ModalTitle = styled.h3`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: ${fontSize.lg};
  font-weight: 500;
  color: ${meok[900]};

  [data-theme='dark'] & {
    color: #F3F4F6;
  }
`;

const CloseBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;

  border-radius: 50%;
  background: #f2f4f6;
  color: ${meok[700]};
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: #e5e8eb;
    color: ${meok[900]};
  }

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.08);
    color: #9CA3AF;

    &:hover {
      background: rgba(255, 255, 255, 0.16);
      color: #ffffff;
    }
  }
`;

const FormSection = styled.div`
  margin-bottom: 18px;
`;

const SectionLabel = styled.label`
  display: block;
  font-size: ${fontSize.xs};
  font-weight: 500;
  color: ${meok[900]};
  margin-bottom: 8px;

  [data-theme='dark'] & {
    color: #D1D5DB;
  }
`;




const PlaceInputWrap = styled.div`
  position: relative;
  margin-top: 8px;
`;

const PlaceInputIcon = styled.div`
  position: absolute;
  left: 12px;
  top: 0;
  height: 42px;
  display: flex;
  align-items: center;
  color: ${meok[500]};
  pointer-events: none;
  z-index: 1;
`;

const PlaceInput = styled.input`
  width: 100%;
  height: 42px;
  padding: 0 14px 0 38px;
  border-radius: 12px;

  background: #f2f4f6;
  color: ${meok[900]};
  font-family: inherit;
  font-size: ${fontSize.sm};
  font-weight: 500;
  outline: none;

  &::placeholder {
    color: ${meok[400]};
    font-weight: 400;
  }

  &:focus {
    background: #eef1f4;
    color: ${meok[900]};
  }

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.06);
    color: #F3F4F6;

    &::placeholder {
      color: #6B7280;
    }

    &:focus {
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
    }
  }
`;

const PlaceDropdown = styled.div`
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  z-index: 50;
  max-height: 180px;
  overflow-y: auto;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: ${ringShadow.light.card};
  border: 1px solid rgba(0, 0, 0, 0.06);
  padding: 4px;

  [data-theme='dark'] & {
    background: ${surface.dark.card};
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: ${ringShadow.dark.card};
  }
`;

const PlaceOption = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 8px 10px;
  border-radius: 8px;

  background: transparent;
  color: ${meok[900]};
  font-family: inherit;
  font-size: ${fontSize.xs};
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: background 0.12s ease;

  &:hover {
    background: #eef1f4;
    color: ${meok[700]};
  }

  [data-theme='dark'] & {
    color: #E5E7EB;

    &:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
    }
  }
`;

const PlaceOptionAddr = styled.span`
  font-size: ${fontSize.micro};
  color: ${meok[400]};
  font-weight: 400;

  [data-theme='dark'] & {
    color: #9CA3AF;
  }
`;


const MoodButtonGroup = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
`;

const MoodButton = styled.button<{ $active: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 42px;
  border-radius: 14px;

  background: ${({ $active }) => ($active ? meok[900] : '#f2f4f6')};
  color: ${({ $active }) => ($active ? '#ffffff' : meok[700])};
  font-size: ${fontSize.sm};
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: ${({ $active }) => ($active ? meok[800] : '#e5e8eb')};
  }

  [data-theme='dark'] & {
    background: ${({ $active }) => ($active ? 'rgba(255, 255, 255, 0.18)' : 'rgba(255, 255, 255, 0.08)')};
    color: ${({ $active }) => ($active ? '#ffffff' : '#D1D5DB')};

    &:hover {
      background: ${({ $active }) => ($active ? 'rgba(255, 255, 255, 0.24)' : 'rgba(255, 255, 255, 0.14)')};
    }
  }
`;





const TextArea = styled.textarea`
  width: 100%;
  height: 84px;
  padding: 12px 14px;
  border-radius: 14px;

  background: #f2f4f6;
  color: ${meok[900]};
  font-family: inherit;
  font-size: ${fontSize.sm};
  line-height: 1.5;
  resize: none;
  outline: none;
  transition: background 0.15s ease;

  &::placeholder {
    color: ${meok[400]};
  }

  &:focus {
    background: #eef1f4;
  }

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.06);
    color: #F3F4F6;

    &::placeholder {
      color: #6B7280;
    }

    &:focus {
      background: rgba(255, 255, 255, 0.09);
    }
  }
`;

const CharCount = styled.div`
  text-align: right;
  font-size: ${fontSize.xs};
  color: ${meok[400]};
  margin-top: 4px;

  [data-theme='dark'] & {
    color: #6B7280;
  }
`;

const ErrorText = styled.p`
  margin: 8px 0 0;
  color: #b42318;
  font-size: ${fontSize.xs};
`;

const SubmitBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 48px;
  margin-top: 8px;
  flex-shrink: 0;

  border-radius: 14px;
  background: ${palette.juhong[500]};
  color: #ffffff;
  font-family: inherit;
  font-size: ${fontSize.sm};
  font-weight: 700;
  cursor: pointer;
  transition: all 0.18s ease;

  &:hover:not(:disabled) {
    background: ${palette.juhong[600]};
  }

  &:disabled {
    background: #d1d5db;
    color: #9ca3af;
    cursor: not-allowed;
  }

  [data-theme='dark'] & {
    background: ${palette.juhong[500]};

    &:hover:not(:disabled) {
      background: ${palette.juhong[600]};
    }

    &:disabled {
      background: rgba(255, 255, 255, 0.1);
      color: rgba(255, 255, 255, 0.3);
    }
  }
`;

export default function WriteWarmthModal({
  isOpen,
  onClose,
  defaultPlace,
  onCreated,
}: WriteWarmthModalProps) {
  const setWarmths = useMapStore((s) => s.setWarmths);
  const panelOpen = useMapStore((s) => s.panelOpen);
  const setIsWarmthWriteOpen = useMapStore((s) => s.setIsWarmthWriteOpen);
  const map = useMapStore((s) => s.map);
  const { create, loading: isSubmitting, error: createError } = useCreateVisitReview();

  const [mounted, setMounted] = useState(false);
  const [placeQuery, setPlaceQuery] = useState(defaultPlace?.name || '');
  const [selectedPlace, setSelectedPlace] = useState<{
    id: string;
    name: string;
    lat: number;
    lng: number;
  } | null>(defaultPlace || null);
  const [searchResults, setSearchResults] = useState<KakaoPlaceResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const [score, setScore] = useState<MoodValue>(1);
  const [mood, setMood] = useState<'한적' | '북적'>('한적');
  const [text, setText] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const placeWrapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setMounted(true);
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    setIsWarmthWriteOpen(isOpen);
    return () => {
      setIsWarmthWriteOpen(false);
    };
  }, [isOpen, setIsWarmthWriteOpen]);

  useEffect(() => {
    if (!isOpen) return;

    let previousFocusedElement: HTMLElement | null = null;

    if (isMobile) {
      previousFocusedElement = document.activeElement as HTMLElement | null;
      const panel = panelRef.current;
      if (panel) {
        const focusables = panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length > 0) {
          focusables[0].focus();
        } else {
          panel.focus();
        }
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      if (!isMobile || e.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;

      const focusables = panel.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (isMobile && previousFocusedElement) {
        previousFocusedElement.focus();
      }
    };
  }, [isOpen, isMobile, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedPlace(defaultPlace ?? null);
    setPlaceQuery(defaultPlace?.name ?? '');
  }, [defaultPlace, isOpen]);

  // 드롭다운 바깥 클릭 닫기 — click 사용: mousedown은 React 합성 이벤트보다 먼저 발화해
  // PlaceOption의 onClick이 실행되기 전에 드롭다운을 닫아버리는 문제가 있음
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (placeWrapRef.current && !placeWrapRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // 장소 검색 디바운스 (카카오 키워드 검색 — 전국 모든 장소)
  useEffect(() => {
    const q = placeQuery.trim();
    if (!q || selectedPlace?.name === q) {
      setSearchResults([]);
      setIsDropdownOpen(false);
      return;
    }
    setIsSearching(true);
    setIsDropdownOpen(true);
    const timer = setTimeout(() => {
      if (typeof window === 'undefined' || !window.kakao?.maps?.services) {
        setIsSearching(false);
        return;
      }
      const ps = new window.kakao.maps.services.Places();
      ps.keywordSearch(q, (data: KakaoPlaceResult[], status: string) => {
        if (status === window.kakao.maps.services.Status.OK) {
          setSearchResults(data.slice(0, 6));
        } else {
          setSearchResults([]);
        }
        setIsSearching(false);
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [placeQuery, selectedPlace]);

  const handleSelectPlace = (item: KakaoPlaceResult) => {
    const lat = parseFloat(item.y);
    const lng = parseFloat(item.x);
    setSelectedPlace({ id: item.id, name: item.place_name, lat, lng });
    setPlaceQuery(item.place_name);
    setIsDropdownOpen(false);
    setSearchResults([]);
    if (map && window.kakao?.maps) {
      map.panTo(new window.kakao.maps.LatLng(lat, lng));
      map.setLevel(4, { animate: true });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    if (!selectedPlace) {
      // 입력만 하고 드롭다운에서 선택 안 한 경우
      setIsDropdownOpen(true);
      return;
    }

    if (!hasAuthenticatedUser()) {
      showLoginRequiredToast();
      return;
    }

    try {
      const isCanonical = selectedPlace.id.startsWith('p-');
      const created = await create(
        isCanonical
          ? {
              placeId: selectedPlace.id,
              text: text.trim(),
              mood,
              score,
            }
          : {
              place: {
                provider: 'KAKAO',
                externalId: selectedPlace.id,
                name: selectedPlace.name,
                lat: selectedPlace.lat,
                lng: selectedPlace.lng,
              },
              text: text.trim(),
              mood,
              score,
              tags: [],
            },
      );

      setWarmths([
        created,
        ...useMapStore.getState().warmths.filter((item) => item.id !== created.id),
      ]);
      onCreated?.(created);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setText('');
        onClose();
      }, 900);
    } catch (err: unknown) {
      if (isOnmaruApiError(err) && (err.status === 401 || err.code === 'UNAUTHORIZED')) {
        showLoginRequiredToast();
      }
    }
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          <MobileBackdrop
            key="warmth-write-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <PanelContainer
            ref={panelRef}
            key="warmth-write-panel"
            $panelOpen={panelOpen}
            initial={{ opacity: 0, x: -20, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -20, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.19, 1.15, 0.22, 1] }}
            role="dialog"
            aria-modal={isMobile ? 'true' : undefined}
            aria-label="온기 한 줄 남기기"
            tabIndex={-1}
          >
          <ModalHeader>
            <ModalTitle>
              <HugeiconsIcon icon={FlameIcon} size={20} strokeWidth={2} color={palette.juhong[500]} />
              <span>온기 한 줄 남기기</span>
            </ModalTitle>
            <CloseBtn type="button" onClick={onClose} aria-label="닫기">
              <HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={2} />
            </CloseBtn>
          </ModalHeader>

          <ModalForm onSubmit={handleSubmit}>
          {}
          <FormSection>
            <SectionLabel>어디를 다녀오셨나요?</SectionLabel>
            <PlaceInputWrap ref={placeWrapRef}>
              <PlaceInputIcon>
                <HugeiconsIcon icon={Search01Icon} size={16} strokeWidth={2} />
              </PlaceInputIcon>
              <PlaceInput
                type="text"
                value={placeQuery}
                onChange={(e) => {
                  setPlaceQuery(e.target.value);
                  if (e.target.value !== selectedPlace?.name) setSelectedPlace(null);
                }}
                placeholder="장소 이름을 검색해보세요 (예: 경기전)"
                required
              />

            {isDropdownOpen && (isSearching || searchResults.length > 0) && (
              <PlaceDropdown>
                {isSearching ? (
                  <PlaceOption as="div" style={{ cursor: 'default', color: meok[400], justifyContent: 'center' }}>
                    검색 중…
                  </PlaceOption>
                ) : (
                  searchResults.map((item) => (
                    <PlaceOption
                      key={item.id}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleSelectPlace(item)}
                    >
                      <span>{item.place_name}</span>
                      <PlaceOptionAddr>{item.road_address_name || item.address_name}</PlaceOptionAddr>
                    </PlaceOption>
                  ))
                )}
              </PlaceDropdown>
            )}
            </PlaceInputWrap>
          </FormSection>

          {}
          <FormSection>
            <SectionLabel>이곳에서 어떤 기분이 드셨나요?</SectionLabel>
            <MoodSelector value={score} onChange={(val) => setScore(val)} />
          </FormSection>

          {}
          <FormSection>
            <SectionLabel>지금 분위기는 어때요?</SectionLabel>
            <MoodButtonGroup>
              <MoodButton
                type="button"
                $active={mood === '북적'}
                onClick={() => setMood('북적')}
              >
                <HugeiconsIcon icon={UsersIcon} size={20} strokeWidth={2} aria-hidden="true" />
                <span>북적여요</span>
              </MoodButton>
              <MoodButton
                type="button"
                $active={mood === '한적'}
                onClick={() => setMood('한적')}
              >
                <HugeiconsIcon icon={Leaf01Icon} size={20} strokeWidth={2} aria-hidden="true" />
                <span>한적해요</span>
              </MoodButton>
            </MoodButtonGroup>
          </FormSection>

          {}
          <FormSection>
            <SectionLabel>방문 팁이나 남기고 싶은 이야기</SectionLabel>
            <TextArea
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 80))}
              placeholder="예: 마당에 핀 배롱나무 꽃이 참 예뻐요. 아침 일찍 들르는 걸 추천해요."
              required
            />
            <CharCount>{text.length} / 80자</CharCount>
          </FormSection>

          {(!selectedPlace || Boolean(createError)) && (
            <ErrorText role="alert">
              {createError
                ? isOnmaruApiError(createError) && (createError.status === 401 || createError.code === 'UNAUTHORIZED')
                  ? '로그인이 필요한 서비스입니다. 로그인 후 다시 시도해 주세요.'
                  : '온기를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.'
                : '목록에서 장소를 선택해 주세요.'}
            </ErrorText>
          )}

          <SubmitBtn type="submit" disabled={!text.trim() || !placeQuery.trim() || isSuccess || isSubmitting} style={{ marginTop: 'auto' }}>
            {isSuccess ? (
              <>
                <HugeiconsIcon icon={CheckIcon} size={18} strokeWidth={2} />
                <span>이야기를 남겼어요!</span>
              </>
            ) : (
              <span>{isSubmitting ? '저장 중…' : '온기 등록하기'}</span>
            )}
          </SubmitBtn>
        </ModalForm>
      </PanelContainer>
    </>
    )}
  </AnimatePresence>,
  document.body
);
}

