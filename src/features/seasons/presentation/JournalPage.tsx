'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import type { JournalCategory, JournalReport, JournalSocialLetter } from '../domain/journal';
import type { MonthlyEdition } from '../domain/monthlyEdition';
import JournalIntro from './JournalIntro';
import JournalSocialDesk from './JournalSocialDesk';
import SeasonPreview from './SeasonPreview';
import styles from './JournalPage.module.css';

const tabs: { key: JournalCategory | 'all'; label: string; english: string }[] = [
  { key: 'all', label: '전체', english: 'ALL' },
  { key: 'culture', label: '문화', english: 'CULTURE' },
  { key: 'region', label: '지역', english: 'PLACES' },
  { key: 'people', label: '사람', english: 'PEOPLE' },
  { key: 'report', label: '데이터', english: 'DATA' },
];
const labels: Record<JournalCategory, string> = { culture: 'CULTURE', region: 'PLACES', people: 'PEOPLE', report: 'DATA' };

export default function JournalPage({ report, letters, edition }: { report: JournalReport; letters: JournalSocialLetter[]; edition: MonthlyEdition }) {
  const [filter, setFilter] = useState<JournalCategory | 'all'>('all');
  const visible = filter === 'all' ? report.items : report.groups[filter];

  return (
    <main className={styles.page}>
      <JournalIntro />
      <div className={styles.photoCredit}>첫 장면 사진 <a href="https://commons.wikimedia.org/wiki/File:Bukchon-ro_11-gil_street_with_hanok_houses_at_blue_hour_in_Bukchon_Hanok_Village_Seoul.jpg" target="_blank" rel="noopener noreferrer">Basile Morin · CC BY-SA 4.0 <ExternalLink size={11} aria-hidden="true" /></a></div>

      <section className={styles.issueGateway} aria-labelledby="issue-gateway-title">
        <div className={styles.gatewayIndex}><span>ONMARU MONTHLY</span><span>VOL. 01 / OCTOBER 2026</span></div>
        <div className={styles.gatewayGrid}><div><h2 id="issue-gateway-title">집을 나서면,<br /><span>동네가 이어집니다.</span></h2><p>한옥의 대문을 지나 공예의 손길, 전통시장의 불빛, 지역 사람들의 삶으로. 10월 창간호는 한국의 오래된 공간이 오늘 어떻게 살아가는지 묻습니다.</p><Link href="/seasons/issues/2026-10" className={styles.gatewayButton}>2026년 10월호 읽기 <ArrowUpRight size={20} aria-hidden="true" /></Link></div><div className={styles.gatewayStack}><span className={styles.stackLabel}>이번 호의 네 갈래</span>{edition.stories.map((story) => <Link key={story.id} href="/seasons/issues/2026-10"><small>{story.topic === 'market' ? '시장과 골목' : story.topic === 'hanok' ? '한옥과 공간' : story.topic === 'craft' ? '공예와 손길' : '지역의 맛'} · {story.locality}</small><strong>{story.title}</strong><span>원문 {story.sourceName} · 확인 {story.verifiedAt.replaceAll('-', '.')}</span><ArrowUpRight size={19} aria-hidden="true" /></Link>)}<p>검증된 자료부터 발행합니다. 수를 채우기 위해 소식을 만들지 않습니다.</p></div></div>
      </section>

      <section id="journal-feed" className={styles.feedSection} aria-labelledby="feed-title">
        <div className={styles.sectionHeader}>
          <div>
            <h2 id="feed-title">지난 계절의 자료들<span className={styles.point}>.</span></h2>
            <p>한옥과 시장, 동네의 기록을 발표일과 확인일로 구분해 모았습니다. 현재 진행 중인 행사 목록은 아닙니다.</p>
          </div>
          <div className={styles.dateBox}><span>EDITORIAL SNAPSHOT</span><strong>{report.asOf.replaceAll('-', '.')}</strong><small>확인 기준일 · 실시간 피드 아님</small></div>
        </div>

        <div className={styles.filterBar} role="group" aria-label="저널 카테고리">
          {tabs.map((tab) => (
            <button key={tab.key} type="button" aria-pressed={filter === tab.key} className={filter === tab.key ? styles.filterActive : ''} onClick={() => setFilter(tab.key)}>
              <span>{tab.label}</span><small>{tab.english}</small>
            </button>
          ))}
        </div>

        <div className={styles.storyGrid}>
          {visible.map((item, index) => (
            <article className={styles.story} key={item.id}>
              <div className={styles.storyTop}><span>{String(index + 1).padStart(2, '0')} / {labels[item.category]}</span><span>{item.locality}</span></div>
              <div className={styles.storyBody}>
                <span className={styles.storyMark} aria-hidden="true">{item.category === 'report' ? '54만' : item.category === 'region' ? '全州' : item.category === 'people' ? '人' : '家'}</span>
                <h3>{item.title}</h3><p>{item.summary}</p>
              </div>
              <div className={styles.storyFooter}>
                <div className={styles.storyMeta}><span>발행 {item.publishedAt.replaceAll('-', '.')}</span><span>확인 {item.verifiedAt.replaceAll('-', '.')}</span></div>
                <div className={styles.storyLinks}>
                  <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label={`${item.source} 원문 보기`}>원문 · {item.source} <ArrowUpRight size={15} aria-hidden="true" /></a>
                  <Link href={item.relatedHref}>온마루에서 더 보기 <ArrowRight size={15} aria-hidden="true" /></Link>
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className={styles.sourceNote}>온마루의 편집 요약입니다. 행사·예약·운영 정보는 원문에서 다시 확인해 주세요. 외부 SNS 사진은 저작권 확인 없이 복제하지 않습니다.</p>
      </section>

      <JournalSocialDesk letters={letters} />

      <SeasonPreview />

      <section className={styles.reportSection} aria-labelledby="report-title">
        <h2 id="report-title">모은 이야기만큼,<br />기록도 자랍니다.</h2>
        <p>2026년 기록은 발행된 호, 확인한 출처, 다룬 지역과 빠진 영역을 함께 공개합니다. 완결된 연간 통계인 것처럼 꾸미지 않습니다.</p>
        <div className={styles.reportRule}><span>2026 기록 장부</span><span>발행 1호 · 자료 확인 기준 2026.10.06</span></div>
        <Link href="/seasons/report/2026" className={styles.reportLink}>집계 기준과 기록 보기 <ArrowRight size={17} aria-hidden="true" /></Link>
      </section>
    </main>
  );
}
