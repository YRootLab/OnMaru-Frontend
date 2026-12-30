import { Experience, diaryCount, walkCount } from './Experience';
import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import s from './Login.module.css';

const moments = [
  {
    time: '09:00',
    feature: 'AI 여정 탐색',
    title: '오늘은 어느 골목으로 갈까요?',
    copy: '원하는 분위기를 말하면 온이가 어울리는 한옥과 산책길을 찾아줘요.',
    image: '/images/stamps/cover.png',
    alt: '산책길 예시',
  },
  {
    time: '14:00',
    feature: '소리마루',
    title: '처마 아래 잠시 귀 기울여요',
    copy: '마루에 앉아 눈앞의 한옥에 얽힌 이야기를 오디오 해설로 들어보세요.',
    image: '/images/about/5-maru.jpg',
    alt: '풍경 소리 체험',
  },
  {
    time: '20:00',
    feature: '여행 일기',
    title: '오늘 걸은 길을 한 장의 그림으로',
    copy: '여행 플래너에 저장한 일정으로 나만의 AI 그림일기를 만들어 보세요.',
    image: '/images/stamps/night-hanok-hero.png',
    alt: '그림일기 예시',
  },
];

export default function DayScene() {
  const [frame, select] = useState(0);
  const starts = [0, walkCount, walkCount + 1];
  const index = frame < walkCount ? 0 : frame === walkCount ? 1 : 2;
  const page = frame - starts[index];
  const count = [walkCount, 1, diaryCount][index];
  const [revision, restart] = useState(0);

  const [hidden, hide] = useState(false);
  const reduced = usePrefersReducedMotion();
  const playing = !hidden && !reduced;
  useEffect(() => {
    const sync = () => hide(document.hidden);
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);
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
          <Experience
            key={index}
            index={index}
            page={page}
            reduced={reduced}
            onAction={() => {
              restart((n) => n + 1);
              if (index === 2) select(starts[2] + ((page + 1) % diaryCount));
            }}
          />
          <div className={s.caption}>
            <span>
              {scene.time}　{scene.alt}
            </span>
          </div>
        </div>
      </div>
      <div className={s.line} role="group" aria-label="온마루에서 보내는 하루">
        {!reduced && (
          <div
            className={s.track}
            aria-hidden="true"
            data-night={index === 2}
            style={{ left: index === 1 ? '50%' : '16.666%', width: index === 2 ? '66.666%' : '33.333%' }}
          >
            <i
              key={frame + '-' + revision}
              style={
                {
                  animationDuration: index === 2 ? '4s' : 7000 / count + 'ms',
                  animationPlayState: playing ? 'running' : 'paused',
                  '--from': page / count,
                  '--to': (page + 1) / count,
                } as React.CSSProperties
              }
              onAnimationEnd={() => select((frame + 1) % (starts[2] + diaryCount))}
            />
          </div>
        )}
        {moments.map((m, i) => (
          <button
            type="button"
            key={m.time}
            aria-pressed={index === i}
            onClick={() => {
              restart((n) => n + 1);
              select(reduced && i === 0 && index === 0 ? (page + 1) % walkCount : starts[i]);
            }}
          >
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
