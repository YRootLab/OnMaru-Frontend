'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionStyle } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, ArrowLeft01Icon, ArrowRight01Icon, ArrowUpRight01Icon } from '@hugeicons/core-free-icons';
import { ringShadow } from '@/design-system/tokens';
import { getSeasonParticles } from '@/features/hanok-year/presentation/seasonParticles';
import type { SeasonPlace, SeasonScene } from '../application/buildSeasonsGuide';
import type { SeasonId } from '../domain/seasons';
import { canonicalPlaceId } from '../domain/placeId';
import { SEASON_ONI } from './seasonOni';
import styles from './SeasonScrollGuide.module.css';

const PARTICLE_MONTH: Record<SeasonId, number> = { spring: 4, summer: 7, autumn: 10, winter: 1 };
const ONI_ALT_KEY: Record<SeasonId, 'oniSpring' | 'oniSummer' | 'oniAutumn' | 'oniWinter'> = {
  spring: 'oniSpring',
  summer: 'oniSummer',
  autumn: 'oniAutumn',
  winter: 'oniWinter',
};
// 바탕색은 스크롤 위치에 따라 다음 계절 색으로 이어진다. 순서는 봄, 여름, 가을, 겨울.
// 계절 사이마다 중간색을 둔다. 마주 보는 색을 바로 섞으면 회색이 된다.
const SEASON_STOPS = [0, 0.5, 1, 1.5, 2, 2.5, 3];
const LIGHT_BASE = ['#fcf3f4', '#fbf7ec', '#eff6f1', '#f7f7ea', '#fbf3e9', '#f7f1f2', '#eef3f8'];
const LIGHT_GLOW = ['#f7d8df', '#f5ecc9', '#cbe5d6', '#e8e6bd', '#f3d5b4', '#e9d6dc', '#cfdeee'];
const DARK_BASE = ['#2a2025', '#25231c', '#172622', '#22251b', '#2b2119', '#241f26', '#19212b'];
const DARK_GLOW = ['#553340', '#48412c', '#255043', '#43492b', '#5a3b23', '#483846', '#2e435f'];
// 두 번째 빛은 다음 계절 색을 조금 먼저 띠어, 색이 한꺼번에 바뀌지 않고 번져 나간다.
const LEAD = 0.25;
const NEARBY_HINT_STORAGE_KEY = 'onmaru-season-nearby-hint';
const SHORT_REGIONS: Record<string, string> = {
  서울특별시: '서울', 부산광역시: '부산', 대구광역시: '대구', 인천광역시: '인천',
  광주광역시: '광주', 대전광역시: '대전', 울산광역시: '울산', 세종특별자치시: '세종',
  경기도: '경기', 강원도: '강원', 강원특별자치도: '강원', 충청북도: '충북', 충청남도: '충남',
  전라북도: '전북', 전북특별자치도: '전북', 전라남도: '전남', 경상북도: '경북',
  경상남도: '경남', 제주특별자치도: '제주',
};

function shortLocation(place: SeasonPlace): string {
  const parts = place.address.trim().split(/\s+/);
  const region = SHORT_REGIONS[place.region] ?? (place.region === '주변 한옥' ? SHORT_REGIONS[parts[0]] ?? parts[0] : place.region);
  const district = parts.slice(1).find((part) => /(?:시|군|구|-(?:si|gun|gu))$/i.test(part));
  return district ? `${region} · ${district}` : region;
}

function mapHref(place: SeasonPlace): string {
  if (place.lat === null || place.lng === null) return `/hanok?q=${encodeURIComponent(place.name)}#hanok-grid`;
  const params = new URLSearchParams({
    mode: 'info', id: canonicalPlaceId(place.id), lat: String(place.lat), lng: String(place.lng),
    title: place.name, addr: place.address, category: 'spot', from: 'journal',
  });
  if (place.image) params.set('image', place.image);
  return `/map?${params.toString()}`;
}

