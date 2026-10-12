import Link from 'next/link';
import styles from './AnnualReport.module.css';

export default function AnnualReport({ issueCount, sourceCount, asOf }: { issueCount: number; sourceCount: number; asOf: string }) {
  return <main className={styles.page}>
    <header className={styles.hero}><h1>2026년의 기록,<br />아직 쓰는 중입니다.</h1><p>온마루 저널이 어떤 이야기를 담았고, 무엇을 아직 모르는지 함께 공개합니다.</p><span>ANNUAL NOTES / 집계 중 · 기준 {asOf.replaceAll('-', '.')}</span></header>
    <section className={styles.metrics} aria-label="현재 기록 범위"><div><strong>{issueCount.toString().padStart(2, '0')}</strong><span>정식 발행 월간호<br />2026년 10월 창간</span></div><div><strong>{sourceCount.toString().padStart(2, '0')}</strong><span>창간호의 원문 출처<br />중복 URL 제외</span></div><div><strong>12</strong><span>회고에 포함한 달<br />2025.10—2026.09</span></div></section>
    <section className={styles.body}><div><h2>무엇을 기록하나요?</h2><p>한옥을 출발점으로 전통시장, 공예, 음식, 장인과 동네를 잇습니다. 2026년 10월호가 첫 정식 발행물입니다. 그 이전 열두 달은 지금 편집한 회고이지, 과거에 발행한 월간호가 아닙니다.</p><Link href="/journal/issues/2026-10">창간호 읽기 ↗</Link></div><div><h2>어떻게 세나요?</h2><p>발행된 월간호만 호수로 셉니다. 원문 URL이 있고 발표일·확인일이 적힌 자료만 출처로 셉니다. 같은 원문 URL은 한 번만 세며, 전국 관광객 수나 시장 수 같은 외부 통계로 확대 해석하지 않습니다.</p><p>행사가 끝난 뒤에는 종료 사실을 표시합니다. 수정이 필요한 자료는 정정 날짜와 이유를 남기는 것을 운영 원칙으로 삼습니다.</p></div><div><h2>아직 비어 있는 부분.</h2><p>2026년 전체 12개월이 발행되지 않았으므로 최종 연간 보고서나 연간 추세를 제시하지 않습니다. 지역·사람·소상공인 분포 역시 현재 자료만으로 대표성을 주장하지 않습니다. 원문 URL과 사진 사용 권한을 계속 확인하며 범위를 넓힙니다.</p><Link href="/journal/retrospective/2025-10_2026-09">지난 열두 달 회고 보기 ↗</Link></div></section>
    <footer><Link href="/journal">온마루 저널로 돌아가기 ↗</Link><p>현재 페이지의 수치는 온마루 자체 편집 기록의 개수이며, 한국 관광 전체에 대한 통계가 아닙니다.</p></footer>
  </main>;
}
