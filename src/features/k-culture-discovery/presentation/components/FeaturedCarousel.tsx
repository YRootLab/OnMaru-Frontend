'use client';

import React, { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import styled from '@emotion/styled';
import { motion, useReducedMotion } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowLeft01Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons';
import { Link } from '@/i18n/navigation';
import { useTourApiImage } from '../hooks/useTourApiImage';
import FeaturedPlaceCard from './FeaturedPlaceCard';
import type { DiscoveryPlaceSummary } from '../../domain/types';

const Reel = styled.section`
  position: relative;
  overflow: hidden;
  background: #151515;
  color: white;
  border-radius: 16px;
  margin: 6px 0 10px;
  button:focus-visible, a:focus-visible { outline: 3px solid #ffbb7b; outline-offset: -4px; }
`;

const Stage = styled.div`
  position: relative;
  touch-action: pan-y pinch-zoom;
  user-select: none;
  img { -webkit-user-drag: none; }
  > div > button { border-radius: 0; }
`;

const Caption = styled.div`
  z-index: 3;
  position: absolute;
  bottom: 0;
  left: clamp(16px, 3vw, 36px);
  right: 12px;
  height: 58px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  a {
    color: #fff;
    text-decoration: none;
    line-height: 44px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  a:hover { text-decoration: underline; }
  span { margin-left: auto; font: 12px monospace; color: #eee; white-space: nowrap; }
`;

const Strip = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px 0;
  gap: clamp(3px, .6vw, 9px);
  button {
    color: #fff;
    background: transparent;
    padding: 0;
    border: 0;
    cursor: pointer;
    min-height: 44px;
    border-radius: 4px;
    overflow: hidden;
    flex: 0 0 44px;
    display: grid;
    place-items: center;
  }
  button:hover { background: #30363d; }
  button[aria-pressed] {
    flex: 1;
    min-width: 0;
    height: clamp(48px, 6vw, 76px);
    max-width: 172px;
    position: relative;
    background: #282e34;
    opacity: .62;
    transition: opacity .2s;
  }
  button[aria-pressed]:hover, button[aria-pressed=true] { opacity: 1; }
  button[aria-pressed=true]::after {
    content: '';
    position: absolute;
    inset: 0;
    border: 2px solid #ffb367;
    border-radius: inherit;
  }
  img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  @media(max-width: 350px) { button:not([aria-pressed]) { display: none; } }
`;

function Frame({ place, index, selected, select }: {
  place: DiscoveryPlaceSummary; index: number; selected: boolean; select: () => void;
}) {
  const t = useTranslations('kCulture');
  const src = useTourApiImage(place.placeId, place.placeImage);
  const [failed, setFailed] = useState(false);
  return (
    <button type="button" aria-pressed={selected} onClick={select} title={place.name}
      aria-label={t('carousel.slideIndicator', { index: index + 1 }) + ' · ' + place.name}>
      {src && !failed ? <img src={src} alt="" onError={() => setFailed(true)} /> : index + 1}
    </button>
  );
}

export interface FeaturedCarouselProps {
  places: DiscoveryPlaceSummary[];
  onPlaceClick: (place: DiscoveryPlaceSummary) => void;
}

export default function FeaturedCarousel({ places, onPlaceClick }: FeaturedCarouselProps) {
  const t = useTranslations('kCulture');
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const count = places.length;
  if (!count) return null;

  const active = index % count;
  const place = places[active];
  const work = place.featuredRelation;
  const step = (by: number) => setIndex(i => (i + count + by) % count);

  return (
    <Reel aria-label={t('carousel.carouselLabel')}
      onKeyDown={e => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        step(e.key === 'ArrowLeft' ? -1 : 1);
      }}>
      <Stage
        onPointerDown={e => {
          swiped.current = false;
          start.current = e.isPrimary ? { x: e.clientX, y: e.clientY } : null;
        }}
        onPointerCancel={() => { start.current = null; }}
        onPointerUp={e => {
          if (!start.current) return;
          const dx = e.clientX - start.current.x;
          const dy = e.clientY - start.current.y;
          start.current = null;
          if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.4)) {
            swiped.current = true;
            step(dx < 0 ? 1 : -1);
          }
        }}
        onClickCapture={e => {
          if (swiped.current && e.detail) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}>
        <motion.div key={place.placeId} initial={reduced ? false : { opacity: .65, scale: 1.025 }}
          animate={{ opacity: 1, scale: 1 }} transition={{ duration: .36, ease: 'easeOut' }}>
          <FeaturedPlaceCard place={place} onClick={onPlaceClick}
            badgeText={t('carousel.editorialLabel')} hasCarouselControls />
        </motion.div>
        <Caption aria-live="polite">
          {work && <Link href={'/discover/works/' + encodeURIComponent(work.workId)}>{work.workTitle} ↗</Link>}
          <span>{active + 1} / {count}</span>
        </Caption>
      </Stage>
      {count > 1 && <Strip>
        <button type="button" onClick={() => step(-1)} aria-label={t('carousel.prevSlide')}>
          <HugeiconsIcon icon={ArrowLeft01Icon} size={20} />
        </button>
        {places.map((item, i) => <Frame key={item.placeId} place={item} index={i}
          selected={active === i} select={() => setIndex(i)} />)}
        <button type="button" onClick={() => step(1)} aria-label={t('carousel.nextSlide')}>
          <HugeiconsIcon icon={ArrowRight01Icon} size={20} />
        </button>
      </Strip>}
    </Reel>
  );
}
