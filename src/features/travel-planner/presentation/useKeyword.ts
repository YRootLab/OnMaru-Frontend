import { useState, useEffect } from 'react';
import { keyword } from '../keyword';
export function useKeyword(query: string) {
  const [active, start] = useState(false);
  const [items, set] = useState<Awaited<ReturnType<typeof keyword>>>();
  const [failed, fail] = useState(false);
  useEffect(() => {
    if (!active) return;
    let current = true;
    keyword(query).then(
      (list) => {
        if (current) set(list);
      },
      () => {
        if (current) {
          fail(true);
          start(false);
        }
      },
    );
    return () => {
      current = false;
    };
  }, [query, active]);
  return {
    items,
    failed,
    active,
    search: () => {
      fail(false);
      start(true);
    },
  };
}
