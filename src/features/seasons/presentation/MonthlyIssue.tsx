import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import type { MonthlyEdition } from '../domain/monthlyEdition';
import styles from './MonthlyIssue.module.css';

const topicLabel = { hanok: '한옥과 공간', market: '시장과 골목', craft: '공예와 손길', people: '사람과 지역', food: '지역의 맛' } as const;

export default function MonthlyIssue({ edition }: { edition: MonthlyEdition }) {
  const [lead, ...briefs] = edition.stories;
  return <main className={styles.page}>
    <div className={styles.topline}><Link href="/journal"><ArrowLeft size={16} aria-hidden="true" /> 저널로 돌아가기</Link><span>ONMARU MONTHLY / VOL. 01</span></div>
    <header className={styles.cover}><h1>2026년 10월호<br /><em>집을 나서면, 동네가 이어집니다.</em></h1><p>한옥의 대문에서 전통시장의 저녁까지. 오래된 공간이 오늘의 삶과 만나는 장면을 모았습니다.</p><div><span>발행 상태 · 창간호</span><span>자료 확인 {edition.asOf.replaceAll('-', '.')}</span></div></header>
    <section className={styles.lead} aria-labelledby="issue-lead-title"><div className={styles.leadVisual}><span>집 밖의<br />한국.</span><small>HANOK → MARKET → PEOPLE</small></div><div className={styles.leadCopy}><span>{lead ? topicLabel[lead.topic] : '편집 노트'}</span><h2 id="issue-lead-title">{lead?.title ?? '검증된 이야기를 준비하고 있습니다.'}</h2><p>{lead?.summary ?? '출처를 확인한 후 이 호에 이야기를 추가합니다.'}</p>{lead && <><p className={styles.connection}>왜 온마루에서 읽나요? {lead.connection}</p><a href={lead.sourceUrl} target="_blank" rel="noopener noreferrer">{lead.sourceName} 원문 보기 <ArrowUpRight size={16} aria-hidden="true" /></a><small>발표 {lead.publishedAt.replaceAll('-', '.')} · 확인 {lead.verifiedAt.replaceAll('-', '.')}</small></>}</div></section>
    <section className={styles.briefs} aria-labelledby="brief-title"><div className={styles.heading}><h2 id="brief-title">이번 달의 기록.</h2><p>확인한 공식 자료만 실었습니다. 더 많은 자료는 검수 후 추가됩니다.</p></div><div className={styles.briefGrid}>{briefs.map((story) => <article key={story.id}><span>{topicLabel[story.topic]} / {story.locality}</span><h3>{story.title}</h3><p>{story.summary}</p><p className={styles.connection}>{story.connection}</p><footer><small>발표 {story.publishedAt.replaceAll('-', '.')} · 확인 {story.verifiedAt.replaceAll('-', '.')}</small><a href={story.sourceUrl} target="_blank" rel="noopener noreferrer">{story.sourceName} 원문 <ArrowUpRight size={15} aria-hidden="true" /></a></footer></article>)}</div></section>
    <section className={styles.longread}><span>오래 읽을 이야기 / EDITORIAL</span><h2>집과 시장 사이에<br />동네가 있습니다.</h2><p>한옥과 전통시장은 모양도 역할도 다릅니다. 하나는 사람이 머무는 집이고, 다른 하나는 사람과 물건이 오가는 골목입니다. 그러나 둘 다 누군가의 생활이 쌓여 장소가 된다는 점에서 이어집니다. 이번 호에서는 서울한옥위크의 열린 대문과 서울 전통시장의 가을밤을 나란히 놓았습니다. 건축만 보고 돌아서지 않고, 그 집이 속한 동네의 소리와 사람을 함께 읽어보자는 제안입니다.</p><p>행사와 영업 정보는 변할 수 있습니다. 방문 전에는 아래 원문에서 날짜와 운영 여부를 확인해 주세요.</p><div>{edition.stories.map((story) => <a key={story.id} href={story.sourceUrl} target="_blank" rel="noopener noreferrer">{story.sourceName} ↗</a>)}</div></section>
    <section className={styles.discovery}><h2>더 넓게 찾아보기.</h2><p>네이버 뉴스 검색 결과는 온마루의 편집 기사와 섞거나 저장하지 않습니다. 아래 링크는 네이버의 독립된 검색 화면으로 이동합니다.</p><a href="https://search.naver.com/search.naver?where=news&query=%ED%95%9C%EC%98%A5%20%EC%A0%84%ED%86%B5%EC%8B%9C%EC%9E%A5" target="_blank" rel="noopener noreferrer">네이버 뉴스에서 더 찾아보기 <ArrowUpRight size={17} aria-hidden="true" /></a></section>
    <footer className={styles.footer}><Link href="/journal/retrospective/2025-10_2026-09">지난 열두 달 보기 ↗</Link><Link href="/journal/report/2026">기록과 집계 방법 ↗</Link><p>원문 출처와 게시일·확인일을 함께 표시합니다. 제3자의 사진·기사 전문은 복제하지 않습니다.</p></footer>
  </main>;
}
