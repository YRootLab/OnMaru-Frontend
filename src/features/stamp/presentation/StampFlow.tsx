'use client';

import { useTranslations as usePageText } from 'next-intl';
import { useLocale } from 'next-intl';
import { STAMP_CODES } from './stampArtwork';
import { useExploreCopy } from '@/i18n/useExploreCopy';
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
  const txt = usePageText('visit');
  const night = stamp.id === 'stamp_night_hanok';
  const locale = useLocale();
  const idx = STAMP_CODES.findIndex(code => code === stamp.id);
  const title = locale === 'ko' ? compactStampName(stamp.id, stamp.name) : txt('cities').split('~')[idx] ?? stamp.name;
  const areaName = locale === 'ko' ? stamp.regionName + ' 권역' : txt('areas').split('~')[idx] ?? title;
  const earned = stamp.collected;
  const { visitedRegionCount, requiredRegionCount } = collection.summary;
  return <Sheet variant="detail" close={close}>
    <button className={css.back} onClick={close}>‹　{txt('back')}</button>
    <div className={css.picture} data-special={national || night}><StampArtwork stamp={stamp} size={160} /></div>
    <h2 id="stamp-heading">{title}</h2>
    <b>{national || night ? txt('special') : areaName} · {guest ? txt('log') : earned ? txt('earned') : national ? visitedRegionCount+' / '+txt('regions',{n:requiredRegionCount}) : txt('locked')}</b>
    <h3>{earned ? (earned.placeName || title) + ' · '+txt('record') : national ? txt('collect',{n:requiredRegionCount}) : night ? txt('moon') : txt('at',{name:title})}</h3>
    <p>{earned?.collectedAt && <>{new Date(earned.collectedAt).toLocaleString(locale, { timeZone: 'Asia/Seoul' })}<br /></>}
      {locale === 'ko' ? (earned ? stamp.description : stamp.condition) : national ? txt('collect',{n:requiredRegionCount}) : night ? txt('hours') : txt('sites').split('~')[idx]}
      {!earned && !national && !night && <><br />{txt('check')}</>}</p>
    {earned?.placeId && <Link className={css.visit} href={'/map?stampPlace=' + encodeURIComponent(earned.placeId)}>{txt('first')} ›</Link>}
    {!earned && <button className={css.more} onClick={() => go(national ? 'areas' : night ? 'night' : { area: stamp.id })}>
      {national ? txt('remaining') : night ? txt('how') : txt('find')} ›
    </button>}
    <button className={css.primary} onClick={close}>{txt('others')}</button>
    <button onClick={gifts}>{txt('activity')}</button>
  </Sheet>;
}

export function StampLinks({ applied, gifts, menu }: { applied?: boolean; gifts: () => void; menu: () => void }) {
  const copy = useExploreCopy();
  const txt = usePageText('visit');
  return (
    <nav className={css.nav} data-stamp-links aria-label={txt('back')}>
      <button type="button" onClick={gifts}>{copy('MilestoneGifts')}</button>
      <button type="button" onClick={menu}>{copy('TripsAndActivity')}</button>
      <button type="button" aria-label={txt('activity')} onClick={menu}><Oni name={applied ? 'smile-oni' : 'lantern-oni'} size={42} /></button>
    </nav>
  );
}

