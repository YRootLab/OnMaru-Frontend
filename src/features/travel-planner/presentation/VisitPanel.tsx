import { usePlannerLocale } from './locale';
import type { ReactNode } from 'react';
import Image from 'next/image';
import { Icon, Photo, categories, usePlannerDialog } from './Parts';
import type { Place } from '../domain/plan';
import s from './Visits.module.css';
import hanok from './visit-assets/hanok.svg';
import food from './visit-assets/food.svg';
import cafe from './visit-assets/cafe.svg';
import stay from './visit-assets/stay.svg';
import sight from './visit-assets/sight.svg';
import other from './visit-assets/other.svg';
import hanokSmall from './visit-assets/hanok-sm.svg';
import foodSmall from './visit-assets/food-sm.svg';
import cafeSmall from './visit-assets/cafe-sm.svg';
import staySmall from './visit-assets/stay-sm.svg';
import sightSmall from './visit-assets/sight-sm.svg';
import otherSmall from './visit-assets/other-sm.svg';

export const types = [...categories, '관광지', '기타'];
const art = [hanok, food, cafe, stay, sight, other];
const small = [hanokSmall, foodSmall, cafeSmall, staySmall, sightSmall, otherSmall];
export function Thumb({ place, compact = false }: { place: Place; compact?: boolean }) {
  const ui = usePlannerLocale();
  const index = types.indexOf(place.category === '한옥 관광지' ? '한옥' : place.category);
  if (!compact && place.photo !== undefined) return <Photo place={place} />;
  return <Image unoptimized alt="" src={(compact ? small : art)[index < 0 ? 5 : index]} />;
}
export function Panel({
  title,
  close,
  children,
  height = 636,
  wide = false,
  custom = false,
  cancel = false,
  search = false,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  height?: number;
  wide?: boolean;
  custom?: boolean;
  cancel?: boolean;
  /** Keep one size and top edge while results load; height 0 fits the content. */
  search?: boolean;
}) {
  const ui = usePlannerLocale();
  const ref = usePlannerDialog();
  return (
    <dialog
      ref={ref}
      className={s.panel}
      aria-label={title}
      data-wide={wide}
      data-search={search}
      style={search && height ? { height: `min(${height}px, var(--search-height))` } : undefined}
      onKeyDown={(e) => {
        if (e.target instanceof Element && e.target.closest('dialog') !== e.currentTarget) return;
        if (e.key === 'Escape' && !e.nativeEvent.isComposing) {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
      }}
      onCancel={(e) => {
        e.preventDefault();
        e.stopPropagation();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className={s.inner} style={{ minHeight: search && height ? '100%' : height }} data-lenis-prevent>
        {!custom && (
          <div className={s.heading}>
            <h2>{title}</h2>
            <button type="button" aria-label={wide ? ui.t('닫기') : cancel ? ui.t('취소') : ui.t('뒤로')} onClick={close}>
              {cancel ? ui.t('취소') : <Icon name={wide ? 'close' : 'back'} />}
            </button>
          </div>
        )}
        {children}
      </div>
    </dialog>
  );
}
