'use client';

import React, { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Bookmark01Icon, Cancel01Icon, ChevronLeftIcon, ChevronRightIcon, Flower01Icon,
  Image02Icon, Leaf01Icon, SnowflakeIcon, SproutIcon, WindIcon, ZoomInIcon,
} from '@hugeicons/core-free-icons';
import { modalCardMotion, overlayMotion } from '@/shared/components/modalMotionProps';
import { galleryImages } from '../services/hanokDetailContent';
import { useRegionName } from '@/features/hanok-archive/hooks/useRegionName';
import type { Village } from '../types';
import {
  Overlay, ModalCard, ModalScrollContent, CloseBtn, ImageHero, HeroContent, HeroRegion,
  HeroTitle, HeroZoomBadge, Body, GallerySection, GalleryGrid, GalleryThumb, SectionTitle,
  ActionRow, BookmarkActionBtn, LightboxOverlay, LightboxCloseBtn, LightboxImageWrapper,
  LightboxImg, LightboxNavBtn, LightboxFooter, LightboxCounter,
} from './VillageDetailModal.styles';

const SEASON_ICON: Record<string, React.ReactElement> = {
  '봄꽃': <HugeiconsIcon icon={Flower01Icon} size={12} strokeWidth={2} />,
  '단풍': <HugeiconsIcon icon={Leaf01Icon} size={12} strokeWidth={2} />,
  '설경': <HugeiconsIcon icon={SnowflakeIcon} size={12} strokeWidth={2} />,
  '억새': <HugeiconsIcon icon={SproutIcon} size={12} strokeWidth={2} />,
  '여름녹음': <HugeiconsIcon icon={WindIcon} size={12} strokeWidth={2} />,
};

export function SeasonIcon({ tag }: { tag: string }) {
  return SEASON_ICON[tag] ?? <HugeiconsIcon icon={Leaf01Icon} size={12} strokeWidth={2} />;
}

interface HanokDetailFrameProps {
  kind: 'stay' | 'dogam';
  place: Pick<Village, 'name' | 'region' | 'image' | 'hasImage'>;
  photos?: string[];
  children: ReactNode;
  actions: ReactNode;
  bookmarked: boolean;
  onBookmark: () => void;
  onClose: () => void;
}

