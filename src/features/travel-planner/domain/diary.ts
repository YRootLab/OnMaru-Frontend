import { label, minutes, time, visits, type Plan } from './plan';

export type Chapter = { title: string; date: string; paragraphs: string[] };
export const monthlyLimit = 3;

export function chapters(plan: Plan): Chapter[] {
  const days = Array.from({ length: plan.days }, (_, day) => ({ day, stops: visits(plan, day) })).filter(
    (row) => row.stops.length,
  );
  const count = Math.min(days.length, 4);
  return Array.from({ length: count }, (_, index) => {
    const group = days.slice(
      Math.floor((index * days.length) / count),
      Math.floor(((index + 1) * days.length) / count),
    );
    const first = group[0],
      last = group[group.length - 1];
    const date = label(plan.start, first.day) + (group.length > 1 ? ' – ' + label(plan.start, last.day) : '');
    const title =
      first.stops[0].name +
      (group.length > 1 || first.stops.length > 1
        ? '에서 ' + last.stops.at(-1)!.name + '까지'
        : ' 방문 계획');
    const paragraphs = group.map(({ day, stops }) => {
      const text = stops.map((stop, i) => {
        const next = stops[i + 1];
        const stay =
          time(stop.start) + '부터 ' + minutes(stop.duration) + ' 동안 ' + stop.name + '에 머물 예정이에요.';
        const note =
          typeof stop.note === 'string' && stop.note.trim()
            ? ' 메모에 “' + stop.note.trim() + '”라고 적어 뒀어요.'
            : '';
        const leg =
          next && stop.travel && typeof stop.mode === 'string'
            ? ' 다음 장소까지는 ' + stop.mode + ' 이동에 ' + minutes(stop.travel) + '을 잡았어요.'
            : '';
        return stay + note + leg;
      });
      return day + 1 + '일차 · ' + label(plan.start, day, true) + '\n' + text.join('\n');
    });
    return { title, date, paragraphs };
  });
}
