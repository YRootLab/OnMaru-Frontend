'use client';

import React, { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { STAMP_REWARD_NAMES } from '../components/StampRewardDialog';
import { REWARD_CODES } from './stampArtwork';
import { Oni, Sheet } from './StampSheet';
import css from './StampFlow.module.css';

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

export function StampGiftGallery({ close, menu }: { close: () => void; menu: () => void }) {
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
    <p>함께한 날에 따라 선물을 미리 살펴보세요.</p>
    {REWARD_CODES.map((code, index) => <div key={code} className={css.gift}>
      <div><GiftPicture index={index} size={150} /></div><b>{previews[index][1]}일</b>
      <strong>{STAMP_REWARD_NAMES[code]}</strong><button onClick={() => select(index)}>선물 미리 보기　›</button>
    </div>)}
    <button className={css.primary} onClick={menu}>오늘의 활동 보기</button>
  </Sheet>;
}
