'use client';

import React, { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { stampAreas } from '../application/findStampPlaces';
import { checkInNotice } from './stampCheckInController';
import { Notice, Oni, Sheet } from './StampSheet';
import { useStampPlaces } from './useStampPlaces';
import { useStampCheckIn } from './useStampCheckIn';
import css from './StampFlow.module.css';

interface CheckInProps {
  code: string;
  guest: boolean;
  close: () => void;
  login?: () => void;
}

type CheckInIssue = Exclude<ReturnType<typeof checkInNotice>, 'close' | undefined>;

function usePlaceCheckIn({ code, guest, close, login }: CheckInProps) {
  const { result, retry } = useStampPlaces(code);
  const { checkIn, checkingIn, isUnavailable, retryAt } = useStampCheckIn();
  const [selected, select] = useState('');
  const [issue, setIssue] = useState<CheckInIssue>();
  const place = result?.places.find(item => item.placeId === selected) ?? result?.places[0];
  const disabled = !place || checkingIn || isUnavailable(place.placeId) || !!retryAt;

  async function record() {
    if (guest) return login?.();
    if (!place) return;
    const notice = checkInNotice(await checkIn(place.placeId));
    if (notice === 'close') close();
    else if (notice) setIssue(notice);
  }

  return { result, retry, place, select, issue, setIssue, checkingIn, record, disabled };
}

export function StampPlaceCheckIn(props: CheckInProps) {
  const { code, close } = props;
  const { result, retry, place, select, issue, setIssue, checkingIn, record, disabled } = usePlaceCheckIn(props);
  const area = stampAreas[code][0];
  const map = place ? '/map?stampPlace=' + encodeURIComponent(place.placeId) : '/map?mode=info&category=hanok';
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
      <button className={css.primary} disabled={disabled} onClick={record}>
        {checkingIn ? '위치 확인 중' : '현재 위치로 체크인'}
      </button>
      <button onClick={() => setIssue('location')}>위치 오류 예시</button>
      <button className={css.plain} onClick={close}>수결첩으로 돌아가기</button>
    </section>
  </Sheet>;
}
