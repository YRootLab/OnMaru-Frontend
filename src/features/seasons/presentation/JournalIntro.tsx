'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import styles from './JournalIntro.module.css';

const scenes = [
  { line: '시간을 품은 집.', english: 'A house holding time.', number: '01' },
  { line: '오늘을 사는 공간.', english: 'A place for today.', number: '02' },
  { line: '계절마다 새로운 얼굴.', english: 'Twelve ways to see it.', number: '03' },
  { line: '그 안에 있는 사람들.', english: 'And the people within.', number: '04' },
  { line: '한옥은 오늘도 살아갑니다.', english: 'The Korean home is still alive.', number: '∞' },
] as const;
const INTRO_SEEN_KEY = 'onmaru-journal-intro-seen';

export default function JournalIntro() {
  const [phase, setPhase] = useState(0);
  const timerRef = useRef<number | null>(null);

  const finishIntro = useCallback(() => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    try { window.sessionStorage.setItem(INTRO_SEEN_KEY, '1'); } catch { /* Storage may be unavailable. */ }
    setPhase(4);
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) {
      finishIntro();
      return;
    }
    try {
      if (window.sessionStorage.getItem(INTRO_SEEN_KEY) === '1') {
        setPhase(4);
        return;
      }
    } catch { /* Play once without persistence if storage is unavailable. */ }
    let beats = 0;
    timerRef.current = window.setInterval(() => {
      beats += 1;
      if (beats % 4 === 0) setPhase(Math.min(4, beats / 4));
      if (beats >= 16) finishIntro();
    }, 500);
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [finishIntro]);

  const scene = scenes[phase];
  return (
    <section className={`${styles.intro} ${styles[`phase${phase}`]}`} aria-labelledby="journal-title">
      <div className={styles.image} aria-hidden="true" />
      <div className={styles.grain} aria-hidden="true" />
      <div className={styles.frame}>
        <div className={styles.top}>
          <div>
            <h1 id="journal-title">온마루 저널<span className={styles.titleDot}>.</span></h1>
            <p className={styles.deck}>ONMARU JOURNAL <span>—</span> 한국의 집, 지금의 이야기</p>
          </div>
          <span className={styles.edition}>VOL. 01 <span>/</span> 2026</span>
        </div>

        <div className={styles.center} aria-live="polite">
          <span className={styles.sceneNumber}>{scene.number} <i /> STORY IN MOTION</span>
          <div key={phase} className={styles.lineWrap}>
            <p className={styles.bigLine}>{scene.line}</p>
            <p className={styles.english}>{scene.english}</p>
          </div>
        </div>

        <div className={styles.bottom}>
          <span className={styles.visualNote}>ARCHITECTURE <span>·</span> PEOPLE <span>·</span> PLACES</span>
          {phase < 4 ? (
            <button className={styles.skip} type="button" onClick={finishIntro}>
              인트로 건너뛰기 <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <a className={styles.skip} href="#journal-feed">이야기 읽기 <ArrowDown size={16} aria-hidden="true" /></a>
          )}
        </div>
      </div>
      <div className={styles.progress} aria-hidden="true"><span style={{ width: `${(phase + 1) * 20}%` }} /></div>
    </section>
  );
}
