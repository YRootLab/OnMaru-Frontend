import { usePlannerLocale } from './locale';
import Image from 'next/image';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import type { Place } from '../domain/plan';
import s from './Planner.module.css';
export const categories = ['한옥', '음식점', '카페', '숙소'];
export const icons = ['hanok', 'food', 'cafe', 'stay'];
export const modes = ['도보', '대중교통', '자동차', '버스', '지하철'];
export const transport = ['walking', 'tram', 'car', 'bus', 'train'];
export function Icon({ name }: { name: string }) {
  const size = icons.includes(name)
    ? 42
    : ((
        {
          back: 21,
          arrow: 19,
          down: 17,
          search: 19,
          location: 25,
          expand: 14,
          walk: 16,
          close: 20,
          grip: 20,
          right: 20,
        } as Record<string, number>
      )[name] ?? 22);
  return <Image className={s.icon} src={'/planner/' + name + '.svg'} alt="" width={size} height={size} unoptimized />;
}
export function Photo({ place }: { place: Place }) {
  const i = place.photo;
  return i === undefined ? (
    <span className={s.placeholder}>
      <Icon name={icons[Math.max(0, categories.indexOf(place.category))]} />
    </span>
  ) : (
    <span
      className={s.photo}
      style={{ backgroundPosition: (i % 2 ? '96.67%' : '3.33%') + ' ' + (i > 1 ? '96.67%' : '3.33%') }}
    />
  );
}
export function usePlannerDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      // Close before React detaches the dialog so native focus restoration runs.
      dialog.close();
      if (document.activeElement === document.body && opener instanceof HTMLElement && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);
  return ref;
}

export function Sheet({
  title,
  close,
  children,
  large = false,
  variant,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  large?: boolean;
  variant?: 'compact' | 'drawer' | 'login' | 'calendar';
}) {
  const ui = usePlannerLocale();
  const ref = usePlannerDialog();
  return (
    <dialog
      ref={ref}
      className={large ? s.large : s.sheet}
      data-variant={variant}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className={s.body} data-lenis-prevent>
        {variant !== 'drawer' && variant !== 'login' && variant !== 'calendar' && (
          <div className={s.heading}>
            <button aria-label={variant ? ui.t('닫기') : ui.t('뒤로')} onClick={close}>
              <Icon name={variant ? 'close' : 'back'} />
            </button>
            <h2>{title}</h2>
          </div>
        )}
        {children}
      </div>
    </dialog>
  );
}