function PlaceCard({ place, focus, onPreview }: { place: SeasonPlace; focus?: string; onPreview?: (place: SeasonPlace | null) => void }) {
  const t = useTranslations('seasons');
  const placeSource = place.source === 'live'
    ? t('sourceOnmaruApi')
    : t('sourceTourSnapshot', { date: place.snapshotAt.slice(0, 10) });
  const photoSource = place.imageSource === 'live' ? t('sourcePhotoLive') : t('sourcePhotoTour');

  return <div className={`${styles.placeCard} ${focus ? styles.featuredCard : styles.companionCard}`}
    onClick={() => onPreview?.(focus ? null : place)}>
    <div className={styles.cardTop}><h3>{place.name}</h3></div>
    {focus && <p className={styles.focus}>{focus}</p>}
    <p className={styles.cardMeta}>{place.region} · {place.address}</p>
    <div className={styles.cardFoot}><Link href={mapHref(place)}>{t('viewOnMap')} <HugeiconsIcon icon={ArrowUpRight01Icon} size={15} strokeWidth={2} aria-hidden="true" /></Link><details className={styles.sourceDetails}><summary>{t('sourceDetails')}</summary><div>{t('sourcePlaceData', { source: placeSource })}</div><a href={place.image} target="_blank" rel="noopener noreferrer">{t('sourcePhotoOriginal', { source: photoSource })}</a><p>{t('sourcePhotoNote')}</p></details></div>
  </div>;
}

function NearbyPlaces({ scene, showHint, onDismissHint, onPreview }: { scene: SeasonScene; showHint: boolean; onDismissHint: () => void; onPreview: (place: SeasonPlace | null) => void }) {
  const t = useTranslations('seasons');
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [highlighted, setHighlighted] = useState<SeasonPlace | null>(null);
  const pages = [scene.nearbyPlaces.slice(0, 4), scene.nearbyPlaces.slice(4, 8)].filter((items) => items.length > 0);
  const panelId = `nearby-places-${scene.id}`;
  const showPreview = (place: SeasonPlace | null) => { setHighlighted(place); onPreview(place); };
  const close = () => { setOpen(false); setPage(0); showPreview(null); };
  const changePage = (next: number) => { setPage(next); showPreview(null); };

  return <div className={styles.nearbyPlaces} data-open={open}>
    <button type="button" className={styles.nearbyToggle} aria-expanded={open} aria-controls={panelId} onClick={() => { setOpen((current) => !current); setPage(0); showPreview(null); }}>
      {t('nearbyHanok', { count: scene.nearbyPlaces.length })} <span aria-hidden="true">↗</span>
    </button>
    <div className={styles.nearbyBody} id={panelId} aria-hidden={!open} inert={!open}>
      <div className={styles.nearbyBodyInner}>
        <div className={styles.nearbyPanelHead}><div className={styles.nearbyPanelTitle}><h3>{t('nearbyTitle', { count: scene.nearbyPlaces.length })}</h3></div><div className={styles.nearbyActions}><span aria-live="polite">{String(page + 1).padStart(2, '0')} / {String(pages.length).padStart(2, '0')}</span><button type="button" onClick={() => changePage(page - 1)} disabled={page === 0} aria-label={t('nearbyPrevLabel')}><HugeiconsIcon icon={ArrowLeft01Icon} size={18} strokeWidth={2} aria-hidden="true" /></button><button type="button" onClick={() => changePage(page + 1)} disabled={page === pages.length - 1} aria-label={t('nearbyNextLabel')}><HugeiconsIcon icon={ArrowRight01Icon} size={18} strokeWidth={2} aria-hidden="true" /></button><button type="button" onClick={close} aria-label={t('nearbyCloseLabel')}>{t('nearbyClose')} <span aria-hidden="true">×</span></button></div></div>
        {showHint && <div className={styles.nearbyHint}><p>{t('nearbyHint')}</p><button type="button" onClick={onDismissHint} aria-label={t('nearbyHintCloseLabel')}>{t('nearbyClose')}</button></div>}
        <div className={styles.nearbyViewport}><div className={styles.nearbyTrack} style={{ transform: `translateX(-${page * 100}%)` }}>{pages.map((places, pageIndex) => <ol key={pageIndex} aria-hidden={page !== pageIndex} inert={page !== pageIndex}>{places.map((place, index) => <li key={place.id} data-active={highlighted?.id === place.id} style={{ '--nearby-index': index } as CSSProperties}
          onClick={(e) => {
            // 지도에서 보기 링크 클릭이 아니면 배경 사진 미리보기 선택
            if ((e.target as HTMLElement).closest('a')) return;
            showPreview(place);
          }}>
          <button type="button" className={styles.nearbyPreviewButton} aria-label={t('nearbyPreviewLabel', { name: place.name })}><strong>{place.name}</strong></button>
          <small className={styles.nearbyArea}>{shortLocation(place)}</small>
          <p className={styles.nearbyDescription}>{place.description}</p>
          <Link href={mapHref(place)}>{t('viewOnMap')} <HugeiconsIcon icon={ArrowUpRight01Icon} size={14} strokeWidth={2} aria-hidden="true" /></Link>
        </li>)}</ol>)}</div></div>
      </div>
    </div>
  </div>;
}

