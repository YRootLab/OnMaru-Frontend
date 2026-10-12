'use client';

import { useEffect, useState } from 'react';
import styles from './HanokYearPage.module.css';

export default function MonthNavigation() {
  const [reading, setReading] = useState({ month: 1, progress: 0 });

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = documentHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / documentHeight) * 100)) : 0;
      let month = 1;
      for (let index = 1; index <= 12; index += 1) {
        const section = document.getElementById(`month-${index}`);
        if (section && section.getBoundingClientRect().top <= window.innerHeight * 0.55) month = index;
      }
      setReading((previous) => previous.month === month && Math.abs(previous.progress - progress) < 0.25
        ? previous
        : { month, progress });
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
  }, []);

  return (
    <nav className={styles.monthNav} aria-label="월별 이야기 바로가기">
      <span className={styles.navTitle}>THE YEAR</span>
      <div className={styles.monthLinks}>
        {Array.from({ length: 12 }, (_, index) => index + 1).map((month) => (
          <a
            key={month}
            href={`#month-${month}`}
            aria-label={`${month}월 이야기로 이동`}
            aria-current={reading.month === month ? 'location' : undefined}
            className={reading.month === month ? styles.activeMonth : undefined}
          >{String(month).padStart(2, '0')}</a>
        ))}
      </div>
      <a className={styles.navEnd} href="#sources">자료와 출처 ↗</a>
      <span className={styles.readingProgress} style={{ transform: `scaleX(${reading.progress / 100})` }} aria-hidden="true" />
    </nav>
  );
}
