'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { HanokYearChapter } from '../application/buildHanokYear';
import { WINTER_PHOTOS } from '../domain/editorialContent';
import { getSeasonParticles } from './seasonParticles';
import styles from './YearScrollStory.module.css';

const MONTH_ORDER = [11, 12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const SEASON_NAMES = { winter: '겨울', spring: '봄', summer: '여름', autumn: '가을' } as const;

interface YearScrollStoryProps {
  chapters: HanokYearChapter[];
  journalCover?: boolean;
}

export default function YearScrollStory({ chapters, journalCover = false }: YearScrollStoryProps) {
  const ordered = useMemo(() => MONTH_ORDER.map((month) => chapters.find((chapter) => chapter.month === month)!).filter(Boolean), [chapters]);
  const [activeMonth, setActiveMonth] = useState(11);
  const [measured, setMeasured] = useState(false);
  const seenMonths = useRef(new Set<number>());
  const rootRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const active = ordered.find((chapter) => chapter.month === activeMonth) ?? ordered[0];
  const winterPhoto = active.season === 'winter' ? WINTER_PHOTOS[active.month] : undefined;
  const image = winterPhoto?.src ?? active.place.image!;
  const particles = useMemo(() => getSeasonParticles(active.month, active.season === 'autumn' ? 50 : active.season === 'summer' ? 30 : 42), [active.month, active.season]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-month-step]'));
    let frame = 0;
    const update = () => {
      frame = 0;
      const center = window.innerHeight * 0.5;
      const nearest = nodes.reduce<{ month: number; distance: number } | null>((result, node) => {
        const rect = node.getBoundingClientRect();
        const distance = Math.abs(rect.top + rect.height / 2 - center);
        return !result || distance < result.distance ? { month: Number(node.dataset.monthStep), distance } : result;
      }, null);
      if (nearest) {
        if (!measured) seenMonths.current.add(nearest.month);
        setActiveMonth((previous) => {
          if (previous !== nearest.month) seenMonths.current.add(previous);
          return previous === nearest.month ? previous : nearest.month;
        });
        setMeasured(true);
      }
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [ordered, measured]);

  useEffect(() => {
    const rail = railRef.current;
    const link = rail?.querySelector<HTMLElement>(`a[href="#month-${activeMonth}"]`);
    if (!rail || !link) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.scrollTo({ left: link.offsetLeft - rail.clientWidth / 2 + link.clientWidth / 2, behavior: reduceMotion ? 'instant' : 'smooth' });
  }, [activeMonth]);

  return (
    <section id="year-story" ref={rootRef} className={`${styles.story} ${styles[active.season]} ${styles[`month${active.month}`]} ${journalCover ? styles.journalCover : ''}`} aria-labelledby="year-story-title">
      <div className={styles.stickyStage} aria-hidden="true">
        <div className={styles.colorField} />
        <div className={styles.photoField}>
          <Image key={active.month} src={image} alt="" fill unoptimized priority={active.month === 11} sizes="(max-width: 760px) 100vw, 62vw" className={seenMonths.current.has(active.month) ? styles.stageImageSeen : styles.stageImage} />
          <span className={styles.imageVignette} />
        </div>
        <div className={styles.roofLine} />
        <div className={styles.atmosphere}>{particles.map((particle, index) => <i key={index} style={{
          '--particle-left': particle.left,
          '--particle-top': particle.top,
          '--particle-size': particle.size,
          '--particle-duration': particle.duration,
          '--particle-delay': particle.delay,
          '--particle-drift': particle.drift,
          '--particle-opacity': particle.opacity,
        } as CSSProperties} />)}</div>
        <div className={styles.stageCounter}><span>ONMARU / THE YEAR</span><strong>{String(active.month).padStart(2, '0')}<small> / 12</small></strong></div>
      </div>

      <div className={styles.storyTop}>
        {journalCover ? <h1 id="year-story-title">온마루 연감.<br />한옥의 열두 장면.</h1> : <h2 id="year-story-title">한옥의 열두 달,<br />스크롤로 걷다.</h2>}
        <p>{journalCover ? '아래로 내릴 때마다 계절과 집이 바뀝니다. 끝에는 그 집이 속한 동네와 실제로 쌓인 기록이 이어집니다.' : '한 달씩 내려가며 집이 품은 풍경을 만나보세요. 사진의 출처와 실제 장소는 각 장면에서 확인할 수 있습니다.'}</p>
        <a href="#month-11">첫 장면으로 ↓</a>
      </div>

      <nav ref={railRef} className={styles.monthRail} aria-label="월별 장면 바로가기">
        {ordered.map((chapter) => <a key={chapter.month} href={`#month-${chapter.month}`} aria-label={`${chapter.month}월 장면으로 이동`} aria-current={activeMonth === chapter.month ? 'location' : undefined}>{String(chapter.month).padStart(2, '0')}</a>)}
      </nav>

      <div className={styles.steps}>
        {ordered.map((chapter, index) => {
          const photo = chapter.season === 'winter' ? WINTER_PHOTOS[chapter.month] : undefined;
          const current = activeMonth === chapter.month;
          return (
            <article id={`month-${chapter.month}`} data-month-step={chapter.month} className={`${styles.step} ${current ? styles.stepActive : ''}`} key={chapter.month}>
              <div className={styles.stepCopy}>
                <span className={styles.stepLabel}>{SEASON_NAMES[chapter.season]}의 기록 <b>{String(index + 1).padStart(2, '0')} / 12</b></span>
                <h3>{chapter.title}</h3>
                <p className={styles.stepEnglish} lang="en">{chapter.english}</p>
                <p className={styles.stepEssay}>{chapter.essay}</p>
                <p className={styles.stepDetail}>{chapter.detail}</p>
                <div className={styles.stepLinks}>
                  <Link href={`/hanok?q=${encodeURIComponent(chapter.place.name)}#hanok-grid`}>장소 보기 · {chapter.place.name} ↗</Link>
                  <a href={photo?.source ?? chapter.place.image!} target="_blank" rel="noreferrer">사진 출처 · {photo?.credit ?? '한국관광공사 TourAPI'} ↗</a>
                </div>
                {photo && <small className={styles.photoNote}>설경 사진: 한국민속촌. 이 달의 추천 장소와는 다른 곳입니다.</small>}
                {!photo && <small className={styles.photoNote}>장소 사진의 촬영 계절과 월별 편집 시기는 다를 수 있습니다.</small>}
              </div>
              <span className={styles.stepMonth} aria-hidden="true">{String(chapter.month).padStart(2, '0')}</span>
            </article>
          );
        })}
      </div>
      <div className={styles.storyEnd}><p>열두 달을 지나면, 집을 보는 눈이 조금 달라집니다.</p><a href={journalCover ? '#journal-edition' : '#letters'}>{journalCover ? '올해의 기록 읽기 ↓' : '한옥에 관한 소식 읽기 ↓'}</a></div>
    </section>
  );
}
