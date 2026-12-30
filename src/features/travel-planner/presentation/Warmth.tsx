import { useEffect, useMemo, useState } from 'react';
import { OniAvatar } from '@/features/profile/OniAvatar';
import { drawWarmth, loadWarmth, type KakaoMap } from '../map';
import type { Position } from '../application/map';
import type { WarmthSpot } from '../application/warmth';
import { Icon } from './Parts';
import s from './Warmth.module.css';

type Result = { key: string; spots?: WarmthSpot[] };

export function Warmth({ map, visits }: { map: KakaoMap; visits: Position[] }) {
  const [on, toggle] = useState(false);
  const [result, setResult] = useState<Result>();
  const [attempt, retry] = useState(0);
  const [picked, pick] = useState<WarmthSpot>();
  // Edits that keep the same places must not load the reviews again.
  const key = visits.map(({ lat, lng }) => lat + ',' + lng).join('|') + '#' + attempt;
  const current = result?.key === key ? result : undefined;
  const places = useMemo<Position[]>(
    () =>
      key
        .split('#')[0]
        .split('|')
        .filter(Boolean)
        .map((pair) => {
          const [lat, lng] = pair.split(',').map(Number);
          return { lat, lng };
        }),
    [key],
  );

  useEffect(() => {
    if (!on || !places.length) return;
    let active = true;
    loadWarmth(places).then(
      (spots) => active && setResult({ key, spots }),
      () => active && setResult({ key }),
    );
    return () => {
      active = false;
    };
  }, [on, places, key]);

  const spots = on ? current?.spots : undefined;
  useEffect(() => {
    if (spots) return drawWarmth(map, spots, s.chip, pick);
  }, [map, spots]);
  const open = picked && spots?.includes(picked) ? picked : undefined;

  return (
    <>
      <div className={s.bar}>
        <button className={s.toggle} aria-pressed={on} onClick={() => toggle(!on)}>
          <Icon name="flame" /> 온기
        </button>
        <span role="status">
          {on && (
            <small className={s.note}>
              {!places.length
                ? '위치가 있는 방문 장소가 없어요.'
                : !current
                  ? '근처 후기를 찾고 있어요.'
                  : !spots
                    ? '후기를 불러오지 못했어요.'
                    : spots.length
                      ? `근처 2km · 후기 있는 가까운 ${spots.length}곳`
                      : '근처 2km에 남겨진 후기가 없어요.'}
              {current && !spots && <button onClick={() => retry(attempt + 1)}>다시 시도</button>}
            </small>
          )}
        </span>
      </div>
      {open && (
        <section className={s.card} aria-label={open.name + ' 후기'}>
          <header>
            <h3>{open.name}</h3>
            <button aria-label="후기 닫기" onClick={() => pick(undefined)}>
              <Icon name="close" />
            </button>
          </header>
          <ul>
            {open.reviews.map((review) => (
              <li key={review.id}>
                <OniAvatar
                  size={32}
                  characterId={review.author?.characterId}
                  backgroundId={review.author?.backgroundId}
                />
                <div>
                  <small>
                    {[
                      review.placeName !== open.name && review.placeName,
                      review.author?.displayName ?? '여행자',
                      review.mood,
                      new Date(review.createdAt).toLocaleDateString('ko-KR'),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </small>
                  <p>{review.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
