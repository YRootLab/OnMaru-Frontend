/** Successful requests are suppressed per Korean date; the server owns the credited date. */
export function koreanVisitDate(now: Date): string {
  return new Date(now.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function nextKoreanMidnight(now: Date): number {
  const date = koreanVisitDate(now);
  return Date.parse(date + 'T00:00:00+09:00') + 86_400_000 - now.getTime();
}

export function createDailyVisitReporter(record: () => Promise<unknown>, now = () => new Date()) {
  let creditedDate: string | undefined;
  let pending: Promise<void> | undefined;
  return () => {
    const date = koreanVisitDate(now());
    if (creditedDate === date) return Promise.resolve();
    if (pending) return pending;
    pending = Promise.resolve().then(record).then(() => { creditedDate = date; })
      .finally(() => { pending = undefined; });
    return pending;
  };
}