export function StampFlow({ panel, setPanel, collection, activeStamp, guest, celebrate, closeStamp, onLogin, onGifts, ranking }: Props) {
  const copy = useExploreCopy();
  const txt = usePageText('visit');
  const stampLabel = (id: string, name: string) => txt('cities').split('~')[STAMP_CODES.findIndex(code => code === id)] ?? name;
  const go = (next: StampPanel) => { if (activeStamp && !celebrate) closeStamp(); setPanel(next); };
  const close = () => go(null);
  const gifts = () => { close(); onGifts(); };
  const current = collection.stamps.find(stamp => stamp.id === activeStamp?.id);
  const night = collection.stamps.find(stamp => stamp.id === 'stamp_night_hanok');
  const featured = celebrate ? activeStamp : panel === 'night' ? night : null;
  const areas = collection.stamps.filter(stamp => !stamp.collected && Object.hasOwn(stampAreas, stamp.id));
  return <>
    {featured ? <Sheet variant="night" close={celebrate ? closeStamp : close}>
      <div className={css.badge}><Oni name={celebrate ? 'smile-oni' : 'lantern-oni'} size={138} /><StampArtwork stamp={featured} size={52} /></div>
      <b>{celebrate ? `${txt('back')}  ${String(collection.summary.collectedCount).padStart(2, '0')} / ${collection.summary.totalCount}` : txt('special')+' / 01'}</b>
      <h2 id="stamp-heading">{celebrate ? stampLabel(featured.id,featured.name)+' · '+txt('earned') : txt('night')}</h2>
      <p>{celebrate ? <>{current?.collected?.placeName ?? stampLabel(featured.id,featured.name)}<br />{txt('saved')}</> : <>{txt('hours')}</>}</p>
      <button className={css.primary} onClick={celebrate ? closeStamp : () => go({ area: 'stamp_jeonju' })}>{celebrate ? txt('visitLog') : txt('jeonju')}</button>
      <button className={css.plain} onClick={celebrate ? closeStamp : close}>{(copy('Close'))}</button>
    </Sheet> : current ? <Detail stamp={current} guest={guest} collection={collection} close={close} go={go} gifts={gifts} />
    : panel === 'menu' ? <Sheet variant="menu" close={close}>
      <header><h2 id="stamp-heading">{(copy('TripsAndActivity'))}</h2><button onClick={close}>{(copy('Close'))}</button></header>
      <b>{txt('journey')}</b>
      <section className={css.links}>
        <Link href="/hanok"><Oni name="tea" size={90} />{txt('tea')}　›</Link>
        <Link href="/sorimaru"><Oni name="music" size={90} />{txt('sound')}　›</Link>
        <Link href="/planner">{txt('planner')}　›</Link><Link href="/map?mode=info&category=hanok">{txt('mapMenu')}　›</Link>
        <Link href="/sorimaru">{txt('soundMenu')}　›</Link><Link href="/discover">{txt('culture')}　›</Link>
        <button onClick={gifts}>{txt('gifts')}　›</button><button onClick={close}>{txt('mine')}　›</button>
      </section>
      <h3>{txt('show')}</h3>
      <button onClick={() => go('first')}>{txt('guest')}　›</button>
      <button onClick={() => go('gifts')}>{txt('trial')}　›</button>
      {ranking && <button onClick={() => go('ranking')}>{txt('rank')}　›</button>}
    </Sheet> : panel === 'ranking' ? <Sheet variant="ranking" close={close}>
      <header><h2 id="stamp-heading">{(copy('TripsAndActivity'))}</h2><button onClick={close}>{(copy('Close'))}</button></header>{ranking}
    </Sheet> : panel === 'first' ? <Notice kind="first" close={close} proceed={() => go({ area: 'stamp_jeonju' })} />
    : panel === 'gifts' ? <StampGiftGallery close={close} menu={() => go('menu')} />
    : panel === 'areas' ? <Sheet variant="areas" close={close}>
      <header><h2 id="stamp-heading">{txt('more')}</h2><button onClick={close}>{(copy('Close'))}</button></header>
      <p>{guest ? txt('find') : areas.length ? txt('missing') : txt('all')}</p>
      {areas.map(stamp => <button key={stamp.id} onClick={() => go({ area: stamp.id })}><strong>{stampLabel(stamp.id,stamp.name)}</strong> {txt('sites').split('~')[STAMP_CODES.findIndex(code=>code===stamp.id)]} <b>›</b></button>)}
      <small>{txt('eligible')}</small>
    </Sheet> : panel && typeof panel === 'object' && Object.hasOwn(stampAreas, panel.area) ?
      <StampPlaceCheckIn code={panel.area} guest={guest} close={close} login={onLogin} /> : null}
  </>;
}
