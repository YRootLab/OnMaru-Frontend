import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import s from './Login.module.css';

const moments = [
  {
    time: '09:00',
    feature: 'AI 여정 탐색',
    title: '오늘은 어느 골목으로 갈까요?',
    copy: '원하는 분위기를 말하면 온이가 어울리는 한옥과 산책길을 찾아줘요.',
    image: '/images/about/1-harmony.jpg',
    alt: '산자락의 한옥',
    oni: '/images/journey/oni-search-cutout.webp',
    motion: 'search',
  },
  {
    time: '14:00',
    feature: '소리마루',
    title: '처마 아래 잠시 귀 기울여요',
    copy: '마루에 앉아 눈앞의 한옥에 얽힌 이야기를 오디오 해설로 들어보세요.',
    image: '/images/about/5-maru.jpg',
    alt: '햇살이 닿은 마루',
    oni: '/images/journey/oni-listen_no_bg.webp',
    motion: 'listen_no_bg',
  },
  {
    time: '20:00',
    feature: '여행 일기',
    title: '오늘 걸은 길을 한 장의 그림으로',
    copy: '여행 플래너에 저장한 일정으로 나만의 AI 그림일기를 만들어 보세요.',
    image: '/images/stamps/night-hanok-hero.png',
    alt: '달빛 아래 한옥 골목',
    oni: '/images/character/Oni_myStory.png',
    motion: '',
  },
];

export default function DayScene() {
  const [index, select] = useState(0);
  const [paused, pause] = useState(false);
  const [hidden, hide] = useState(false);
  const reduced = usePrefersReducedMotion();
  const playing = !paused && !hidden && !reduced;
  useEffect(() => {
    const sync = () => hide(document.hidden);
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => select((index + 1) % moments.length), 7000);
    return () => window.clearTimeout(timer);
  }, [playing, index]);
  const scene = moments[index];
  return (
    <div className={s.scene}>
      <div className={s.land}>
        <div className={s.window}>
          {moments.map((m, i) => (
            <img
              key={m.time}
              src={m.image}
              alt={m.alt}
              aria-hidden={index !== i}
              fetchPriority={i === 0 ? 'high' : 'low'}
            />
          ))}
          <div className={s.caption}>
            <span>
              {scene.time}　{scene.alt}
            </span>
            {!reduced && (
              <button
                type="button"
                aria-label={paused ? '자동 재생' : '자동 재생 일시정지'}
                onClick={() => pause(!paused)}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d={paused ? 'M4 2L14 8L4 14Z' : 'M3 2H6V14H3ZM10 2H13V14H10Z'} />
                </svg>
              </button>
            )}
          </div>
        </div>
        <div className={s.friend} data-playing={playing}>
          <img
            key={scene.time}
            className={s.oni}
            src={playing && scene.motion ? `/images/journey/${scene.motion}-motion.webp` : scene.oni}
            alt=""
          />
        </div>
      </div>
      <div className={s.line} role="group" aria-label="온마루에서 보내는 하루">
        {moments.map((m, i) => (
          <button type="button" key={m.time} aria-pressed={index === i} onClick={() => select(i)}>
            <span>{m.time}</span>
            {m.feature}
          </button>
        ))}
      </div>
      <div key={scene.time} className={s.story} aria-live={playing ? 'off' : 'polite'}>
        <h2>{scene.title}</h2>
        <p>{scene.copy}</p>
      </div>
    </div>
  );
}