export default function SeasonScrollGuide({ scenes, currentId }: { scenes: SeasonScene[]; currentId: SeasonId }) {
  const t = useTranslations('seasons');
  const [activeId, setActiveId] = useState<SeasonId>(scenes[0].id);
  const [preview, setPreview] = useState<{ sceneId: SeasonId; place: SeasonPlace } | null>(null);
  const [previousPreview, setPreviousPreview] = useState<{ sceneId: SeasonId; place: SeasonPlace } | null>(null);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [showScrollHint, setShowScrollHint] = useState(false);
  const [showNearbyHint, setShowNearbyHint] = useState(false);
  const entryTime = useRef<number | null>(null);
  const rootRef = useRef<HTMLElement>(null);
  const active = scenes.find((scene) => scene.id === activeId) ?? scenes[0];
  const particles = useMemo(() => getSeasonParticles(PARTICLE_MONTH[active.id], active.id === 'summer' ? 24 : 34), [active.id]);
  const seasonPosition = useMotionValue(0);
  const ambience = useSpring(seasonPosition, { stiffness: 50, damping: 22 });
  const lead = useTransform(ambience, (value) => value + LEAD);
  const reducedMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const driftX = useSpring(pointerX, { stiffness: 30, damping: 18 });
  const driftY = useSpring(pointerY, { stiffness: 30, damping: 18 });
  const nearX = useTransform(() => ambience.get() * 26 + driftX.get() * 44);
  const nearY = useTransform(() => ambience.get() * -46 + driftY.get() * 36);
  const farX = useTransform(() => ambience.get() * -18 - driftX.get() * 30);
  const farY = useTransform(() => ambience.get() * 52 - driftY.get() * 26);
  const followPointer = (event: PointerEvent) => {
    if (reducedMotion || event.pointerType !== 'mouse') return;
    pointerX.set(event.clientX / window.innerWidth - 0.5);
    pointerY.set(event.clientY / window.innerHeight - 0.5);
  };
  const seasonColors = {
    '--season-light': useTransform(ambience, SEASON_STOPS, LIGHT_BASE),
    '--season-light-glow': useTransform(ambience, SEASON_STOPS, LIGHT_GLOW),
    '--season-light-lead': useTransform(lead, SEASON_STOPS, LIGHT_GLOW),
    '--season-dark': useTransform(ambience, SEASON_STOPS, DARK_BASE),
    '--season-dark-glow': useTransform(ambience, SEASON_STOPS, DARK_GLOW),
    '--season-dark-lead': useTransform(lead, SEASON_STOPS, DARK_GLOW),
    '--ring-light': ringShadow.light.card,
    '--ring-dark': ringShadow.dark.card,
  } as MotionStyle;
  const nextSeason = scenes[(scenes.findIndex((scene) => scene.id === currentId) + 1) % scenes.length];
  const showScenePreview = (sceneId: SeasonId, place: SeasonPlace | null) => {
    if (place) {
      if (previewVisible && preview && preview.place.id !== place.id) setPreviousPreview(preview);
      setPreview({ sceneId, place });
      setPreviewVisible(true);
    } else {
      setPreviousPreview(null);
      setPreviewVisible(false);
    }
  };

  // 저장소를 읽을 수 없으면 힌트를 보여 줍니다. 마운트 후에 읽어 서버 렌더링과 어긋나지 않게 합니다.
  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(NEARBY_HINT_STORAGE_KEY) === 'dismissed';
    } catch {
      dismissed = false;
    }
    setShowNearbyHint(!dismissed);
  }, []);

  const dismissNearbyHint = () => {
    setShowNearbyHint(false);
    try {
      localStorage.setItem(NEARBY_HINT_STORAGE_KEY, 'dismissed');
    } catch {
      // 저장에 실패해도 이번 방문에서는 힌트가 사라집니다.
    }
  };

  useEffect(() => {
    let shouldAutoScroll = false;
    try {
      const stored = sessionStorage.getItem('onmaru-season-entry');
      if (stored) {
        entryTime.current = Number(stored);
        sessionStorage.removeItem('onmaru-season-entry');
        if (Date.now() - entryTime.current < 60_000) {
          shouldAutoScroll = true;
        }
      }
    } catch {
      entryTime.current = 0;
    }

    if (shouldAutoScroll) {
      setShowScrollHint(true);
      const hintTimer = window.setTimeout(() => setShowScrollHint(false), 3000);

      // 자연스럽게 첫 번째 계절 섹션으로 자동 스크롤
      const scrollTimer = window.setTimeout(() => {
        const target = document.getElementById(`season-${scenes[0].id}`);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }, 350);

      return () => {
        window.clearTimeout(hintTimer);
        window.clearTimeout(scrollTimer);
      };
    }
  }, [scenes]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const steps = Array.from(root.querySelectorAll<HTMLElement>('[data-season-step]'));
    const layers = Array.from(root.querySelectorAll<HTMLElement>('[data-season-layer]'));
    let frame = 0;
    const update = () => {
      frame = 0;
      const centers = steps.map((step) => {
        const rect = step.getBoundingClientRect();
        return rect.top + rect.height / 2;
      });
      const viewportCenter = window.innerHeight * .5;
      let from = 0;
      while (from < centers.length - 2 && viewportCenter > centers[from + 1]) from++;
      const to = Math.min(from + 1, centers.length - 1);
      const range = centers[to] - centers[from];
      const progress = range > 0 ? Math.max(0, Math.min(1, (viewportCenter - centers[from]) / range)) : 0;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const visible = progress >= .5 ? to : from;
      seasonPosition.set(reducedMotion ? visible : from + progress);
      layers.forEach((layer, index) => {
        layer.style.opacity = String(reducedMotion ? Number(index === visible) : index === from ? 1 - progress : index === to ? progress : 0);
      });
      setActiveId((previous) => previous === scenes[visible].id ? previous : scenes[visible].id);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => { if (frame) cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); };
  }, [scenes, seasonPosition]);

  return <motion.section id="season-story" ref={rootRef} style={seasonColors} onPointerMove={followPointer} className={`${styles.story} ${styles[active.id]}`} data-entering={showScrollHint} aria-labelledby="season-title">
    <div className={styles.stage} aria-hidden="true">
      <motion.span className={`${styles.glow} ${styles.glowNear}`} style={reducedMotion ? undefined : { x: nearX, y: nearY }} />
      <motion.span className={`${styles.glow} ${styles.glowFar}`} style={reducedMotion ? undefined : { x: farX, y: farY }} />
      {scenes.map((scene, index) => <div key={scene.id} data-season-layer={scene.id} className={`${styles.sceneLayer} ${styles[scene.id]}`} style={{ opacity: index === 0 ? 1 : 0 }}>
        {scene.places[0]?.image && (index === 0
          ? <span className={`${styles.scenePhoto} ${styles.heroPhoto}`}><Image src={scene.places[0].image} alt="" fill unoptimized priority sizes="(max-width: 900px) 100vw, 63vw" className={styles.heroImage} /></span>
          : <Image src={scene.places[0].image} alt="" fill unoptimized loading="lazy" sizes="(max-width: 900px) 100vw, 63vw" />)}
        <span className={styles.seasonMark}>{t(scene.id)}</span>
      </div>)}
      {previousPreview?.place.image && previewVisible && previousPreview.sceneId === activeId && <span key={`previous-${previousPreview.place.id}-${preview?.place.id}`} className={`${styles.hoverPhoto} ${styles.hoverPhotoOutgoing}`} aria-hidden="true"><Image src={previousPreview.place.image} alt="" fill unoptimized sizes="(max-width: 1100px) 100vw, 63vw" /></span>}
      {preview?.place.image && <span key={preview.place.id} className={styles.hoverPhoto} data-visible={previewVisible && preview.sceneId === activeId} data-preview-id={preview.place.id}><Image src={preview.place.image} alt="" fill unoptimized sizes="(max-width: 1100px) 100vw, 63vw" onError={() => setPreviewVisible(false)} /></span>}
      <span className={styles.tint} />
      <div className={styles.atmosphere}>{particles.map((particle, index) => <i key={index} style={{ '--left': particle.left, '--top': particle.top, '--size': particle.size, '--duration': particle.duration, '--delay': particle.delay, '--drift': particle.drift, '--opacity': particle.opacity } as CSSProperties} />)}</div>
    </div>

    <div className={styles.intro}>
      <h1 id="season-title" className={styles.heroTitle}>{t('pageTitle')}</h1>
      <div className={styles.fourSeasonsOniRow} aria-hidden="true">
        {(['spring', 'summer', 'autumn', 'winter'] as const).map((seasonKey) => {
          const oni = SEASON_ONI[seasonKey];
          return (
            <div key={seasonKey} className={styles.seasonOniItem}>
              <Image
                src={oni.src}
                alt={t(ONI_ALT_KEY[seasonKey])}
                width={80}
                height={80}
                className={styles.fourSeasonsOniImage}
                priority
              />
              <span className={styles.seasonOniLabel}>
                {t(seasonKey)}
              </span>
            </div>
          );
        })}
      </div>
      <p className={styles.introLead}>{t('introLead')}</p>
      <p className={styles.seasonNotice}>{t('seasonNotice', { current: t(currentId), next: t(nextSeason.id) })}</p>
      <p>{t('introBody', { current: t(currentId) })}</p>
      <a
        href={`#season-${scenes[0].id}`}
        onClick={(e) => {
          e.preventDefault();
          const target = document.getElementById(`season-${scenes[0].id}`);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
          }
        }}
      >
        {t('startSeason')} <HugeiconsIcon icon={ArrowDown01Icon} size={18} strokeWidth={2} aria-hidden="true" />
      </a>
    </div>

    <nav className={styles.seasonNav} data-active-season={activeId} aria-label={t('seasonNavLabel')}>
      {scenes.map((scene) => {
        const isSelected = activeId === scene.id;
        return (
          <a
            key={scene.id}
            href={`#season-${scene.id}`}
            aria-current={isSelected ? 'location' : undefined}
            className={styles.seasonNavItem}
            data-season={scene.id}
            onClick={(e) => {
              e.preventDefault();
              const target = document.getElementById(`season-${scene.id}`);
              if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
              }
            }}
          >
            {isSelected && (
              <span
                className={styles.seasonNavIndicator}
                data-season={scene.id}
              />
            )}
            <span className={styles.seasonNavLabel}>{t(scene.id)}</span>
          </a>
        );
      })}
    </nav>
    {showScrollHint && <p className={styles.scrollHint} role="status">{t('scrollHint')} <HugeiconsIcon icon={ArrowDown01Icon} size={16} strokeWidth={2} aria-hidden="true" /></p>}

    <div className={styles.steps}>{scenes.map((scene) => {
      const oni = SEASON_ONI[scene.id] ?? SEASON_ONI.autumn;
      return (
        <article id={`season-${scene.id}`} data-season-step={scene.id} key={scene.id} className={styles.step}>
          <div className={styles.stepHead}>
            <div className={styles.titleWithOni}>
              <div className={styles.stepOniFigure} aria-hidden="true">
                <Image
                  src={oni.src}
                  alt={t(ONI_ALT_KEY[scene.id])}
                  width={88}
                  height={88}
                  className={styles.stepOniImage}
                />
              </div>
              <h2>{t(`scenes.${scene.id}.title`)}</h2>
            </div>
            <span className={styles.kicker}>{t('seasonKicker', { season: t(scene.id) })}</span>
            <p className={styles.thought}>{t(`scenes.${scene.id}.thought`)}</p>
            <p className={styles.detail}>{t(`scenes.${scene.id}.detail`)}</p>
          </div>
          <div className={styles.placeList}>{scene.places.map((place, placeIndex) => <PlaceCard key={place.id} place={place} focus={placeIndex === 0 ? t(`scenes.${scene.id}.focus`) : undefined} onPreview={(selected) => showScenePreview(scene.id, selected)} />)}</div>
          {scene.nearbyPlaces.length > 0 && <NearbyPlaces scene={scene} showHint={showNearbyHint} onDismissHint={dismissNearbyHint} onPreview={(place) => showScenePreview(scene.id, place)} />}
          <p className={styles.photoNote}>{t('photoNote')}</p>
        </article>
      );
    })}</div>
    <div className={styles.end}>
      <h2>{t('endTitle').split('\n').map((line, i) => (i === 0 ? line : <span key={i}><br />{line}</span>))}</h2>
      <p>{t('endBody')}</p>
      <Link href="/hanok">{t('endLink')} <HugeiconsIcon icon={ArrowUpRight01Icon} size={18} strokeWidth={2} aria-hidden="true" /></Link>
    </div>
  </motion.section>;
}
