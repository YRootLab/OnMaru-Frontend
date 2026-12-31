'use client';

import ReviewTranslation from '@/shared/components/ReviewTranslation';
import { useTranslations } from 'next-intl';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import SectionHeading from '@/shared/components/SectionHeading';
import { useMapEntranceStore } from '@/shared/navigation/mapEntranceState';
import { useLinkStatus } from 'next/link';
import { Link } from '@/i18n/navigation';
import type { HomeReview } from '../api/homeApi';
import { useReviewScenery } from '../hooks/useReviewScenery';
import { palette } from '@/design-system/tokens';
import styles from './HomeReviewLetters.module.css';

function Mountains({ dusk }: { dusk: boolean }) {
  const paints = dusk ? ['#f4caa0','#dd9b83','#925b61','#46384a'] : ['#c4ddd4','#87b2a7','#407e7e','#203f4a'];
  return <svg viewBox="0 0 360 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <path fill={paints[0]} d="M0 0h360v190H0z"/>
    <circle cx={dusk ? 244 : 114} cy="69" r="32" fill={dusk ? palette.hwanggeum[100] : palette.juhong[400]}/>
    <path fill={paints[1]} d="M0 113Q43 96 69 108T150 90 Q197 54 236 91T360 81V190H0Z"/>
    <path fill={paints[2]} d="M0 83C76 82 98 166 178 133S255 142 360 79V190H0Z"/>
    <path fill={paints[3]} d="M0 146Q50 117 123 157T278 148Q318 119 360 131V190H0Z"/>
    <g stroke={paints[3]} fill="none" strokeWidth="1.6" strokeLinecap="round">
      <path d="M152 51q7 -2 11 4q4 -8 11 -8m4 16q5 -2 9 3q4 -6 10 -6"/>
    </g>
  </svg>;
}

function Postmark() {
  const t = useTranslations('footer');
  return <svg className={styles.stamp} viewBox="0 0 110 76" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
    <circle cx="73" cy="38" r="34"/>
    <circle cx="73" cy="38" r="29" strokeDasharray="1 2"/>
    <path d="M0 30q10 -5 22 0t22 0M0 38q10 -5 22 0t22 0M0 46q10 -5 22 0t22 0M53 38q11 1 20 -10q9 11 20 10M60 42q7 -1 13 -7q6 6 13 7"/>
    <circle cx="84" cy="25" r="3" fill="currentColor" stroke="none"/>
    <text x="73" y="54" textAnchor="middle" fill="currentColor" stroke="none" fontSize="10" fontWeight="700">{t('brand')}</text>
  </svg>;
}

function sample(review: HomeReview) {
  return review.isSample || /^54500700-0000-4000-9000-\d{12}$/.test(review.id);
}

function reviewBody(review: HomeReview) {
  return sample(review) ? review.text.replace(/^\s*\[예시\]\s*/, '') : review.text;
}

function Signature({ review }: { review: HomeReview }) {
  const t = useTranslations('home');
  return <span className={styles.signature}>
    <span>{t('signature', {name: review.author?.displayName || t('anonymous')})}</span>
    <time dateTime={review.createdAt}>{review.createdAt.slice(0, 10).replaceAll('-', '.')}</time>
  </span>;
}

function Photo({ review, dusk }: { review: HomeReview; dusk: boolean }) {
  const src = review.thumbnailUrl;
  const [broken, setBroken] = useState(false);
  return <span className={styles.photo}>
    {src && !broken ? <img loading="lazy" decoding="async" src={src} alt="" draggable={false} onError={() => setBroken(true)} /> : <Mountains dusk={dusk} />}
  </span>;
}

type Selection = {
  review: HomeReview;
  origin: HTMLElement;
  keyboard: boolean;
  dusk: boolean;
  src?: string;
};

const PIXELS_PER_SECOND = 23;

