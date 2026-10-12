import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { RetrospectiveMonth } from '../domain/monthlyEdition';
import type { JournalItem } from '../domain/journal';
import { MONTH_STORIES } from '@/features/hanok-year/domain/hanokYear';
import SeasonPreview from './SeasonPreview';
import styles from './RetrospectivePage.module.css';

const seasonNames = { autumn: '가을', winter: '겨울', spring: '봄', summer: '여름' } as const;

export default function RetrospectivePage({ months, records }: { months: RetrospectiveMonth[]; records: JournalItem[] }) {
  return <main className={styles.page}>
    <header className={styles.hero}><h1>지난 열두 달,<br />집에서 동네까지.</h1><p>2025.10 — 2026.09 · 이 페이지는 과거에 발행한 월간호가 아니라, 지금 다시 읽는 사계절 회고입니다.</p><Link href="/seasons">온마루 저널로 돌아가기 ↗</Link></header>
    <SeasonPreview />
    <section className={styles.archive} aria-labelledby="archive-title"><div className={styles.archiveHead}><h2 id="archive-title">달마다 남은 장면.</h2><p>월별 한옥 이야기는 계절을 읽는 편집 제안입니다. 아래 확인된 소식의 발표일과는 별개이며, 장소 사진의 촬영 연도가 회고 기간과 같다는 뜻이 아닙니다.</p></div>
      <div className={styles.months}>{months.map((frame) => {
        const story = MONTH_STORIES.find((item) => item.month === frame.month);
        const evidence = records.filter((item) => item.publishedAt.startsWith(frame.key));
        return <article className={styles.month} key={frame.key}><div className={styles.monthLabel}><span>{frame.year}</span><strong>{String(frame.month).padStart(2, '0')}</strong><small>{seasonNames[frame.season]}</small></div><div className={styles.monthContent}><h3>{story?.title ?? '이 달의 이야기를 찾고 있습니다.'}</h3><p>{story?.essay ?? '확인된 장소 이야기를 준비하고 있습니다.'}</p><Link href={frame.hanokHref}>한옥의 {frame.month}월 읽기 <ArrowUpRight size={16} aria-hidden="true" /></Link><div className={styles.evidence}>{evidence.length ? evidence.map((item) => <a key={item.id} href={item.sourceUrl} target="_blank" rel="noopener noreferrer"><b>확인된 소식</b> {item.title} <small>발표 {item.publishedAt} · 확인 {item.verifiedAt} · {item.source}</small></a>) : <span>이 달의 별도 소식은 출처 검수 중입니다. 한옥 이야기만 먼저 읽어보세요.</span>}</div></div></article>;
      })}</div>
    </section>
  </main>;
}
