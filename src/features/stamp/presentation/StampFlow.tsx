'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { lightTheme } from '@/design-system/tokens';
import type { StampCollectionView, StampDef, StampView } from '../domain/models';
import { stampAreas } from '../application/findStampPlaces';
import { StampArtwork } from '../components/StampArtwork';
import { STAMP_REWARD_NAMES } from '../components/StampRewardDialog';
import { compactStampName, REWARD_CODES } from './stampArtwork';
import { useStampPlaces } from './useStampPlaces';
import { useStampCheckIn } from './useStampCheckIn';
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

function Oni({ name, size }: { name: string; size: number }) {
  return <Image src={`/images/stamps/${name}.png`} alt="" width={size} height={size} />;
}

function Sheet({ children, variant, close }: { children: ReactNode; variant: string; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return <dialog className={css.sheet} data-variant={variant} aria-labelledby="stamp-heading"
    ref={ref} style={{ boxShadow: lightTheme.shadow.xl }} onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div>{children}</div>
  </dialog>;
}

const issues = {
  duplicate: ['smile-oni', '이미 기록한 방문이에요', '같은 장소에서 방금 체크인했어요.\n수결과 방문일은 한 번만 기록돼요.', '내 기록으로'],
  limit: ['sleep', '오늘은 30곳을 기록했어요', '한국 시간 자정부터 다시 체크인할 수 있어요.\n지금까지 모은 수결은 그대로 남아요.', '수결첩으로'],
  network: ['guest-oni', '방문 기록을 확인하지 못했어요', '연결 상태를 확인한 뒤 다시 시도해 주세요.\n같은 요청은 한 번만 처리돼요.', '다시 시도'],
  location: ['guest-oni', '위치를 확인할 수 없어요', '위치 권한을 켜고 한옥 가까이에서\n다시 확인해 주세요.', '체크인으로 돌아가기'],
  first: ['lantern-oni', '첫 수결을 모아 보세요', '아직 모은 수결이 없어요.  0 / 12\n대상 한옥에서 위치를 확인하면 시작돼요.', '전주에서 첫 체크인 체험'],
};

function Notice({ kind, close, proceed }: { kind: keyof typeof issues; close: () => void; proceed: () => void }) {
  const [image, title, text, label] = issues[kind];
  return <Sheet variant="notice" close={close}>
    <Oni name={image} size={124} />
    {kind === 'location' && <b>위치 확인 필요</b>}
    <h2 id="stamp-heading">{title}</h2><p>{text}</p>
    <button className={css.primary} onClick={proceed}>{label}</button>
    <button className={css.plain} onClick={close}>닫기</button>
  </Sheet>;
}

function Places({ code, guest, close, login }: { code: string; guest: boolean; close: () => void; login?: () => void }) {
  const { result, retry } = useStampPlaces(code);
  const { checkIn, checkingIn, isUnavailable, retryAt } = useStampCheckIn();
  const [selected, select] = useState('');
  const [issue, setIssue] = useState<keyof typeof issues>();
  const place = result?.places.find(item => item.placeId === selected) ?? result?.places[0];
  const area = stampAreas[code][0];
  const map = place ? '/map?stampPlace=' + encodeURIComponent(place.placeId) : '/map?mode=info&category=hanok';
  async function record() {
    if (guest) return login?.();
    if (!place) return;
    const outcome = await checkIn(place.placeId);
    if (outcome === 'recorded' || outcome === 'awarded') close();
    else if (outcome === 'duplicate') setIssue('duplicate');
    else if (outcome === 'CHECK_IN_RATE_LIMITED') setIssue('limit');
    else if (outcome === 'SERVICE_UNAVAILABLE') setIssue('network');
    else if (outcome?.includes('LOCATION') || outcome === 'OUTSIDE_CHECK_IN_RADIUS') setIssue('location');
  }
  if (issue) return <Notice kind={issue} close={() => setIssue(undefined)}
    proceed={() => issue === 'duplicate' || issue === 'limit' ? close() : setIssue(undefined)} />;
  return <Sheet variant="map" close={close}>
    <div className={css.map}>
      <Oni name={code === 'stamp_jeonju' ? 'location' : 'autumn'} size={820} />
      <aside>
        <button onClick={() => setIssue('duplicate')}>중복</button>
        <button onClick={() => setIssue('limit')}>일일 한도</button>
        <button onClick={() => setIssue('network')}>통신 오류</button>
        <small>시연용 응답 선택</small>
      </aside>
      <Link href={map}>●　{place?.name ?? area} 지도 보기</Link>
    </div>
    <section className={css.location}>
      <Oni name="lantern-oni" size={102} />
      <b>지도마루　/　{area}</b>
      <h2 id="stamp-heading">{code === 'stamp_jeonju' ? '전주한옥마을' : area + ' 한옥'}</h2>
      {place ? <select aria-label="체크인 대상 한옥" disabled={checkingIn} value={place.placeId} onChange={e => select(e.target.value)}>
        {result?.places.map(item => <option value={item.placeId} key={item.placeId}>{item.name}</option>)}
      </select> : !result ? <p role="status">한옥을 찾고 있어요.</p> : <button onClick={retry}>{result.failed ? '목록을 불러오지 못했어요.' : '대상 한옥이 없어요.'} 다시 찾기</button>}
      <p>버튼을 누르면 현재 위치를 확인해요.<br />위도와 경도는 저장하지 않아요.</p>
      <button className={css.primary} disabled={!place || checkingIn || isUnavailable(place.placeId) || !!retryAt} onClick={record}>
        {checkingIn ? '위치 확인 중' : '현재 위치로 체크인'}
      </button>
      <button onClick={() => setIssue('location')}>위치 오류 예시</button>
      <button className={css.plain} onClick={close}>수결첩으로 돌아가기</button>
    </section>
  </Sheet>;
}

const previews = [
  ['smile-oni', 30, '눈웃음온이와 함께 여행을 기록해 보세요.'],
  ['cover', 90, '수결첩을 펼칠 때마다 전주의 기와와 다도쉼온이가 반겨 줄 거예요.'],
  ['postcard', 120, '세 온이가 함께 담긴 기념 엽서예요. 내 여행 기록에 간직해 보세요.'],
] as const;

function GiftPicture({ index, size }: { index: number; size: number }) {
  return <>
    <Oni name={previews[index][0]} size={size} />
    {index === 1 && <span><Oni name="tea" size={82} /></span>}
    {index === 2 && <span><Oni name="music" size={82} /><Oni name="lantern-oni" size={82} /><Oni name="writer" size={82} /></span>}
  </>;
}

function Gallery({ close, menu }: { close: () => void; menu: () => void }) {
  const [selected, select] = useState<number>();
  if (selected !== undefined) return <Sheet variant="preview" close={() => select(undefined)}>
    <div className={css.picture}><GiftPicture index={selected} size={280} /></div>
    <h2 id="stamp-heading">{STAMP_REWARD_NAMES[REWARD_CODES[selected]]}</h2>
    <p>{previews[selected][2]}</p>
    <button className={css.primary} onClick={() => select(undefined)}>선물함으로 돌아가기</button>
    <button onClick={close}>수결첩으로 돌아가기</button>
  </Sheet>;
  return <Sheet variant="gallery" close={close}>
    <nav className={css.giftNav} aria-label="보상함 메뉴">
      <Link href="/"><Oni name="brand" size={54} />온마루</Link>
      <button onClick={close}>수결첩</button><strong aria-current="page">내 보상</strong>
      <button onClick={close}>수결첩으로 돌아가기</button>
      <Oni name="lantern-oni" size={36} />
    </nav>
    <h2 id="stamp-heading">나의 보상함</h2>
    <p>누적 방문일별 선물을 미리 살펴보세요.</p>
    {REWARD_CODES.map((code, index) => <div key={code} className={css.gift}>
      <div><GiftPicture index={index} size={150} /></div><b>{previews[index][1]}일</b>
      <strong>{STAMP_REWARD_NAMES[code]}</strong><button onClick={() => select(index)}>선물 미리 보기　›</button>
    </div>)}
    <button className={css.primary} onClick={menu}>오늘의 활동 보기</button>
  </Sheet>;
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
  const go = (next: StampPanel) => { if (activeStamp && !celebrate) closeStamp(); setPanel(next); };
  const close = () => go(null);
  const gifts = () => { close(); onGifts(); };
  const current = collection.stamps.find(stamp => stamp.id === activeStamp?.id);
  const night = collection.stamps.find(stamp => stamp.id === 'stamp_night_hanok');
  const featured = celebrate ? activeStamp : panel === 'night' ? night : null;
  const areas = collection.stamps.filter(stamp => !stamp.collected && Object.hasOwn(stampAreas, stamp.id));
  return <>
    <nav className={css.nav} aria-label="수결첩 메뉴">
      <Link href="/"><Oni name="brand" size={54} />온마루</Link>
      <button aria-current="page" onClick={close}>수결첩</button>
      <Link href="/planner">여행 플래너</Link>
      <button onClick={gifts}>방문 선물함</button>
      <button onClick={() => go('menu')}>여행과 활동</button>
      <button aria-label="내 활동" onClick={() => go('menu')}><Oni name={applied ? 'smile-oni' : 'lantern-oni'} size={42} /></button>
    </nav>
    {featured ? <Sheet variant="night" close={celebrate ? closeStamp : close}>
      <div className={css.badge}><Oni name={celebrate ? 'smile-oni' : 'lantern-oni'} size={138} /><StampArtwork stamp={featured} size={52} /></div>
      <b>{celebrate ? `수결  ${String(collection.summary.collectedCount).padStart(2, '0')} / ${collection.summary.totalCount}` : '특별 수결　/　01'}</b>
      <h2 id="stamp-heading">{celebrate ? compactStampName(featured.id, featured.name) + ' 수결을 모았어요' : '달빛 야행인'}</h2>
      <p>{celebrate ? <>{current?.collected?.placeName ?? featured.name}<br />새 수결을 내 수결첩에 담았어요.</> : <>저녁 6시부터 다음 날 아침 6시 전까지<br />대상 한옥에서 한 번 체크인하세요.</>}</p>
      <button className={css.primary} onClick={celebrate ? closeStamp : () => go({ area: 'stamp_jeonju' })}>{celebrate ? '내 기록 보기' : '전주한옥마을 위치 보기'}</button>
      <button className={css.plain} onClick={celebrate ? closeStamp : close}>닫기</button>
    </Sheet> : current ? <Detail stamp={current} guest={guest} collection={collection} close={close} go={go} gifts={gifts} />
    : panel === 'menu' ? <Sheet variant="menu" close={close}>
      <header><h2 id="stamp-heading">여행과 활동</h2><button onClick={close}>닫기</button></header>
      <b>온이와 함께 시작해요</b>
      <section className={css.links}>
        <Link href="/hanok"><Oni name="tea" size={90} />차 한 잔의 쉼　›</Link>
        <Link href="/sorimaru"><Oni name="music" size={90} />소리 따라 걷기　›</Link>
        <Link href="/planner">여행 플래너　›</Link><Link href="/map?mode=info&category=hanok">지도마루　›</Link>
        <Link href="/sorimaru">소리마루　›</Link><Link href="/discover">K-마루　›</Link>
        <button onClick={gifts}>방문 선물함　›</button><button onClick={close}>내 인장 모음　›</button>
      </section>
      <h3>상태 미리보기</h3>
      <button onClick={() => go('first')}>로그인 전 · 첫 방문　›</button>
      <button onClick={() => go('gifts')}>90일 · 120일 선물 체험　›</button>
      {ranking && <button onClick={() => go('ranking')}>탐방 랭킹　›</button>}
    </Sheet> : panel === 'ranking' ? <Sheet variant="ranking" close={close}>
      <header><h2 id="stamp-heading">여행과 활동</h2><button onClick={close}>닫기</button></header>{ranking}
    </Sheet> : panel === 'first' ? <Notice kind="first" close={close} proceed={() => go({ area: 'stamp_jeonju' })} />
    : panel === 'gifts' ? <Gallery close={close} menu={() => go('menu')} />
    : panel === 'areas' ? <Sheet variant="areas" close={close}>
      <header><h2 id="stamp-heading">다음 한옥 찾기</h2><button onClick={close}>닫기</button></header>
      <p>{guest ? '지역별 한옥 찾기' : areas.length ? '미획득 지역' : '모든 지역의 인장을 모았어요.'}</p>
      {areas.map(stamp => <button key={stamp.id} onClick={() => go({ area: stamp.id })}><strong>{stampAreas[stamp.id][0]}</strong>{stamp.name} <b>›</b></button>)}
      <small>서버가 인증을 허용한 한옥만 표시해요.</small>
    </Sheet> : panel && typeof panel === 'object' && Object.hasOwn(stampAreas, panel.area) ?
      <Places code={panel.area} guest={guest} close={close} login={onLogin} /> : null}
  </>;
}
