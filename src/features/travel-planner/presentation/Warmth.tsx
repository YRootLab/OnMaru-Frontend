import { usePlannerLocale } from './locale';
import { useEffect, useMemo, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@/i18n/navigation';
import { OniAvatar } from '@/features/profile/OniAvatar';
import type { VisitReview } from '@/features/visit-review';
import { loadWarmth, onViewChange, placeBubble, warmthView, type KakaoMap } from '../map';
import { warmthSpots, type WarmthSpot } from '../application/warmth';
import { Icon } from './Parts';
import s from './Warmth.module.css';

type View = ReturnType<typeof warmthView>;

/** Keeps its place on the map while others come and go, so it does not blink. */
function Bubble({ map, spot, pick }: { map: KakaoMap; spot: WarmthSpot; pick: (spot: WarmthSpot) => void }) {
  const [host] = useState(() => document.createElement('div'));
  const { lat, lng } = spot;
  // Runs after the portal below has filled the host.
  useEffect(() => placeBubble(map, { lat, lng }, host), [map, lat, lng, host]);
  return createPortal(
    <button
      type="button"
      className={s.bubble}
      data-mood={spot.mood}
      aria-label={`${spot.name} ${spot.mood}, 후기 ${spot.reviews.length}개`}
      onClick={() => pick(spot)}
    >
      <OniAvatar
        size={32}
        characterId={spot.reviews[0].author?.characterId}
        backgroundId={spot.reviews[0].author?.backgroundId}
      />
      <span>
        <b>
          <span>{spot.name}</span> <i>{spot.mood}</i>
        </b>
        <small>{spot.reviews[0].text}</small>
      </span>
    </button>,
    host,
  );
}

export function Warmth({ map, visible }: { map: KakaoMap; visible: RefObject<HTMLElement | null> }) {
  const ui = usePlannerLocale();
  const [on, toggle] = useState(false);
  const [view, setView] = useState<View>();
  // The reviews stay on screen while the next ones load, so the bubbles do not blink on every move.
  const [reviews, setReviews] = useState<VisitReview[]>();
  const [none, setNone] = useState(false);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [attempt, retry] = useState(0);
  const [picked, pick] = useState<WarmthSpot>();

  useEffect(() => {
    const free = visible.current;
    if (!on || !free) return;
    const update = () => setView(warmthView(map, free));
    update();
    return onViewChange(map, free, update);
  }, [map, on, visible]);

  useEffect(() => {
    if (!on || !view) return;
    let active = true;
    setStatus('loading');
    const add = (page: VisitReview[]) => {
      if (active) setReviews((old = []) => [...new Map([...old, ...page].map((review) => [review.id, review])).values()]);
    };
    loadWarmth(view, add).then(
      (next) => {
        if (!active) return;
        setReviews(next.reviews);
        setNone(next.none);
        setStatus('ready');
      },
      () => active && setStatus('failed'),
    );
    return () => {
      active = false;
    };
  }, [on, view, attempt]);

  const spots = useMemo(
    () => (on && view && reviews ? warmthSpots(reviews, view) : undefined),
    [on, view, reviews],
  );
  // The card stays open when its place leaves the map.
  const open = picked && (spots?.find((spot) => spot.placeId === picked.placeId) ?? picked);

  return (
    <>
      <div className={s.bar} data-over-map>
        <button
          className={s.toggle}
          aria-pressed={on}
          onClick={() => {
            toggle(!on);
            pick(undefined);
          }}
        >
          <Icon name="flame" /> {ui.t("온기")}
        </button>
        <span role="status">
          {on && (
            <small className={s.note}>
              {status === 'failed'
                ? ui.t('후기를 불러오지 못했어요.')
                : spots?.length
                  ? view?.wide
                    ? ui.t('확대하면 더 많은 후기가 보여요.')
                    : `이 지도에 후기 있는 장소 ${spots.length}곳`
                  : status === 'loading'
                    ? ui.t('후기를 찾고 있어요.')
                    : none
                      ? ui.t('아직 남겨진 후기가 없어요. 첫 후기를 남겨 보세요.')
                      : view?.wide
                        ? ui.t('지도를 확대하면 주변 후기를 볼 수 있어요.')
                        : ui.t('이 근처에는 후기가 없어요. 지도를 옮겨 보세요.')}{' '}
              {status === 'ready' && none && <Link href="/map?mode=warmth">{ui.t("지도마루에서 쓰기")}</Link>}
              {status === 'failed' && <button onClick={() => retry(attempt + 1)}>{ui.t("다시 시도")}</button>}
            </small>
          )}
        </span>
      </div>
      {spots?.map((spot) => (
        <Bubble key={spot.placeId} map={map} spot={spot} pick={pick} />
      ))}
      {open && (
        <section className={s.card} aria-label={open.name + ui.t(' 후기')}>
          <header>
            <h3>{open.name}</h3>
            <button aria-label={ui.t("후기 닫기")} onClick={() => pick(undefined)}>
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
