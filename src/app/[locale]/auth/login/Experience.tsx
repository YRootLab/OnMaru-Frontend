import { useEffect, useRef, useState } from 'react';
import s from './Login.module.css';

const walks = [
  ['경복궁', '서촌', '통인시장'],
  ['안국역', '북촌', '삼청동'],
];
const diary = [
  ['1.55% 99.08%', '등불이 하나둘 켜진 골목에서 온이와 사진을 찍었다.'],
  ['98.45% 33.64%', '창밖에 내리는 눈을 보며 따뜻한 차를 마셨다.'],
  ['1.55% 66.36%', '해 질 무렵, 지붕마다 노을이 내려앉았다.'],
];

export const diaryCount = diary.length;
export function Experience({
  index,
  page,
  reduced,
  onAction,
}: {
  index: number;
  page: number;
  reduced: boolean;
  onAction: () => void;
}) {
  const [step, set] = useState(0);
  const sound = useRef<AudioContext | null>(null);
  const [playing, play] = useState(false);
  const [failed, fail] = useState(false);
  useEffect(
    () => () => {
      void sound.current?.close();
      sound.current = null;
    },
    [],
  );
  async function listen() {
    if (sound.current) {
      void sound.current.close();
      sound.current = null;
      play(false);
      return;
    }
    try {
      const ctx = new AudioContext();
      sound.current = ctx;
      await ctx.resume();
      if (ctx !== sound.current) return;
      play(true);
      // Short wind chime illustration, with inharmonic overtones and a soft attack.
      const notes = [660, 988, 880, 1320, 740, 988];
      notes.forEach((hz, i) => {
        const t = ctx.currentTime + [0, 0.38, 1.4, 1.68, 2.85, 3.3][i];
        [1, 2.71, 4.08].forEach((ratio, j) => {
          const osc = ctx.createOscillator(),
            gain = ctx.createGain();
          osc.frequency.value = hz * ratio;
          gain.gain
            .setValueAtTime(0, t)
            .linearRampToValueAtTime(0.055 / (1 + j * 3), t + 0.012)
            .exponentialRampToValueAtTime(0.00001, t + 3 / (j + 1));
          osc.connect(gain).connect(ctx.destination);
          if (i === notes.length - 1 && j === 0)
            osc.onended = () => {
              if (sound.current === ctx) {
                play(false);
                sound.current = null;
                void ctx.close();
              }
            };
          osc.start(t);
          osc.stop(t + 3);
        });
      });
    } catch {
      void sound.current?.close();
      sound.current = null;
      fail(true);
      play(false);
    }
  }
  return (
    <>
      {index === 0 && (
        <div key={step} className={s.walk}>
          <svg viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden="true">
            <path pathLength="1" d={step ? 'M42 24 Q98 18 150 65 T258 24' : 'M42 65 Q95 75 150 24 T258 65'} />
          </svg>
          {walks[step].map((place, i) => (
            <span key={place} style={{ left: 14 + i * 36 + '%', top: i % 2 === step ? '72%' : '27%' }}>
              {place}
            </span>
          ))}
        </div>
      )}
      {index === 1 && (
        <div className={s.wave} data-active={playing} aria-hidden="true">
          {Array.from({ length: 33 }, (_, i) => (
            <i
              key={i}
              style={{
                height: 8 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.26)) * 39,
                animationDelay: -i * 0.13 + 's',
              }}
            />
          ))}
        </div>
      )}
      {index === 2 && (
        <div className={s.paper} key={page}>
          <div style={{ backgroundPosition: diary[page][0] }} />
          <p>{diary[page][1]}</p>
        </div>
      )}
      {index === 2 && !reduced ? (
        <span className={s.pages}>
          {page + 1} / {diaryCount}
        </span>
      ) : (
        <button
          type="button"
          className={s.tryIt}
          onClick={() => {
            onAction();
            if (index === 1) void listen();
            else if (index === 0) set((step + 1) % walks.length);
          }}
        >
          {index === 0
            ? '다른 산책길 ↗'
            : index === 1
              ? failed
                ? '재생할 수 없어요'
                : playing
                  ? 'Ⅱ　소리 멈추기'
                  : '▶　풍경 소리 듣기'
              : '다음 장　→'}
        </button>
      )}
    </>
  );
}