export default function HanokDetailFrame({
  kind, place, photos, children, actions, bookmarked, onBookmark, onClose,
}: HanokDetailFrameProps) {
  const tCommon = useTranslations('hanok.common');
  const regionLabel = useRegionName();
  const t = useTranslations(kind === 'stay' ? 'hanok.stay' : 'hanok.dogam');
  const [isMobile, setIsMobile] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState<number | null>(null);
  const [zoomedImageIdx, setZoomedImageIdx] = useState<number | null>(null);

  useEffect(() => {
    setIsMobile(window.innerWidth <= 640);
  }, []);

  const cover = place.hasImage ? place.image : null;
  const images = useMemo(() => galleryImages(cover, photos), [cover, photos]);
  const currentHeroImage = (activeImageIdx !== null && images[activeImageIdx])
    || (place.hasImage ? place.image : images[0] || null);

  function stepPhoto(delta: number) {
    setZoomedImageIdx(index => index === null ? 0 : (index + delta + images.length) % images.length);
  }

  return (
    <AnimatePresence>
      <Overlay key={`hanok-${kind}-detail`} {...overlayMotion} onClick={onClose}>
        <ModalCard {...modalCardMotion(isMobile)} onClick={(e) => e.stopPropagation()}>
          <CloseBtn onClick={onClose} aria-label={tCommon('close')}>
            <HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={2.5} />
          </CloseBtn>
          <ModalScrollContent>
            <ImageHero $bg={currentHeroImage}>
              <HeroContent>
                <HeroRegion>{regionLabel(place.region)} · {t(kind === 'stay' ? 'heroSubtitle' : 'heroRegionSuffix')}</HeroRegion>
                <HeroTitle>{place.name}</HeroTitle>
              </HeroContent>
              {currentHeroImage && (
                <HeroZoomBadge
                  type="button"
                  onClick={() => setZoomedImageIdx(activeImageIdx ?? 0)}
                  title={tCommon('zoomPhoto')}
                >
                  <HugeiconsIcon icon={ZoomInIcon} size={13} strokeWidth={2} /> {tCommon('zoomPhoto')}
                </HeroZoomBadge>
              )}
            </ImageHero>
            <Body>
              {children}
              {images.length > 1 && (
                <GallerySection>
                  <SectionTitle>
                    <HugeiconsIcon icon={Image02Icon} size={16} strokeWidth={2} /> {t(kind === 'stay' ? 'stayPhotos' : 'browsePhotos', { count: images.length })}
                  </SectionTitle>
                  <GalleryGrid>
                    {images.map((img, idx) => (
                      <GalleryThumb
                        key={idx}
                        type="button"
                        $active={activeImageIdx === idx}
                        onClick={() => {
                          setActiveImageIdx(idx);
                          setZoomedImageIdx(idx);
                        }}
                        title={tCommon('zoomPhoto')}
                      >
                        <img src={img} alt={t('photoAlt', { name: place.name, index: idx + 1 })} loading="lazy" />
                      </GalleryThumb>
                    ))}
                  </GalleryGrid>
                </GallerySection>
              )}
              <ActionRow>
                {actions}
                <BookmarkActionBtn
                  type="button"
                  $bookmarked={bookmarked}
                  onClick={onBookmark}
                  title={bookmarked ? t('removeFromSaved') : t(kind === 'stay' ? 'saveStay' : 'saveToDogam')}
                >
                  <HugeiconsIcon icon={Bookmark01Icon} size={15} strokeWidth={2} fill={bookmarked ? 'currentColor' : 'none'} />
                  {bookmarked ? tCommon('saved') : tCommon('save')}
                </BookmarkActionBtn>
              </ActionRow>
            </Body>
          </ModalScrollContent>
        </ModalCard>
      </Overlay>

      {zoomedImageIdx !== null && images[zoomedImageIdx] && (
        <LightboxOverlay
          key={`hanok-${kind}-lightbox`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setZoomedImageIdx(null)}
        >
          <LightboxCloseBtn
            type="button"
            onClick={() => setZoomedImageIdx(null)}
            aria-label={tCommon('closePhoto')}
          >
            <HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={2.5} />
          </LightboxCloseBtn>

          {images.length > 1 && (
            <LightboxNavBtn
              type="button"
              $dir="left"
              onClick={(e) => {
                e.stopPropagation();
                stepPhoto(-1);
              }}
              aria-label={tCommon('prevPhoto')}
            >
              <HugeiconsIcon icon={ChevronLeftIcon} size={24} strokeWidth={2.5} />
            </LightboxNavBtn>
          )}

          <LightboxImageWrapper onClick={(e) => e.stopPropagation()}>
            <LightboxImg
              src={images[zoomedImageIdx]}
              alt={t('enlargedPhoto', { name: place.name })}
            />
          </LightboxImageWrapper>

          {images.length > 1 && (
            <LightboxNavBtn
              type="button"
              $dir="right"
              onClick={(e) => {
                e.stopPropagation();
                stepPhoto(1);
              }}
              aria-label={tCommon('nextPhoto')}
            >
              <HugeiconsIcon icon={ChevronRightIcon} size={24} strokeWidth={2.5} />
            </LightboxNavBtn>
          )}

          <LightboxFooter onClick={(e) => e.stopPropagation()}>
            <LightboxCounter>
              {zoomedImageIdx + 1} / {images.length}
            </LightboxCounter>
          </LightboxFooter>
        </LightboxOverlay>
      )}
    </AnimatePresence>
  );
}
