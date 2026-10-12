'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import styles from './SeasonPreview.module.css';

const scenes = [
  {
    season: '가을', english: 'AUTUMN', months: [10, 11, 9], title: '골목의 빛이 천천히 낮아지는 시간.',
    copy: '지붕의 곡선에서 시장 골목까지. 지난 열두 달은 가을에서 시작했습니다.',
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/%EB%82%A8%ED%95%9C%EC%82%B0%EC%84%B1_%ED%96%89%EA%B6%81%EC%9D%98_%EA%B0%80%EC%9D%84%EC%A0%84%EA%B2%BD_%285%29.jpg/1280px-%EB%82%A8%ED%95%9C%EC%82%B0%EC%84%B1_%ED%96%89%EA%B6%81%EC%9D%98_%EA%B0%80%EC%9D%84%EC%A0%84%EA%B2%BD_%285%29.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:남한산성_행궁의_가을전경_(5).jpg', credit: 'Jocelyndurrey · CC BY-SA 4.0 · 남한산성 행궁, 2015',
  },
  {
    season: '겨울', english: 'WINTER', months: [12, 1, 2], title: '흰 눈이 지붕의 선을 다시 그릴 때.',
    copy: '소란한 계절이 지나면 집의 윤곽과 그 안의 온기가 선명해집니다.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/f/f8/KoreanFolkVillage_InWinter1.JPG',
    source: 'https://commons.wikimedia.org/wiki/File:KoreanFolkVillage_InWinter1.JPG', credit: 'DolphinL · CC BY-SA 3.0 · 한국민속촌',
  },
  {
    season: '봄', english: 'SPRING', months: [3, 4, 5], title: '집과 마당이 다시 바깥을 향할 때.',
    copy: '안동의 봄 사진으로 계절의 문을 엽니다. 사진 속 장소와 월별 추천 장소는 다를 수 있습니다.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/1/16/Korea-Spring_in_Andong-Hanok-01.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Korea-Spring_in_Andong-Hanok-01.jpg', credit: 'Robert · CC BY 3.0 · 안동, 2005',
  },
  {
    season: '여름', english: 'SUMMER', months: [6, 7, 8], title: '그늘과 바람이 집을 지나가는 계절.',
    copy: '마루에서 골목까지, 바깥과 안쪽이 이어지는 여름의 생활을 봅니다.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/6/64/Korea-Summer_in_Andong-Hanok-01.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Korea-Summer_in_Andong-Hanok-01.jpg', credit: 'Robert · CC BY 3.0 · 안동, 2005',
  },
] as const;

export default function SeasonPreview() {
  const [active, setActive] = useState(0);
  const [startX, setStartX] = useState<number | null>(null);
  const move = (direction: number) => setActive((current) => Math.max(0, Math.min(scenes.length - 1, current + direction)));

  return (
    <section className={styles.section} aria-labelledby="season-preview-title" onKeyDown={(event) => {
      if (event.key === 'ArrowRight') move(1);
      if (event.key === 'ArrowLeft') move(-1);
    }}>
      <div className={styles.header}>
        <div><h2 id="season-preview-title">가을에서 시작해,<br />다시 가을로.</h2><p>지난 열두 달 · 2025.10 — 2026.09</p></div>
        <Link href="/journal/retrospective/2025-10_2026-09">열두 달 모두 보기 <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
      <div className={styles.viewport} onTouchStart={(event) => setStartX(event.touches[0].clientX)} onTouchEnd={(event) => {
        if (startX === null) return;
        const delta = event.changedTouches[0].clientX - startX;
        if (Math.abs(delta) > 45) move(delta < 0 ? 1 : -1);
        setStartX(null);
      }}>
        <div className={styles.track} style={{ transform: `translateX(-${active * 100}%)` }}>
          {scenes.map((scene, index) => <article key={scene.english} className={styles.scene} aria-hidden={index !== active}>
            <div className={styles.image} style={{ backgroundImage: `linear-gradient(90deg,rgba(10,28,28,.78),rgba(10,28,28,.04)),url("${scene.image}")` }} />
            <div className={styles.sceneCopy}><span>{scene.english} / {String(index + 1).padStart(2, '0')}</span><strong>{scene.season}</strong><h3>{scene.title}</h3><p>{scene.copy}</p>
              <div className={styles.monthLinks}>{scene.months.map((month) => <Link key={month} href={`/hanok/year#month-${month}`} tabIndex={index === active ? 0 : -1} aria-label={`${month}월의 한옥 보기`}>{String(month).padStart(2, '0')}월 ↗</Link>)}</div>
            </div>
            <a className={styles.credit} href={scene.source} target="_blank" rel="noopener noreferrer" tabIndex={index === active ? 0 : -1}>사진: {scene.credit} ↗</a>
          </article>)}
        </div>
      </div>
      <div className={styles.controls}><span>{String(active + 1).padStart(2, '0')} / 04</span><div><button type="button" onClick={() => move(-1)} disabled={active === 0} aria-label="이전 계절"><ArrowLeft aria-hidden="true" /></button><button type="button" onClick={() => move(1)} disabled={active === 3} aria-label="다음 계절"><ArrowRight aria-hidden="true" /></button></div></div>
      <p className={styles.note}>이 사진들은 각 계절의 분위기를 소개하는 자료 사진이며, 2025–2026년 회고 기간에 촬영된 사진은 아닙니다. 화면 비율에 맞춰 잘라 보여주고 어두운 오버레이를 적용했습니다. 원본과 라이선스는 각 사진 출처에서 확인할 수 있습니다.</p>
    </section>
  );
}
