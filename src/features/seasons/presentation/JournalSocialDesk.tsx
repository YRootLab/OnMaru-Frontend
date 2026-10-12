import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import type { JournalSocialLetter } from '../domain/journal';
import styles from './JournalSocialDesk.module.css';

export default function JournalSocialDesk({ letters }: { letters: JournalSocialLetter[] }) {
  return (
    <section className={styles.section} aria-labelledby="social-desk-title">
      <div className={styles.inner}>
        <div className={styles.heading}>
          <div>
            <h2 id="social-desk-title">온이가 고른,<br />바깥의 이야기.</h2>
            <p>공식 채널과 기록을 따라 더 깊이 읽어보세요. 현재는 외부로 연결되는 미리보기입니다.</p>
          </div>
          <div className={styles.oni}><Image src="/images/character/Oni_today.png" alt="작은 불빛을 든 온이" width={120} height={120} /><span>온이의 소식함</span></div>
        </div>
        <div className={styles.list}>
          {letters.map((letter) => (
            <a key={letter.id} className={styles.letter} href={letter.href} target="_blank" rel="noopener noreferrer" aria-label={`${letter.platform}: ${letter.title} · ${letter.source} 원문 열기`}>
              <span className={styles.visual}><Image src={letter.previewImage} alt="" fill unoptimized loading="eager" sizes="(max-width: 700px) 100vw, 32vw" /><small>ONMARU PREVIEW</small></span>
              <span className={styles.platform}>{letter.platform}</span>
              <span className={styles.body}><strong>{letter.title}</strong><span>{letter.description}</span><small>{letter.source} <i>·</i> {letter.note}</small></span>
              <ArrowUpRight className={styles.arrow} size={22} aria-hidden="true" />
            </a>
          ))}
        </div>
        <p className={styles.disclaimer}>카드 이미지는 온마루 자료이며 링크된 게시물 이미지가 아닙니다. 외부 채널로 이동하고, 게시물 이미지나 전문을 복제하지 않습니다. 특정 게시물 임베드는 출처와 이용 조건을 확인한 뒤 제공할 예정입니다.</p>
      </div>
    </section>
  );
}