function Lane({ items, reverse, stopped, reduced, pick }: {
  items: HomeReview[]; reverse: boolean; stopped: boolean; reduced: boolean; pick: (selection: Selection) => void;
}) {
  const t = useTranslations('home');
  const track = useRef<HTMLDivElement>(null);
  const loop = !reduced && items.length >= 6;
  const slide = useRef<Animation | null>(null);
  const gesture = useRef<{ x: number; time: number } | null>(null);
  const [touching, setTouching] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = stopped || !visible || hovered || touching || focused;
  const speed = reverse ? -1 : 1;

  useLayoutEffect(() => {
    const el = track.current;
    if (!el || !loop) return;
    const strip = el.firstElementChild as HTMLElement;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    const resize = new ResizeObserver(() => {
      const old = slide.current;
      const fraction = old?.effect?.getComputedTiming().progress ?? (reverse ? 1 : 0);
      old?.cancel();
      const duration = strip.offsetWidth / 2 / PIXELS_PER_SECOND * 1000;
      if (!duration) return;
      const animation = strip.animate(
        [{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(-50%,0,0)' }],
        { duration, iterations: Infinity, direction: reverse ? 'reverse' : 'normal' },
      );
      animation.currentTime = duration * (reverse ? 1 - fraction : fraction);
      if (el.dataset.paused === 'true') animation.pause();
      slide.current = animation;
    });
    resize.observe(strip);
    return () => {
      resize.disconnect();
      observer.disconnect();
      slide.current?.cancel();
      slide.current = null;
    };
  }, [loop, reverse]);

  useLayoutEffect(() => {
    if (paused) slide.current?.pause();
    else slide.current?.play();
  }, [paused]);

  function seek(time: number) {
    const animation = slide.current;
    const duration = Number(animation?.effect?.getTiming().duration);
    if (animation && duration) animation.currentTime = ((time % duration) + duration) % duration;
  }

  function endTouch() {
    gesture.current = null;
    setTouching(false);
  }

  return <div className={styles.lane} ref={track} data-paused={paused} data-loop={loop}
    onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true); }}
    onPointerLeave={() => setHovered(false)}
    onTouchStart={event => {
      if (!loop) return;
      setTouching(true);
      gesture.current = { x: event.touches[0].clientX, time: Number(slide.current?.currentTime) };
    }}
    onTouchMove={event => {
      if (gesture.current) seek(gesture.current.time + speed * (gesture.current.x - event.touches[0].clientX) * 1000 / PIXELS_PER_SECOND);
    }}
    onTouchEnd={endTouch} onTouchCancel={endTouch}
    onWheel={event => {
      if (event.deltaX) seek(Number(slide.current?.currentTime) + speed * event.deltaX * 1000 / PIXELS_PER_SECOND);
    }}
    onFocus={event => {
      if (!event.target.matches(':focus-visible')) return;
      setFocused(true);
      const offset = event.target.offsetLeft;
      const width = event.currentTarget.clientWidth - event.target.offsetWidth;
      seek(speed * Math.max(0, offset - width / 2) * 1000 / PIXELS_PER_SECOND);
    }}
    onBlur={() => setFocused(false)}
  >
    <div className={styles.strip}>
    {[false, ...(loop ? [true] : [])].map(copy =>
      <div className={styles.group} key={String(copy)} aria-hidden={copy || undefined}>
        {items.map((review, i) => <button className={styles.card} type="button" key={review.id}
          tabIndex={copy ? -1 : 0} aria-haspopup="dialog" onClick={event => {
            const origin = event.currentTarget.querySelector<HTMLElement>('.' + styles.photo)!;
            pick({ review, origin, keyboard: event.detail === 0, dusk: i % 2 === 0, src: origin.querySelector('img')?.src });
          }}>
          <Photo review={review} dusk={i % 2 === 0} />
          <Postmark />
          <strong>{review.placeName}</strong>
          <span className={styles.excerpt}>
            {sample(review) && <small>[{t('sampleLabel')}] </small>}
            {reviewBody(review)}
          </span>
          <Signature review={review} />
        </button>)}
      </div>)}
    </div>
  </div>;
}

// Align the large photo with the tapped print, then reveal the paper below it.
const UNFOLD_MS = 440;

