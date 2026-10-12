import Image from 'next/image';
import Link from 'next/link';
import type { HanokYearReport } from '../application/buildHanokYear';
import type { HanokEncounter } from '../application/buildHanokEncounters';
import { HERO_PHOTO, HISTORY, SOCIAL_LETTERS } from '../domain/editorialContent';
import ArchitectureLab from './ArchitectureLab';
import OnisNextStep from './OnisNextStep';
import YearScrollStory from './YearScrollStory';
import styles from './HanokYearEditorial.module.css';

export default function HanokYearPage({ report, encounters }: { report: HanokYearReport; encounters: HanokEncounter[] }) {
  const snapshotDate = new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Seoul',
  }).format(new Date(report.generatedAt));

  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="year-title">
        <div className={styles.heroImage}>
          <Image src={HERO_PHOTO.src} alt="푸른 저녁, 북촌 한옥 지붕이 이어진 골목" fill unoptimized priority sizes="(max-width: 800px) 100vw, 55vw" />
          <a href={HERO_PHOTO.source} target="_blank" rel="noreferrer" className={styles.imageCredit}>북촌 · {HERO_PHOTO.credit} · 사진 원본 ↗</a>
        </div>
        <div className={styles.heroCopy}>
          <h1 id="year-title">우리가<br />살아온 집,<br /><span>한옥.</span></h1>
          <p className={styles.heroEn}>The Korean home, through time and season.</p>
          <p className={styles.heroLead}>한 채의 집에서 한국의 오랜 생활을 읽고, 열두 달의 풍경을 따라 오늘의 한옥까지 걸어갑니다.</p>
          <div className={styles.heroLinks}><a href="#history">역사부터 읽기 ↓</a><a href="#letters">한옥 소식 보기 ↗</a></div>
          <div className={styles.heroIndex}><span>ONMARU JOURNAL</span><span>HISTORY · 12 MONTHS · LETTERS</span></div>
        </div>
      </section>

      <section className={styles.opening} aria-label="한옥 이야기 소개">
        <h2>집의 모양은 바뀌어도,<br />살아가는 이야기는 남습니다.</h2>
        <p>한옥을 기와지붕 하나로 기억하기엔 그 안에 담긴 시간이 너무 깁니다. 산과 강을 따라 자리를 잡은 마을, 도시에 맞춰 변한 골목, 지금도 사람이 사는 집까지. 이 페이지는 한옥의 시간을 읽는 월간 기록입니다.</p>
      </section>

      <section id="history" className={styles.history} aria-labelledby="history-title">
        <div className={styles.sectionHead}>
          <h2 id="history-title">한옥은 어떻게<br />지금에 왔을까.</h2>
          <p>한옥의 역사는 한 번에 완성된 양식의 역사가 아닙니다. 지형과 생활, 도시의 변화에 응답하며 집도 계속 변했습니다.</p>
        </div>
        <div className={styles.historyList}>
          {HISTORY.map((item) => (
            <article className={styles.historyRow} key={item.era}>
              <span className={styles.historyEra}>{item.era}</span>
              <div><h3>{item.title}</h3><p>{item.text}</p></div>
              <a href={item.href} target="_blank" rel="noreferrer" aria-label={`${item.source} 출처 보기`}>{item.source} ↗</a>
            </article>
          ))}
        </div>
      </section>

      <YearScrollStory chapters={report.chapters} />

      <section id="letters" className={styles.letters} aria-labelledby="letters-title">
        <div className={styles.sectionHead}>
          <h2 id="letters-title">한옥에 관한<br />편지가 도착했습니다.</h2>
          <p>한옥을 다른 시선으로 기록한 사진, 글, 현장 소식. 제목을 누르면 게시물이나 공식 채널의 원문이 새 창에서 열립니다.</p>
        </div>
        <div className={styles.letterGrid}>
          {SOCIAL_LETTERS.map((item) => (
            <a className={styles.letterCard} href={item.href} target="_blank" rel="noreferrer" key={item.href}>
              <span className={styles.platform}>{item.platform}</span>
              <div><span className={styles.letterType}>{item.type}</span><h3>{item.title}</h3><p>{item.description}</p></div>
              <footer><span>{item.source}<small>{item.note}</small></span><strong>원문 보기 ↗</strong></footer>
            </a>
          ))}
        </div>
      </section>

      <ArchitectureLab />

      <OnisNextStep encounters={encounters} />

      <section className={styles.outro}>
        <h2>읽은 다음에는,<br />한 채 앞에 서보세요.</h2>
        <p>기와 아래를 지나고 마루를 바라보면, 사진 밖의 이야기가 시작됩니다.</p>
        <Link href="/hanok">전국 한옥도감 열기 ↗</Link>
      </section>

      <footer id="sources" className={styles.sources}>
        <h2>자료와 사진의 출처</h2>
        <p>역사 서술은 국립한옥센터·서울한옥포털·UNESCO 자료를 바탕으로 편집했습니다. 장소 정보는 한국관광공사 TourAPI 기반 온마루 스냅샷 {report.total}건({snapshotDate})을 사용하며, 이는 전국 한옥의 총수가 아닙니다. 사진은 각 카드의 출처 링크에서 원본과 저작자 정보를 확인할 수 있습니다. 월별 장소는 운영 상태나 인기 순위가 아닌 여행 제안입니다.</p>
        <div><a href="https://www.korea.net/NewsFocus/Culture/view?articleId=183347" target="_blank" rel="noreferrer">국립한옥센터 역사 해설 ↗</a><a href="https://whc.unesco.org/en/list/1324" target="_blank" rel="noreferrer">UNESCO 역사마을 ↗</a><a href="https://hanok.seoul.go.kr/front/kor/town/town01.do" target="_blank" rel="noreferrer">서울한옥포털 북촌 ↗</a><a href="https://api.visitkorea.or.kr/" target="_blank" rel="noreferrer">한국관광공사 TourAPI ↗</a></div>
      </footer>
    </main>
  );
}
