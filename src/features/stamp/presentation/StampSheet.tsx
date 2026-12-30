'use client';

import React, { useLayoutEffect, useRef, type ReactNode } from 'react';
import Image from 'next/image';
import { lightTheme } from '@/design-system/tokens';
import css from './StampFlow.module.css';

export function Oni({ name, size }: { name: string; size: number }) {
  return <Image src={`/images/stamps/${name}.png`} alt="" width={size} height={size} />;
}

export function Sheet({ children, variant, close }: { children: ReactNode; variant: string; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return <dialog className={css.sheet} data-variant={variant} aria-labelledby="stamp-heading"
    ref={ref} style={{ boxShadow: lightTheme.shadow.xl }} onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div>{children}</div>
  </dialog>;
}

const issues = {
  duplicate: ['smile-oni', '이미 기록한 방문이에요', '같은 장소에서 방금 체크인했어요.\n수결과 방문일은 한 번만 기록돼요.', '내 기록으로'],
  limit: ['sleep', '오늘은 30곳을 기록했어요', '한국 시간 자정부터 다시 체크인할 수 있어요.\n지금까지 모은 수결은 그대로 남아요.', '수결첩으로'],
  network: ['guest-oni', '방문 기록을 확인하지 못했어요', '연결 상태를 확인한 뒤 다시 시도해 주세요.\n같은 요청은 한 번만 처리돼요.', '다시 시도'],
  location: ['guest-oni', '위치를 확인할 수 없어요', '위치 권한을 켜고 한옥 가까이에서\n다시 확인해 주세요.', '체크인으로 돌아가기'],
  first: ['lantern-oni', '첫 수결을 모아 보세요', '아직 모은 수결이 없어요.  0 / 12\n대상 한옥에서 위치를 확인하면 시작돼요.', '전주에서 첫 체크인 체험'],
};

export function Notice({ kind, close, proceed }: { kind: keyof typeof issues; close: () => void; proceed: () => void }) {
  const [image, title, text, label] = issues[kind];
  return <Sheet variant="notice" close={close}>
    <Oni name={image} size={124} />
    {kind === 'location' && <b>위치 확인 필요</b>}
    <h2 id="stamp-heading">{title}</h2><p>{text}</p>
    <button className={css.primary} onClick={proceed}>{label}</button>
    <button className={css.plain} onClick={close}>닫기</button>
  </Sheet>;
}
