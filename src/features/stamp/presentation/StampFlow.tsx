'use client';

import { useLocale } from 'next-intl';
import React, { type ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import type { StampCollectionView, StampDef, StampView } from '../domain/models';
import { stampAreas } from '../application/findStampPlaces';
import { StampArtwork } from '../components/StampArtwork';
import { compactStampName } from './stampArtwork';
import { StampGiftGallery } from './StampGiftGallery';
import { StampPlaceCheckIn } from './StampPlaceCheckIn';
import { Notice, Oni, Sheet } from './StampSheet';
import css from './StampFlow.module.css';

export type StampPanel = 'menu' | 'night' | 'areas' | 'first' | 'gifts' | 'ranking' | { area: string } | null;
interface Props {
  collection: StampCollectionView;
  activeStamp: StampDef | null;
  guest: boolean;
  applied?: boolean;
  celebrate: boolean;
  closeStamp: () => void;
  onLogin?: () => void;
  onGifts: () => void;
  panel: StampPanel;
  setPanel: (panel: StampPanel) => void;
  ranking: ReactNode;
}

function Detail({ stamp, guest, collection, close, go, gifts }: {
  stamp: StampView; guest: boolean; collection: StampCollectionView; close: () => void;
  go: Props['setPanel']; gifts: () => void;
}) {
  const national = stamp.id === 'stamp_national_master';
  const night = stamp.id === 'stamp_night_hanok';
  const title = compactStampName(stamp.id, stamp.name);
  const earned = stamp.collected;
  const { visitedRegionCount, requiredRegionCount } = collection.summary;
  return <Sheet variant="detail" close={close}>
    <button className={css.back} onClick={close}>‹　내 수결첩</button>
    <div className={css.picture} data-special={national || night}><StampArtwork stamp={stamp} size={160} /></div>
    <h2 id="stamp-heading">{title}</h2>
    <b>{national || night ? '특별 수결' : stamp.regionName + ' 권역'}　·　{guest ? '로그인 후 확인' : earned ? '획득 완료' : national ? `${visitedRegionCount} / ${requiredRegionCount}권역` : '아직 미획득'}</b>
    <h3>{earned ? (earned.placeName || title) + '　·　방문 기록' : national ? '서로 다른 5개 권역 모으기' : night ? '달빛 야행인 획득 조건' : title + '에서 수결 찍기'}</h3>
    <p>{earned?.collectedAt && <>{new Date(earned.collectedAt).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })}<br /></>}
      {earned ? stamp.description : stamp.condition}{!earned && !national && !night && <><br />체크인 가능 한옥에서 위치를 확인해야 받을 수 있어요.</>}</p>
    {earned?.placeId && <Link className={css.visit} href={'/map?stampPlace=' + encodeURIComponent(earned.placeId)}>첫 방문 장소 보기　›</Link>}
    {!earned && <button className={css.more} onClick={() => go(national ? 'areas' : night ? 'night' : { area: stamp.id })}>
      {national ? '남은 권역 둘러보기' : night ? '획득 조건 보기' : '지역별 한옥 찾기'}　›
    </button>}
    <button className={css.primary} onClick={close}>다른 인장 둘러보기</button>
    <button onClick={gifts}>오늘의 활동과 보상 보기</button>
  </Sheet>;
}

