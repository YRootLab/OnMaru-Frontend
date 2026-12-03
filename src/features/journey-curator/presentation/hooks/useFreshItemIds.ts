'use client';

import { useEffect, useState } from 'react';

const storageKey = (bucket: string) => `onmaru-seen-${bucket}`;
const MAX_REMEMBERED = 300;

function safeParse(raw: string): string[] {
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? (value as string[]) : [];
  } catch {
    return [];
  }
}

/**
 * 지난 방문 이후 "처음 보는" 항목 id 집합을 돌려준다(localStorage 기반, 기기별).
 * - 최초 방문(버킷 미시드)에는 현재 항목을 모두 "본 것"으로 시드해 배지를 띄우지 않는다.
 * - 이번에 본 항목은 seen에 합쳐, 다음 방문 땐 NEW가 사라진다.
 * SSR과 결과가 달라 마운트 후 effect에서만 계산한다.
 */
export function useFreshItemIds(bucket: string, ids: string[]): Set<string> {
  const key = ids.join(',');
  const [fresh, setFresh] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    if (ids.length === 0) {
      setFresh(new Set());
      return;
    }
    let seenRaw: string | null = null;
    try {
      seenRaw = localStorage.getItem(storageKey(bucket));
    } catch {
      return; // localStorage 불가 환경이면 배지 없이 조용히 넘어간다.
    }

    const firstVisit = seenRaw === null;
    const seen = new Set(seenRaw ? safeParse(seenRaw) : []);
    const newOnes = firstVisit ? [] : ids.filter((id) => !seen.has(id));
    setFresh(new Set(newOnes));

    ids.forEach((id) => seen.add(id));
    try {
      localStorage.setItem(storageKey(bucket), JSON.stringify([...seen].slice(-MAX_REMEMBERED)));
    } catch {
      /* 저장 실패는 무시 */
    }
    // key(= ids 조합)가 바뀔 때만 재계산
  }, [bucket, key]); // eslint-disable-line react-hooks/exhaustive-deps

  return fresh;
}