function unfold(dialog: HTMLDialogElement, origin: HTMLElement) {
  if (!dialog.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const from = origin.getBoundingClientRect();
  const box = dialog.getBoundingClientRect();
  const hero = dialog.querySelector('figure')!.getBoundingClientRect();
  if (!from.width || !hero.width || !hero.height) return;
  const scale = Math.max(from.width / hero.width, from.height / hero.height);
  if (!scale) return;
  // Preserve the photo's proportions. Reveal the paper from the cropped thumbnail.
  const x = from.left + from.width / 2 - box.left - (hero.left + hero.width / 2 - box.left) * scale;
  const y = from.top + from.height / 2 - box.top - (hero.top + hero.height / 2 - box.top) * scale;
  const side = (box.width - from.width / scale) / 2;
  const top = hero.top - box.top + (hero.height - from.height / scale) / 2;
  const bottom = box.height - top - from.height / scale;
  return dialog.animate([
    { transform: `translate3d(${x}px,${y}px,0) scale(${scale})`,
      clipPath: `inset(${top}px ${side}px ${bottom}px round 6px)` },
    { transform: 'translate3d(0,0,0) scale(1)', clipPath: 'inset(0 round 6px)' },
  ], { duration: UNFOLD_MS, easing: 'cubic-bezier(.2,.8,.22,1)', fill: 'both' });
}

function MapLabel() {
  const t = useTranslations('home');
  const { pending } = useLinkStatus();
  return <span role="status" aria-busy={pending}>{pending ? t('openingMap') : t('viewMap')}</span>;
}

function Letter({ selection, close }: { selection: Selection; close: () => void }) {
  const t = useTranslations('home');
  const { review, origin, src, dusk, keyboard } = selection;
  const dialog = useRef<HTMLDialogElement>(null);
  const motion = useRef<Animation | undefined>(undefined);
  const closing = useRef(false);
  useLayoutEffect(() => {
    const el = dialog.current!;
    const page = document.documentElement;
    const previous = page.style.overflow;
    page.style.overflow = 'hidden';
    el.showModal();
    motion.current = unfold(el, origin);
    return () => {
      motion.current?.cancel();
      el.close();
      page.style.overflow = previous;
      // Escape can make a mouse-opened button match :focus-visible on return.
      const trigger = origin.closest('button');
      if (!keyboard && trigger === document.activeElement) trigger?.blur();
    };
  }, [origin, keyboard]);

  function dismiss() {
    if (closing.current) return;
    closing.current = true;
    const el = dialog.current!;
    el.dataset.closing = 'true';
    let animation = motion.current;
    if (!animation || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return close();
    if (animation.playState === 'finished') {
      animation.cancel();
      el.querySelector('article')!.scrollTop = 0;
      animation = motion.current = unfold(el, origin);
      if (!animation) return close();
      animation.effect?.updateTiming({ easing: 'cubic-bezier(.55,0,.8,.35)' });
      animation.currentTime = UNFOLD_MS;
    }
    animation.onfinish = close;
    animation.playbackRate = -1.35;
    animation.play();
  }

  return <dialog ref={dialog} aria-labelledby="letter-place" className={styles.letter}
    onCancel={event => { event.preventDefault(); dismiss(); }}
    onClick={event => { if (event.target === dialog.current) dismiss(); }}>
    <article>
      <figure>
        {src ? <img src={src} alt={review.placeName} /> : <Mountains dusk={dusk} />}
        <Postmark />
      </figure>
      <button type="button" aria-label={t('closePostcard')} onClick={dismiss}>×</button>
      <div className={styles.message}>
        {sample(review) && <small>{t('samplePostcard')}</small>}
        <h3 id="letter-place">{review.placeName}</h3>
        <p>{reviewBody(review)}</p>
            <ReviewTranslation key={reviewBody(review)} text={reviewBody(review)} />
        <Signature review={review} />
        {review.placeId && review.lat >= 33 && review.lat <= 39 && review.lng >= 124 && review.lng <= 132
          ? <Link prefetch onNavigate={() => useMapEntranceStore.getState().setRouteEntrance(
              !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
            )} href={{ pathname: '/map', query: {
              mode: 'info', id: review.placeId, title: review.placeName, lat: review.lat, lng: review.lng,
            } }}><MapLabel /></Link>
          : review.placeId && <Link href={`/discover/places/${encodeURIComponent(review.placeId)}`}>{t('viewPlace')}</Link>}
      </div>
    </article>
  </dialog>;
}

function HomeReviewLetters({ reviews: candidates }: { reviews: HomeReview[] }) {
  const t = useTranslations('home');
  const { ref, postcards: reviews } = useReviewScenery(candidates);
  const [reduced, setReduced] = useState(true);
  const [selected, setSelected] = useState<Selection | null>(null);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);
  const split = reviews.length < 6 ? reviews.length : Math.ceil(reviews.length / 2);
  const rows = split === reviews.length ? [reviews] : [
    reviews.filter((_, i) => i % 2 === 0),
    reviews.filter((_, i) => i % 2 === 1),
  ];

  return <div className={styles.wall} ref={ref}>
    <SectionHeading className={styles.head} title={t('postcardsTitle')} />
    {rows.map((items, i) => <Lane key={i} items={items} reverse={i === 1} stopped={!!selected} reduced={reduced}
      pick={setSelected} />)}
    {selected && <Letter selection={selected} close={() => setSelected(null)} />}
  </div>;
}

export default React.memo(HomeReviewLetters);