export function StampFlow({ panel, setPanel, collection, activeStamp, guest, applied, celebrate, closeStamp, onLogin, onGifts, ranking }: Props) {
  const english = useLocale() === 'en';
  const go = (next: StampPanel) => { if (activeStamp && !celebrate) closeStamp(); setPanel(next); };
  const close = () => go(null);
  const gifts = () => { close(); onGifts(); };
  const current = collection.stamps.find(stamp => stamp.id === activeStamp?.id);
  const night = collection.stamps.find(stamp => stamp.id === 'stamp_night_hanok');
  const featured = celebrate ? activeStamp : panel === 'night' ? night : null;
  const areas = collection.stamps.filter(stamp => !stamp.collected && Object.hasOwn(stampAreas, stamp.id));
  return <>
    <nav className={css.nav} aria-label="수결첩 메뉴">
      <button onClick={gifts}>{(english ? 'Milestone gifts' : '함께한 날의 선물')}</button>
      <button onClick={() => go('menu')}>{(english ? 'Trips and activity' : '여행과 활동')}</button>
      <button aria-label="내 활동" onClick={() => go('menu')}><Oni name={applied ? 'smile-oni' : 'lantern-oni'} size={42} /></button>
    </nav>
    {featured ? <Sheet variant="night" close={celebrate ? closeStamp : close}>
      <div className={css.badge}><Oni name={celebrate ? 'smile-oni' : 'lantern-oni'} size={138} /><StampArtwork stamp={featured} size={52} /></div>
      <b>{celebrate ? `수결  ${String(collection.summary.collectedCount).padStart(2, '0')} / ${collection.summary.totalCount}` : '특별 수결　/　01'}</b>
      <h2 id="stamp-heading">{celebrate ? compactStampName(featured.id, featured.name) + ' 수결을 모았어요' : '달빛 야행인'}</h2>
      <p>{celebrate ? <>{current?.collected?.placeName ?? featured.name}<br />새 수결을 내 수결첩에 담았어요.</> : <>저녁 6시부터 다음 날 아침 6시 전까지<br />대상 한옥에서 한 번 체크인하세요.</>}</p>
      <button className={css.primary} onClick={celebrate ? closeStamp : () => go({ area: 'stamp_jeonju' })}>{celebrate ? '내 기록 보기' : '전주한옥마을 위치 보기'}</button>
      <button className={css.plain} onClick={celebrate ? closeStamp : close}>{(english ? 'Close' : '닫기')}</button>
    </Sheet> : current ? <Detail stamp={current} guest={guest} collection={collection} close={close} go={go} gifts={gifts} />
    : panel === 'menu' ? <Sheet variant="menu" close={close}>
      <header><h2 id="stamp-heading">{(english ? 'Trips and activity' : '여행과 활동')}</h2><button onClick={close}>{(english ? 'Close' : '닫기')}</button></header>
      <b>온이와 함께 시작해요</b>
      <section className={css.links}>
        <Link href="/hanok"><Oni name="tea" size={90} />차 한 잔의 쉼　›</Link>
        <Link href="/sorimaru"><Oni name="music" size={90} />소리 따라 걷기　›</Link>
        <Link href="/planner">여행 플래너　›</Link><Link href="/map?mode=info&category=hanok">지도마루　›</Link>
        <Link href="/sorimaru">소리마루　›</Link><Link href="/discover">K-마루　›</Link>
        <button onClick={gifts}>함께한 날의 선물　›</button><button onClick={close}>내 인장 모음　›</button>
      </section>
      <h3>상태 미리보기</h3>
      <button onClick={() => go('first')}>로그인 전 · 첫 방문　›</button>
      <button onClick={() => go('gifts')}>90일 · 120일 선물 체험　›</button>
      {ranking && <button onClick={() => go('ranking')}>탐방 랭킹　›</button>}
    </Sheet> : panel === 'ranking' ? <Sheet variant="ranking" close={close}>
      <header><h2 id="stamp-heading">{(english ? 'Trips and activity' : '여행과 활동')}</h2><button onClick={close}>{(english ? 'Close' : '닫기')}</button></header>{ranking}
    </Sheet> : panel === 'first' ? <Notice kind="first" close={close} proceed={() => go({ area: 'stamp_jeonju' })} />
    : panel === 'gifts' ? <StampGiftGallery close={close} menu={() => go('menu')} />
    : panel === 'areas' ? <Sheet variant="areas" close={close}>
      <header><h2 id="stamp-heading">다음 한옥 찾기</h2><button onClick={close}>{(english ? 'Close' : '닫기')}</button></header>
      <p>{guest ? '지역별 한옥 찾기' : areas.length ? '미획득 지역' : '모든 지역의 인장을 모았어요.'}</p>
      {areas.map(stamp => <button key={stamp.id} onClick={() => go({ area: stamp.id })}><strong>{stampAreas[stamp.id][0]}</strong>{stamp.name} <b>›</b></button>)}
      <small>서버가 인증을 허용한 한옥만 표시해요.</small>
    </Sheet> : panel && typeof panel === 'object' && Object.hasOwn(stampAreas, panel.area) ?
      <StampPlaceCheckIn code={panel.area} guest={guest} close={close} login={onLogin} /> : null}
  </>;
}
