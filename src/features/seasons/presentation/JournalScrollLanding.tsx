import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { HanokYearChapter } from '@/features/hanok-year/application/buildHanokYear';
import YearScrollStory from '@/features/hanok-year/presentation/YearScrollStory';
import type { MonthlyEdition } from '../domain/monthlyEdition';
import styles from './JournalScrollLanding.module.css';

const MARKET_IMAGE = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Korea_Tongin_Market_08_%2812920988314%29.jpg/1280px-Korea_Tongin_Market_08_%2812920988314%29.jpg';
const MARKET_IMAGE_SOURCE = 'https://commons.wikimedia.org/wiki/File:Korea_Tongin_Market_08_(12920988314).jpg';

export default function JournalScrollLanding({ chapters, edition }: { chapters: HanokYearChapter[]; edition: MonthlyEdition }) {
  const sourceCount = new Set(edition.stories.map((story) => story.sourceUrl)).size;

  return <main className={styles.page}>
    <YearScrollStory chapters={chapters} journalCover />

    <section className={styles.editionSection} id="journal-edition" aria-labelledby="edition-title">
      <div className={styles.editionHead}>
        <h2 id="edition-title">장면을 지나,<br />기록으로.</h2>
        <p>한옥의 열두 장면은 계절별 편집 이야기입니다. 실제 발행한 월간호와 자료 기록은 아래에서 구분해 읽을 수 있습니다.</p>
      </div>
      <div className={styles.editionGrid}>
        <Link className={styles.currentIssue} href="/journal/issues/2026-10"><span>정식 발행 / VOL. 01</span><strong>2026년<br />10월호.</strong><small>집을 나서면, 동네가 이어집니다.</small><ArrowUpRight size={23} aria-hidden="true" /></Link>
        <div className={styles.recordLinks}>
          <Link href="/journal/retrospective/2025-10_2026-09"><span>지난 열두 달 / 회고</span><strong>2025.10 — 2026.09</strong><ArrowUpRight size={20} aria-hidden="true" /></Link>
          <Link href="/journal/report/2026"><span>한 해의 기록 / 진행 중</span><strong>2026 기록 장부</strong><ArrowUpRight size={20} aria-hidden="true" /></Link>
          <p>2026년 10월이 첫 정식 월간호입니다. 이전 달을 과거에 발행한 호처럼 표시하지 않습니다.</p>
        </div>
      </div>
    </section>

    <section className={styles.marketSection} aria-labelledby="market-title">
      <div className={styles.marketImage} role="img" aria-label="2014년 서울 통인시장에서 조리 중인 떡볶이" style={{ backgroundImage: `url("${MARKET_IMAGE}")` }}>
        <a href={MARKET_IMAGE_SOURCE} target="_blank" rel="noreferrer">통인시장 떡볶이 · Korea.net / 전한 · CC BY-SA 2.0 · 2014 ↗</a>
      </div>
      <div className={styles.marketCopy}>
        <h2 id="market-title">집을 보고,<br />동네에 머물다.</h2>
        <p>홍건익가옥에서 시작한 관심이 서촌 골목과 통인시장으로 이어집니다. 한옥이 놓인 동네의 오늘을 함께 만나는 제안입니다.</p>
        <a href="https://english.visitseoul.net/shopping/Tongin-Market_/282" target="_blank" rel="noreferrer">통인시장 공식 관광 안내 <ArrowUpRight size={18} aria-hidden="true" /></a>
        <div className={styles.partnerNote}><strong>동네의 가게도 기록에 참여할 수 있습니다.</strong><p>소개할 장소와 사진은 동의와 정보 확인을 거칩니다. 현재 이 영역은 협찬 콘텐츠가 아닙니다.</p><a href="mailto:contact@onmaru.kr?subject=%EC%98%A8%EB%A7%88%EB%A3%A8%20%EB%8F%99%EB%84%A4%20%EA%B0%80%EA%B2%8C%20%EC%86%8C%EA%B0%9C%20%EC%A0%9C%EC%95%88">가게 이야기 제안하기 <ArrowUpRight size={16} aria-hidden="true" /></a></div>
      </div>
    </section>

    <section className={styles.reportSection} aria-labelledby="report-title">
      <div><h2 id="report-title">한 해의 기록은<br />쌓인 만큼.</h2><p>발행한 호와 확인한 자료만 셉니다. 열두 개의 계절 장면을 열두 개의 월간호로 집계하지 않습니다.</p></div>
      <div className={styles.reportNumbers}><div><strong>01</strong><span>정식 월간호</span></div><div><strong>{String(sourceCount).padStart(2, '0')}</strong><span>10월호의 서로 다른 공식 원문</span></div><Link href="/journal/report/2026">연간 기록과 집계 방법 <ArrowRight size={18} aria-hidden="true" /></Link><small>자료 확인 {edition.asOf.replaceAll('-', '.')} · 최종 연간 보고서 발행 전</small></div>
    </section>
  </main>;
}
