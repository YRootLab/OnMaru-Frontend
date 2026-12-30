import { useEffect, useRef, type ReactNode } from 'react';
import Image from 'next/image';
import { Icon, Photo, categories } from './Parts';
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
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  height?: number;
  wide?: boolean;
  custom?: boolean;
  cancel?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={s.panel}
      aria-label={title}
      data-wide={wide}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.nativeEvent.isComposing) {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
      }}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className={s.inner} style={{ minHeight: height }} data-lenis-prevent>
        {!custom && (
          <div className={s.heading}>
            <h2>{title}</h2>
            <button type="button" aria-label={wide ? '닫기' : cancel ? '취소' : '뒤로'} onClick={close}>
              {cancel ? '취소' : <Icon name={wide ? 'close' : 'back'} />}
            </button>
          </div>
        )}
        {children}
      </div>
    </dialog>
  );
}
