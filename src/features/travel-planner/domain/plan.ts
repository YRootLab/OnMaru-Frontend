export type Place = {
  name: string;
  category: string;
  photo?: number;
  point?: [number, number];
  lat?: number;
  lng?: number;
  placeId?: string;
  manual?: boolean;
  publicCatalog?: boolean;
  address?: string;
};
export type Stop = Place & {
  id: string;
  day: number;
  start: number;
  duration: number;
  cost: number;
  note: string;
  mode: string;
  travel: number;
};
export type Plan = {
  id: string;
  title: string;
  start: string;
  days: number;
  stops: Stop[];
  colors: string[];
};
export const colors = ['#00763d', '#4168e8', '#008584', '#9252b9', '#ad6300', '#c53860', '#0479aa'];
export const dayColor = (plan: Plan, index: number) => plan.colors[index] || colors[index % colors.length];
export const minutes = (n: number) =>
  [Math.floor(n / 60) ? Math.floor(n / 60) + '시간' : '', n % 60 ? (n % 60) + '분' : '']
    .filter(Boolean)
    .join(' ') || '0분';
export const time = (n: number) =>
  String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
export const dateAt = (start: string, i: number) =>
  new Date(Date.parse(start) + i * 86400000).toISOString().slice(0, 10);
export function label(start: string, i: number, short = false) {
  const d = new Date(dateAt(start, i));
  const m = d.getUTCMonth() + 1,
    day = d.getUTCDate();
  return short ? m + '.' + day + ' ' + '일월화수목금토'[d.getUTCDay()] : m + '월 ' + day + '일';
}
export function visits(plan: Plan, day: number) {
  return plan.stops.filter((s) => s.day === day);
}
export function conflicts(stops: Stop[]) {
  const ids = new Set<string>();
  stops.forEach((stop, i) => {
    const next = stops[i + 1];
    if (next && stop.start + stop.duration + stop.travel > next.start) {
      ids.add(stop.id);
      ids.add(next.id);
    }
  });
  return ids;
}
export function summary(stops: Stop[]) {
  const travel = stops.slice(0, -1).reduce((n, s) => n + s.travel, 0);
  const stay = stops.reduce((n, s) => n + s.duration, 0);
  return {
    travel,
    stay,
    cost: stops.reduce((n, s) => n + s.cost, 0),
    end: stops.length ? Math.max(...stops.map((s) => s.start + s.duration)) : 0,
  };
}
export function blank(place: Place, day: number, stops: Stop[], id: string): Stop {
  const last = stops.at(-1);
  return {
    ...place,
    id,
    day,
    start: last ? Math.min(1380, last.start + last.duration + last.travel) : 540,
    duration: 60,
    cost: 0,
    note: '',
    mode: '도보',
    travel: 10,
  };
}
export function put(plan: Plan, stop: Stop, index?: number) {
  const previous = visits(plan, stop.day);
  const rest = previous.filter((s) => s.id !== stop.id);
  const original = previous.findIndex((s) => s.id === stop.id);
  rest.splice(index ?? (original < 0 ? rest.length : original), 0, stop);
  return { ...plan, stops: [...plan.stops.filter((s) => s.day !== stop.day && s.id !== stop.id), ...rest] };
}
export function reorder(plan: Plan, stop: Stop, day: number, index: number) {
  const slots = visits(plan, day);
  const moved = put(plan, { ...stop, day }, index);
  let earliest = 0;
  const updated = visits(moved, day).map((s, i) => {
    const start = Math.max(slots[i]?.start ?? (i ? earliest : stop.start), earliest);
    const travel = slots[i]?.travel ?? s.travel;
    earliest = start + s.duration + travel;
    return { ...s, start, travel, mode: slots[i]?.mode ?? s.mode };
  });
  if (updated.some((s) => s.start + s.duration > 1440)) return null;
  return { ...moved, stops: [...moved.stops.filter((s) => s.day !== day), ...updated] };
}
