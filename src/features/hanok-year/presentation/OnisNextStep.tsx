'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { HanokEncounter } from '../application/buildHanokEncounters';
import styles from './OnisNextStep.module.css';

export default function OnisNextStep({ encounters }: { encounters: HanokEncounter[] }) {
  const [selectedId, setSelectedId] = useState<HanokEncounter['id']>('yangdong');
  const selected = encounters.find((item) => item.id === selectedId) ?? encounters[0];

  return (
    <section id="next-step" className={styles.section} aria-labelledby="next-step-title">
      <div className={styles.heading}>
        <div>
          <h2 id="next-step-title">이야기를 읽었다면,<br />이제 지역을 만나러.</h2>
          <p className={styles.english} lang="en">From a story to a respectful visit.</p>
        </div>
        <p>온이는 아름다운 사진에서 멈추지 않고, 한옥이 서 있는 마을과 그곳을 지키는 사람에게 한 걸음 더 가까이 가는 길을 안내합니다.</p>
      </div>

      <div className={styles.journey}>
        <div className={styles.visit}>
          <div className={styles.selector} role="group" aria-label="온이와 함께 살펴볼 마을">
            {encounters.map((item) => <button key={item.id} type="button" aria-pressed={item.id === selectedId} onClick={() => setSelectedId(item.id)}>{item.village}<span>{String(item.month).padStart(2, '0')}월의 이야기</span></button>)}
          </div>
          <div className={styles.photo}>
            <Image key={selected.id} src={selected.image} alt={`${selected.placeName}의 한국관광공사 관광정보 사진`} fill unoptimized sizes="(max-width: 850px) 100vw, 56vw" />
            <span>TOURAPI 기반 온마루 스냅샷 · 사진 원본은 월별 장면에서 확인</span>
          </div>
          <div className={styles.visitCopy}>
            <div><span className={styles.marker}>01 / 장소의 맥락을 읽기</span><h3>{selected.village}</h3><p>{selected.observation}. <strong>{selected.question}</strong></p><small>월별 장소: {selected.placeName} · {selected.region}</small></div>
            <div className={styles.visitLinks}><a href={selected.storyHref}>이야기 장면 ↗</a><Link href={selected.archiveHref}>온마루 장소 정보 ↗</Link><a href={selected.heritageHref} target="_blank" rel="noreferrer">UNESCO 유산 기록 ↗</a></div>
          </div>
        </div>
        <aside className={styles.side} aria-label="온이의 방문 안내와 지역 제안">
          <div className={styles.oni}><Image src="/images/character/Oni_holding.png" alt="등불을 든 온이" width={190} height={127} /><span>ONI’S NOTE / 온이의 한마디</span><p>“한옥은 사진 속 풍경이면서, 누군가의 오늘이기도 해요.”</p></div>
          <div className={styles.rule}><span className={styles.marker}>02 / 방문 전 확인</span><h3>열린 문인지 먼저 살펴요.</h3><p>관람 구역과 운영 시간은 바뀔 수 있습니다. 출발 전 공식 안내를 확인하고, 주민이 사는 공간에서는 조용히 걸어 주세요.</p><a href="https://www.heritage.go.kr/mh/index.html" target="_blank" rel="noreferrer">국가유산 공식 탐방 안내 ↗</a></div>
          <div className={styles.partner}><span className={styles.marker}>03 / 지역의 목소리 잇기</span><h3>이야기의 다음 주인공을 찾습니다.</h3><p>한옥을 돌보는 분, 지역 해설사, 공방·체험 운영자라면 직접 들려주고 싶은 이야기와 방문 정보를 온마루에 제안해 주세요.</p><a href="mailto:contact@onmaru.kr?subject=%5B%EC%98%A8%EB%A7%88%EB%A3%A8%20%ED%95%9C%EC%98%A5%5D%20%EC%A7%80%EC%97%AD%20%EC%9D%B4%EC%95%BC%EA%B8%B0%20%EC%A0%9C%EC%95%88">지역 이야기 제안하기 ↗</a><small>현재는 제안 접수 단계입니다. 제휴·예약·판매를 제공하지 않으며, 공개 전 사실과 권한을 확인합니다.</small></div>
        </aside>
      </div>
    </section>
  );
}
