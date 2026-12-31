const DAY_MS = 86_400_000;

export interface FestivalPeriod {
  status: 'ongoing' | 'upcoming';
  /** 다음 변화(진행 중이면 종료, 예정이면 시작)까지 남은 일수 */
  daysLeft: number;
  label: string;
}

/** 한국 날짜를 TourAPI 형식(YYYYMMDD)으로 돌려준다. */
export function koreaYmd(now = Date.now()): string {
  return new Date(now + 9 * 3_600_000).toISOString().slice(0, 10).replaceAll('-', '');
}

function parseYmd(value: string | undefined): number | null {
  const match = /^(\d{4})(\d{2})(\d{2})$/.exec(value ?? '');
  if (!match) return null;
  const time = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return koreaYmd(time) === value ? time : null;
}

/** 날짜가 없거나 잘못됐거나 이미 끝난 행사는 null. */
export function festivalPeriod(
  start: string | undefined,
  end: string | undefined,
  today = koreaYmd(),
): FestivalPeriod | null {
  const from = parseYmd(start);
  const to = parseYmd(end);
  const now = parseYmd(today);
  if (from === null || to === null || now === null || to < from || to < now) return null;

  const format = (time: number) => {
    const date = new Date(time);
    const monthDay = `${date.getUTCMonth() + 1}.${date.getUTCDate()}`;
    // 1년 넘게 남은 날짜는 월·일만으로 올해와 구분되지 않는다.
    return time - now >= 365 * DAY_MS ? `${date.getUTCFullYear()}.${monthDay}` : monthDay;
  };

  if (from <= now) {
    const daysLeft = (to - now) / DAY_MS;
    return {
      status: 'ongoing',
      daysLeft,
      label: daysLeft === 0 ? '진행 중 · 오늘까지' : `진행 중 · ${format(to)}까지`,
    };
  }
  const daysLeft = (from - now) / DAY_MS;
  const range = from === to ? format(from) : `${format(from)}~${format(to)}`;
  return { status: 'upcoming', daysLeft, label: `D-${daysLeft} · ${range}` };
}
